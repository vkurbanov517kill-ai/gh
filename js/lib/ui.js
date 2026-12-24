// Чистые UI-хелперы без фреймворков: подписи, классы бейджей, цены, буфер обмена.
import { icon } from '../icons.js';

export function getIcon(name) {
  return (cls = '', sw = 2) => icon(name, cls, sw);
}

export function tierLabel(tier) {
  switch (tier) {
    case 'budget':
      return 'Бюджет';
    case 'mid':
      return 'Мид';
    case 'high':
      return 'Пред-топ';
    case 'flagship':
      return 'Топ';
    default:
      return tier;
  }
}

/** CSS-класс бейджа класса цены (цвет — в styles.css, с светлой темой). */
export function tierClass(tier) {
  switch (tier) {
    case 'budget':
      return 'b-emerald';
    case 'mid':
      return 'b-sky';
    case 'high':
      return 'b-violet';
    case 'flagship':
      return 'b-amber';
    default:
      return 'b-neutral';
  }
}

export function caseLabel(u) {
  switch (u) {
    case 'Gaming':
      return 'Игры';
    case 'Workstation':
      return 'Рабочая станция';
    case 'Budget':
      return 'Бюджет';
    case 'Flagship':
      return 'Топ';
    case 'Streaming':
      return 'Стриминг';
    case 'Creator':
      return 'Контент';
    default:
      return u;
  }
}

/** CSS-класс бейджа назначения (цвет — в styles.css). */
export function useCaseClass(u) {
  switch (u) {
    case 'Gaming':
      return 'b-cyan';
    case 'Workstation':
      return 'b-violet';
    case 'Budget':
      return 'b-emerald';
    case 'Flagship':
      return 'b-amber';
    case 'Streaming':
      return 'b-rose';
    case 'Creator':
      return 'b-sky';
    default:
      return 'b-neutral';
  }
}

export function coresLabel(cores) {
  const n = Number(cores);
  if (!Number.isFinite(n)) return cores;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} ядро`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${n} ядра`;
  return `${n} ядер`;
}

/** Русская плюрализация: 1 компонент / 2 компонента / 5 компонентов. */
export function componentsLabel(n) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'компонент';
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return 'компонента';
  return 'компонентов';
}

export function versionLabel(v) {
  switch (v) {
    case 'desktop':
      return 'Десктоп';
    case 'mobile':
      return 'Мобильная';
    default:
      return v;
  }
}

export function versionClass(v) {
  switch (v) {
    case 'desktop':
      return 'b-cyan';
    case 'mobile':
      return 'b-orange';
    default:
      return 'b-neutral';
  }
}

/**
 * Диапазон цены в рублях в компактной форме: «≈46–51К ₽» или «≈46К ₽».
 * Вход — цены в тысячах рублей (К ₽); округление до целых, суффикс «К».
 */
export function formatPriceRange(lowK, highK) {
  const lo = Math.round(lowK);
  const hi = Math.round(highK);
  return lo === hi ? `≈${lo}К ₽` : `≈${lo}–${hi}К ₽`;
}

/**
 * Поисковые ссылки на магазины (DNS и Яндекс.Маркет) по названию модели.
 * Прямых ссылок на товары в каталоге нет, поэтому используем поиск магазина —
 * такие ссылки не устаревают и всегда ведут к актуальной выдаче.
 */
export function storeSearchUrls(name) {
  const q = encodeURIComponent(name.trim());
  return {
    dns: `https://www.dns-shop.ru/search/?q=${q}`,
    market: `https://market.yandex.ru/search?text=${q}`,
  };
}

/**
 * Копирует текст в буфер обмена. Сначала современный Clipboard API,
 * при отказе (нет разрешения / небезопасный контекст) — запасной вариант
 * через скрытый textarea и execCommand. Возвращает true при успехе.
 */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

/** Экранирование для вставки текста/атрибутов в HTML-строки. */
export function esc(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
