#!/usr/bin/env python3
"""Обновление prices.json (stdlib only, без внешних зависимостей).

Сейчас источник — демо-фид (source: demo-feed): скрипт валидирует структуру
фида, сохраняет items как есть и обновляет поле updatedAt на текущее время UTC.
Для реального источника замените функцию fetch_prices() на загрузку данных
сохранив контракт: items[componentId] = { low, high, wasLow, wasHigh } (К ₽).
"""

import json
import sys
from datetime import datetime, timezone
from pathlib import Path

PRICES_PATH = Path(__file__).resolve().parent.parent / "prices.json"


def fetch_prices():
    """Демо-источник: берёт текущие items из prices.json без изменений."""
    with PRICES_PATH.open(encoding="utf-8") as f:
        data = json.load(f)
    if not isinstance(data.get("items"), dict) or not data["items"]:
        raise SystemExit("prices.json: отсутствует или пуст items")
    return data


def validate_items(items):
    for component_id, entry in items.items():
        if not isinstance(entry, dict):
            raise SystemExit(f"prices.json: {component_id} — не объект")
        for key in ("low", "high"):
            if not isinstance(entry.get(key), (int, float)):
                raise SystemExit(f"prices.json: {component_id} — нет числовой {key}")
        if entry["low"] > entry["high"]:
            raise SystemExit(f"prices.json: {component_id} — low > high")
        for key in ("wasLow", "wasHigh"):
            if key in entry and not isinstance(entry[key], (int, float)):
                raise SystemExit(f"prices.json: {component_id} — {key} не число")


def main():
    data = fetch_prices()
    validate_items(data["items"])
    data["updatedAt"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    # items — по одной строке на позицию, чтобы diff был только строкой updatedAt.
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
    print(f"prices.json обновлён: {len(data['items'])} позиций, updatedAt={data['updatedAt']}")


if __name__ == "__main__":
    main()
