import { GitCompareArrows, X, Trash2 } from 'lucide-react';
import { type PCComponent, CATEGORIES } from '@/data/components';
import { getIcon } from '@/lib/ui';

interface Props {
  items: PCComponent[];
  onOpen: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export default function ComparisonTray({ items, onOpen, onRemove, onClear }: Props) {
  if (items.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 animate-slideUp border-t border-ink-700 bg-ink-900/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="hidden items-center gap-2 text-sm font-semibold text-ink-100 sm:flex">
          <GitCompareArrows className="h-4 w-4 text-accent-glow" />
          Сравнение
        </div>
        <div className="flex flex-1 items-center gap-2 overflow-x-auto">
          {items.map((c) => {
            const cat = CATEGORIES.find((x) => x.id === c.category)!;
            const Icon = getIcon(cat.icon);
            return (
              <div
                key={c.id}
                className="flex shrink-0 items-center gap-2 rounded-xl border border-ink-600 bg-ink-850 px-2.5 py-1.5"
              >
                <Icon className="h-4 w-4 text-accent-glow" />
                <span className="max-w-[140px] truncate text-sm text-ink-100">{c.name}</span>
                <button
                  onClick={() => onRemove(c.id)}
                  aria-label={`Убрать ${c.name} из сравнения`}
                  className="grid h-5 w-5 place-items-center rounded text-ink-400 hover:bg-ink-700 hover:text-ink-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
          {Array.from({ length: 3 - items.length }).map((_, i) => (
            <div
              key={i}
              className="hidden shrink-0 items-center gap-2 rounded-xl border border-dashed border-ink-600 px-2.5 py-1.5 text-xs text-ink-500 sm:flex"
            >
              + Добавить ещё
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onClear}
            className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-ink-400 hover:text-ink-100 sm:inline-flex"
          >
            <Trash2 className="h-4 w-4" />
            Очистить
          </button>
          <button
            onClick={onOpen}
            disabled={items.length < 2}
            className="btn-primary disabled:opacity-40 disabled:hover:bg-accent/10 disabled:hover:shadow-none"
          >
            <GitCompareArrows className="h-4 w-4" />
            Сравнить {items.length}
          </button>
        </div>
      </div>
    </div>
  );
}
