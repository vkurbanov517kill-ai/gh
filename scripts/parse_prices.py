#!/usr/bin/env python3
"""Парсинг цен с российских магазинов (DNS, Ситилинк и др.) через Playwright (async).

Читает prices.json, проходит по товарам с sourceUrl с рандомной задержкой
3–6 секунд, извлекает цену по CSS-селекторам (словарь по доменам) и обновляет
prices.json. Если цена не найдена или равна 0 — старая цена сохраняется,
а в консоль выводится предупреждение.

Опционально: --push — после записи выполнить git commit и git push для prices.json.

Установка: pip install playwright && playwright install chromium
"""

import argparse
import asyncio
import json
import random
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

PRICES_PATH = Path(__file__).resolve().parent.parent / "prices.json"

# CSS-селекторы цены по домену (порядок — приоритет; первый найденный wins).
PRICE_SELECTORS = {
    "dns-shop.ru": [
        ".product-card__price",
        ".product__price",
        ".price__value",
        "[data-testid='price']",
        ".price",
    ],
    "sitilink.ru": [
        ".product-price",
        ".buy-block__price",
        ".price__value",
        "[data-price]",
        ".price",
    ],
    "market.yandex.ru": [
        "[data-auto='price']",
        ".price",
        ".product-price",
        ".price__value",
    ],
}
DEFAULT_SELECTORS = [".price", "[data-price]", ".price__value", ".product-price"]

def parse_price(text):
    """'133 000 ₽' -> 133 (К ₽), '13,5' -> 14, '0' -> 0. None — не распознано."""
    if not text:
        return None
    cleaned = re.sub(r"[^\d.,]", "", text.replace("\u00a0", " ").replace(" ", ""))
    cleaned = cleaned.replace(",", ".")
    m = re.match(r"(\d+(?:\.\d+)?)", cleaned)
    if not m:
        return None
    value = float(m.group(1))
    if value >= 1000:  # рубли -> тысячи
        value /= 1000
    return round(value)


def selectors_for(url):
    host = urlparse(url).netloc.lower().replace("www.", "")
    for domain, selectors in PRICE_SELECTORS.items():
        if host == domain or host.endswith("." + domain):
            return selectors
    return DEFAULT_SELECTORS


async def fetch_price(browser, url):
    """Возвращает (price_in_k_rub, in_stock) или (None, None) при неудаче."""
    page = await browser.new_page()
    try:
        await page.goto(url, wait_until="domcontentloaded", timeout=30000)
        for selector in selectors_for(url):
            try:
                el = await page.wait_for_selector(selector, timeout=5000)
                if el:
                    text = await el.inner_text()
                    price = parse_price(text)
                    if price and price > 0:
                        # Наличие не угадываем по всему body (на страницах
                        # поиска часть товаров бывает без наличия) — inStock
                        # в prices.json сохраняется как есть.
                        return price, None
            except Exception:
                continue
        return None, None
    except Exception as e:
        print(f"⚠ {url}: ошибка загрузки — {e}")
        return None, None
    finally:
        await page.close()


def write_prices(data):
    # items — по одной строке на позицию, чтобы diff был минимальным.
    lines = []
    for key in ("updatedAt", "source", "currency", "note"):
        if key in data:
            lines.append(f'  {json.dumps(key, ensure_ascii=False)}: {json.dumps(data[key], ensure_ascii=False)},')
    lines.append('  "items": {')
    for i, (component_id, entry) in enumerate(data["items"].items()):
        comma = "," if i < len(data["items"]) - 1 else ""
        lines.append(f'    {json.dumps(component_id, ensure_ascii=False)}: {json.dumps(entry, ensure_ascii=False)}{comma}')
    lines.append("  }")
    with PRICES_PATH.open("w", encoding="utf-8") as f:
        f.write("{\n" + "\n".join(lines) + "\n}\n")


def git_push():
    def run(*args):
        return subprocess.run(args, check=True, capture_output=True, text=True)

    try:
        if run("git", "diff", "--quiet", "--", "prices.json").returncode == 0:
            print("prices.json без изменений — коммит не нужен")
            return
        run("git", "config", "user.name", "github-actions[bot]")
        run("git", "config", "user.email", "github-actions[bot]@users.noreply.github.com")
        run("git", "add", "prices.json")
        run("git", "commit", "-m", "Обновление цен (парсинг)")
        run("git", "push")
        print("prices.json закоммичен и запушен")
    except subprocess.CalledProcessError as e:
        print(f"⚠ git push не выполнен: {e.stderr or e.stdout}")
        sys.exit(1)


async def main():
    parser = argparse.ArgumentParser(description="Парсинг цен из prices.json")
    parser.add_argument("--push", action="store_true", help="git commit + git push после обновления")
    args = parser.parse_args()

    try:
        from playwright.async_api import async_playwright
    except ImportError:
        sys.exit("Playwright не установлен: pip install playwright && playwright install chromium")

    with PRICES_PATH.open(encoding="utf-8") as f:
        data = json.load(f)
    items = data.get("items", {})
    targets = [(cid, entry) for cid, entry in items.items() if entry.get("sourceUrl")]

    updated = 0
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        for idx, (component_id, entry) in enumerate(targets):
            if idx:
                await asyncio.sleep(random.uniform(3, 6))
            price, in_stock = await fetch_price(browser, entry["sourceUrl"])
            if not price or price <= 0:
                print(f"⚠ {component_id}: цена не найдена или 0 — оставляю старую ({entry.get('low')})")
                continue
            entry["low"] = price
            if isinstance(entry.get("high"), (int, float)) and entry["high"] < price:
                entry["high"] = price
            if in_stock is not None:
                entry["inStock"] = in_stock
            updated += 1
            print(f"✓ {component_id}: {price} К ₽ (inStock={in_stock})")
        await browser.close()

    data["updatedAt"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    write_prices(data)
    print(f"prices.json обновлён: {updated} из {len(targets)} позиций, updatedAt={data['updatedAt']}")
    if args.push:
        git_push()


if __name__ == "__main__":
    asyncio.run(main())
