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