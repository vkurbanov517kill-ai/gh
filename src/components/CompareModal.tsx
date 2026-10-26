import { X, Check, Minus } from 'lucide-react';
import { type PCComponent, CATEGORIES } from '@/data/components';
import { getIcon, tierColor, tierLabel, useCaseLabel, formatPrice } from '@/lib/ui';

interface Props {
  items: PCComponent[];
  onClose: () => void;
}

type SpecRow = { label: string; values: (string | null)[] };

export default function CompareModal({ items, onClose }: Props) {
  if (items.length === 0) return null;

  // Build a unified spec table across all selected items.
  const allKeys = Array.from(new Set(items.flatMap((i) => i.specs.map((s) => s.label))));
  const rows: SpecRow[] = allKeys.map((label) => ({
    label,
    values: items.map((i) => i.specs.find((s) => s.label === label)?.value ?? null),
  }));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink-950/80 p-0 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl animate-slideUp overflow-hidden rounded-t-3xl border border-ink-700 bg-ink-850 shadow-card sm:animate-scaleIn sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-ink-700 px-6 py-4">
          <h2 className="text-lg font-bold text-ink-50">
            Сравнение {items.length} компонент{items.length === 1 ? 'а' : 'ов'}
          </h2>
          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-xl border border-ink-600 bg-ink-800 text-ink-300 transition-colors hover:text-ink-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[80vh] overflow-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead className="sticky top-0 z-10 bg-ink-850">
              <tr>
                <th className="w-40 border-b border-ink-700 px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider text-ink-500">
                  Параметр
                </th>
                {items.map((c) => {
                  const cat = CATEGORIES.find((x) => x.id === c.category)!;
                  const Icon = getIcon(cat.icon);
                  return (
                    <th key={c.id} className="border-b border-l border-ink-700 px-4 py-4 text-left align-top">
                      <div className="flex items-center gap-2">
                        <span className="grid h-9 w-9 place-items-center rounded-lg border border-ink-600 bg-ink-800 text-accent-glow">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="text-[10px] uppercase tracking-wider text-ink-500">
                            {c.brand} · {cat.singular}
                          </div>
                          <div className="text-sm font-semibold leading-tight text-ink-50">{c.name}</div>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tierColor(c.priceTier)}`}>
                          {tierLabel(c.priceTier)}
                        </span>
                        <span className="font-mono text-xs text-ink-300">{formatPrice(c.priceLow, c.priceHigh)}</span>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {/* Year row */}
              <tr>
                <td className="border-b border-ink-700/60 px-4 py-3 text-xs font-medium uppercase tracking-wider text-ink-400">
                  Год выпуска
                </td>
                {items.map((c) => (
                  <td key={c.id} className="border-b border-l border-ink-700/60 px-4 py-3 text-sm font-medium text-ink-100">
                    {c.releaseYear}
                  </td>
                ))}
              </tr>
              {/* Architecture row */}
              <tr className="bg-ink-900/40">
                <td className="border-b border-ink-700/60 px-4 py-3 text-xs font-medium uppercase tracking-wider text-ink-400">
                  Архитектура
                </td>
                {items.map((c) => (
                  <td key={c.id} className="border-b border-l border-ink-700/60 px-4 py-3 text-sm font-medium text-ink-100">
                    {c.architecture ?? <span className="inline-flex items-center text-ink-500"><Minus className="h-3.5 w-3.5" /></span>}
                  </td>
                ))}
              </tr>
              {/* Operating temperature row */}
              <tr>
                <td className="border-b border-ink-700/60 px-4 py-3 text-xs font-medium uppercase tracking-wider text-ink-400">
                  Раб. температура
                </td>
                {items.map((c) => (
                  <td key={c.id} className="border-b border-l border-ink-700/60 px-4 py-3 text-sm font-medium text-ink-100">
                    {c.operatingTemp ?? <span className="inline-flex items-center text-ink-500"><Minus className="h-3.5 w-3.5" /></span>}
                  </td>
                ))}
              </tr>
              {rows.map((row, i) => (
                <tr key={row.label} className={i % 2 === 0 ? 'bg-ink-900/40' : ''}>
                  <td className="border-b border-ink-700/60 px-4 py-3 text-xs font-medium uppercase tracking-wider text-ink-400">
                    {row.label}
                  </td>
                  {row.values.map((v, j) => (
                    <td
                      key={j}
                      className="border-b border-l border-ink-700/60 px-4 py-3 text-sm font-medium text-ink-100"
                    >
                      {v ?? <span className="inline-flex items-center text-ink-500"><Minus className="h-3.5 w-3.5" /></span>}
                    </td>
                  ))}
                </tr>
              ))}
              {/* Use-case row */}
              <tr className="bg-ink-900/40">
                <td className="border-b border-ink-700/60 px-4 py-3 text-xs font-medium uppercase tracking-wider text-ink-400">
                  Назначение
                </td>
                {items.map((c) => (
                  <td key={c.id} className="border-b border-l border-ink-700/60 px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {c.useCases.map((u) => (
                        <span key={u} className="chip pointer-events-none text-[10px]">
                          {useCaseLabel(u)}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              {/* Price highlight row */}
              <tr>
                <td className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-ink-500">
                  Цена
                </td>
                {items.map((c) => (
                  <td key={c.id} className="border-l border-ink-700/60 px-4 py-3">
                    <div className="font-mono text-sm font-bold text-accent-glow">
                      {formatPrice(c.priceLow, c.priceHigh)}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-ink-700 px-6 py-3 text-xs text-ink-400">
          <span className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-accent-glow" />
            Подсказка: добавляйте до 3 компонентов для сравнения.
          </span>
          <button onClick={onClose} className="text-ink-300 hover:text-ink-100">
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
