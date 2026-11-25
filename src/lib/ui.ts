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
      return 'text-hl-emerald bg-emerald-500/10 border-emerald-500/30';
    case 'mid':
      return 'text-hl-sky bg-sky-500/10 border-sky-500/30';
    case 'high':
      return 'text-hl-violet bg-violet-500/10 border-violet-500/30';
    case 'flagship':
      return 'text-hl-amber bg-amber-500/10 border-amber-500/30';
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
      return 'text-hl-cyan bg-cyan-500/10 border-cyan-500/30';
    case 'mobile':
      return 'text-hl-orange bg-orange-500/10 border-orange-500/30';
    default:
      return 'text-ink-200 bg-ink-700 border-ink-600';
  }
}