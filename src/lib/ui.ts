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
};

export function getIcon(name: string): LucideIcon {
  return ICONS[name] ?? Cpu;
}

export function tierLabel(tier: string): string {
  switch (tier) {
    case 'budget':
      return 'Бюджет';
    case 'mid':
      return 'Среднебюджетный';
    case 'high':
      return 'Суб-флагман';
    case 'flagship':
      return 'Флагман';
    default:
      return tier;
  }
}

export function tierColor(tier: string): string {
  switch (tier) {
    case 'budget':
      return 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30';
    case 'mid':
      return 'text-sky-300 bg-sky-500/10 border-sky-500/30';
    case 'high':
      return 'text-violet-300 bg-violet-500/10 border-violet-500/30';
    case 'flagship':
      return 'text-amber-300 bg-amber-500/10 border-amber-500/30';
    default:
      return 'text-ink-200 bg-ink-700 border-ink-600';
  }
}

export function useCaseLabel(u: UseCase): string {
  switch (u) {
    case 'Gaming':
      return 'Игры';
    case 'Workstation':
      return 'Рабочая станция';
    case 'Budget':
      return 'Бюджет';
    case 'Flagship':
      return 'Флагман';
    case 'Streaming':
      return 'Стриминг';
    case 'Creator':
      return 'Контент';
    default:
      return u;
  }
}

// Ориентировочный курс USD → RUB. Меняйте это значение, чтобы перевычислить все цены разом.
const USD_TO_RUB = 92;

function toRub(usd: number): number {
  return Math.round((usd * USD_TO_RUB) / 100) * 100;
}

export function formatPrice(low: number, high: number): string {
  const lo = toRub(low);
  const hi = toRub(high);
  if (lo === hi) return `${lo.toLocaleString('ru-RU')} ₽`;
  return `${lo.toLocaleString('ru-RU')}–${hi.toLocaleString('ru-RU')} ₽`;
}
