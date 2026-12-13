import {
  Cpu,
  MonitorPlay,
  CircuitBoard,
  MemoryStick,
  HardDrive,
  Plug,
  Fan,
  Box,
  Monitor,
  Syringe,
  type LucideIcon,
} from 'lucide-react';
import { type UseCase } from '@/data/components';

const ICONS: Record<string, LucideIcon> = {
  Cpu,
  MonitorPlay,
  CircuitBoard,
  MemoryStick,
  HardDrive,
  Plug,
  Fan,
  Box,
  Monitor,
  Syringe,
};

export function getIcon(name: string): LucideIcon {
  return ICONS[name] ?? Cpu;
}

export function tierLabel(tier: string): string {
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

export function tierColor(tier: string): string {
  switch (tier) {
    case 'budget':
      return 'text-emerald-300 light:text-emerald-600 bg-emerald-500/10 border-emerald-500/30';
    case 'mid':
      return 'text-sky-300 light:text-sky-700 bg-sky-500/10 border-sky-500/30';
    case 'high':
      return 'text-violet-300 light:text-violet-700 bg-violet-500/10 border-violet-500/30';
    case 'flagship':
      return 'text-amber-300 light:text-amber-700 bg-amber-500/10 border-amber-500/30';
    default:
      return 'text-ink-200 bg-ink-700 border-ink-600';
  }
}

export function caseLabel(u: UseCase): string {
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

export function coresLabel(cores: string): string {
  const n = Number(cores);
  if (!Number.isFinite(n)) return cores;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} ядро`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${n} ядра`;
  return `${n} ядер`;
}

/** Русская плюрализация: 1 компонент / 2 компонента / 5 компонентов. */
export function componentsLabel(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'компонент';
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return 'компонента';
  return 'компонентов';
}

export function versionLabel(v: string): string {
  switch (v) {
    case 'desktop':
      return 'Десктоп';
    case 'mobile':
      return 'Мобильная';
    default:
      return v;
  }
}

export function versionColor(v: string): string {
  switch (v) {
    case 'desktop':
      return 'text-cyan-300 light:text-cyan-700 bg-cyan-500/10 border-cyan-500/30';
    case 'mobile':
      return 'text-orange-300 light:text-orange-700 bg-orange-500/10 border-orange-500/30';
    default:
      return 'text-ink-200 bg-ink-700 border-ink-600';
  }
}

/**
 * Диапазон цены в рублях в компактной форме: «≈46–51К ₽» или «≈46К ₽».
 * Вход — цены в тысячах рублей (К ₽); округление до целых, суффикс «К».
 */
export function formatPriceRange(lowK: number, highK: number): string {
  const lo = Math.round(lowK);
  const hi = Math.round(highK);
  return lo === hi ? `≈${lo}К ₽` : `≈${lo}–${hi}К ₽`;
}

/**
 * Поисковые ссылки на магазины (DNS и Ситилинк) по названию модели.
 * Прямых ссылок на товары в каталоге нет, поэтому используем поиск магазина —
 * такие ссылки не устаревают и всегда ведут к актуальной выдаче.
 */
export function storeSearchUrls(name: string): { dns: string; citilink: string } {
  const q = encodeURIComponent(name.trim());
  return {
    dns: `https://www.dns-shop.ru/search/?q=${q}`,
    citilink: `https://www.citilink.ru/search/?q=${q}`,
  };
}

/**
 * Копирует текст в буфер обмена. Сначала современный Clipboard API,
 * при отказе (нет разрешения / небезопасный контекст) — запасной вариант
 * через скрытый textarea и execCommand. Возвращает true при успехе.
 */
export async function copyText(text: string): Promise<boolean> {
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
