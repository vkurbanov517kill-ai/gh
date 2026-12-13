/* eslint-disable react-hooks/static-components -- getIcon() это lookup существующего компонента из таблицы ICONS, а не создание компонента в рендере (false positive правила) */
import { useEffect, useMemo, useState } from 'react';
import { X, RotateCcw } from 'lucide-react';
import { type CategoryMeta, type PCComponent, loadCategory } from '@/data/components';
import { getIcon, tierLabel, versionLabel, coresLabel } from '@/lib/ui';
import { usePriceFeed, priceDrop } from '@/lib/prices';
import ComponentCard from './ComponentCard';
import EmptyState from './EmptyState';

interface Props {
  category: CategoryMeta;
  filters: Record<string, Set<string>>;
  onToggleFilter: (cat: CategoryMeta['id'], key: string, value: string) => void;
  onClearFilters: (cat: CategoryMeta['id']) => void;
  onSelect: (c: PCComponent) => void;
  onToggleCompare: (id: string) => void;
  compareIds: string[];
  onAddToBuild?: (component: PCComponent) => void;
  buildIdForCategory?: string;
}

export default function CategorySection({
  category,
  filters,
  onToggleFilter,
  onClearFilters,
  onSelect,
  onToggleCompare,
  compareIds,
  onAddToBuild,
  buildIdForCategory,
}: Props) {
  const Icon = getIcon(category.icon);

  // Данные категории подгружаются отдельным чанком (см. loadCategory в data/components)
  const [data, setData] = useState<PCComponent[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadCategory(category.id).then((list) => {
      if (!cancelled) setData(list);
    });
    return () => {
      cancelled = true;
    };
  }, [category.id]);

  const items = useMemo(() => (data ?? []).filter((c) => c.category === category.id), [data]);
  const feed = usePriceFeed();
  const discountCount = useMemo(
    () => items.filter((c) => priceDrop(c, feed) !== null).length,
    [items, feed],
  );

  const activeFilterCount = useMemo(
    () => Object.entries(filters).filter(([k, v]) => k.startsWith(`${category.id}:`) && v.size > 0).length,
    [filters, category.id],
  );

  const filtered = useMemo(() => {
    return items.filter((c) => {
      return category.filters.every((f) => {
        const key = `${category.id}:${f.key}`;
        const selected = filters[key];
        if (!selected || selected.size === 0) return true;
        return selected.has(c.facets[f.key] ?? '');
      });
    });
  }, [items, filters, category]);

  const sorted = useMemo(
    () => [...filtered].sort((a, b) => a.priceLow - b.priceLow),
    [filtered],
  );

  return (
    <section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-ink-600 bg-ink-800 text-accent-glow">
              <Icon className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-ink-50">{category.label}</h2>
              <p className="mt-0.5 max-w-2xl text-base text-ink-400 sm:text-xl">{category.blurb}</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm text-ink-400">
          {discountCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
              ↓ {discountCount} со скидкой
            </span>
          )}
          <span>
            показано <span className="font-mono text-ink-200">{sorted.length}</span> из {items.length}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-5 space-y-3">
        {category.filters.map((f) => {
          const key = `${category.id}:${f.key}`;
          const active = filters[key] ?? new Set<string>();
          return (
            <div key={f.key} className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-ink-300">
                {f.label}:
              </span>
              {f.options.map((opt) => {
                const isActive = active.has(opt);
                return (
                  <button
                    key={opt}
                    onClick={() => onToggleFilter(category.id, f.key, opt)}
                    aria-pressed={isActive}
                    className={`chip ${isActive ? 'chip-active' : ''}`}
                  >
                    {f.key === 'priceTier' ? tierLabel(opt) : f.key === 'version' ? versionLabel(opt) : f.key === 'cores' ? coresLabel(opt) : opt}
                  </button>
                );
              })}
            </div>
          );
        })}
        {activeFilterCount > 0 && (
          <button
            onClick={() => onClearFilters(category.id)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-400 transition-colors hover:text-accent-glow"
          >
            <RotateCcw className="h-3 w-3" />
            Очистить фильтры
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Grid */}
      {!data ? (
        <div className="mt-6 grid animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-80 rounded-2xl border border-ink-700 bg-ink-850/60" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <EmptyState onReset={() => onClearFilters(category.id)} />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {sorted.map((c) => (
            <ComponentCard
              key={c.id}
              component={c}
              category={category}
              onToggleCompare={onToggleCompare}
              inCompare={compareIds.includes(c.id)}
              compareDisabled={compareIds.length >= 3}
              onSelect={onSelect}
              onAddToBuild={onAddToBuild}
              inBuild={buildIdForCategory === c.id}
            />
          ))}
        </div>
      )}
    </section>
  );
}
