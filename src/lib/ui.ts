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
      return 'text-emerald-600 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/30';
    case 'mid':
      return 'text-sky-700 dark:text-sky-300 bg-sky-500/10 border-sky-500/30';
    case 'high':
      return 'text-violet-700 dark:text-violet-300 bg-violet-500/10 border-violet-500/30';
    case 'flagship':
      return 'text-amber-700 dark:text-amber-300 bg-amber-500/10 border-amber-500/30';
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
      return 'text-cyan-700 dark:text-cyan-300 bg-cyan-500/10 border-cyan-500/30';
    case 'mobile':
      return 'text-orange-700 dark:text-orange-300 bg-orange-500/10 border-orange-500/30';
    default:
      return 'text-ink-200 bg-ink-700 border-ink-600';
  }
}

// Фиксированный курс USD → RUB (выбран пользователем: ≈83 ₽ за доллар).
export const USD_TO_RUB = 83;

/**
 * Диапазон цены в рублях в компактной форме: «≈46–51К ₽» или «≈46К ₽».
 * Округление до тысяч, суффикс «К». Вход — цены в долларах (USD),
 * конвертируются по фиксированному курсу.
 */
export function formatPriceRange(lowUsd: number, highUsd: number): string {
  const lo = Math.round((lowUsd * USD_TO_RUB) / 1000);
  const hi = Math.round((highUsd * USD_TO_RUB) / 1000);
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
