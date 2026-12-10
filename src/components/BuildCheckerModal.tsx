import { X, Check, AlertTriangle, AlertCircle, Plus, Trash2, Wrench } from 'lucide-react';
import { type PCComponent, type ComponentCategory, CATEGORIES, loadAll } from '@/data/components';
import { getIcon, tierLabel, versionLabel, formatPriceRange } from '@/lib/ui';
import { type BuildSelection, type CheckStatus, checkCompatibility, getSummary } from '@/lib/compatibility';
import { useEffect, useMemo, useState } from 'react';

interface Props {
  build: BuildSelection;
  onClose: () => void;
  onSetPart: (category: ComponentCategory, component: PCComponent | undefined) => void;
  onClearPart: (category: ComponentCategory) => void;
  onClearAll: () => void;
}

const STATUS_META: Record<CheckStatus, { icon: typeof Check; color: string; bg: string; border: string; label: string }> = {
  ok: { icon: Check, color: 'text-emerald-300', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', label: 'Совместимо' },
  warn: { icon: AlertTriangle, color: 'text-amber-300', bg: 'bg-amber-500/10', border: 'border-amber-500/30', label: 'Внимание' },
  error: { icon: AlertCircle, color: 'text-rose-300', bg: 'bg-rose-500/10', border: 'border-rose-500/30', label: 'Несовместимо' },
};

export default function BuildCheckerModal({ build, onClose, onSetPart, onClearPart, onClearAll }: Props) {
  const [pickingFor, setPickingFor] = useState<ComponentCategory | null>(null);
  const [pickQuery, setPickQuery] = useState('');
  // Список для выбора компонента строится по всем категориям — грузим их при первом открытии пикера
  const [allComponents, setAllComponents] = useState<PCComponent[] | null>(null);
  useEffect(() => {
    if (pickingFor && !allComponents) {
      loadAll().then(setAllComponents);
    }
  }, [pickingFor, allComponents]);

  const checks = useMemo(() => checkCompatibility(build), [build]);
  const summary = useMemo(() => getSummary(build), [build]);

  const errorCount = checks.filter((c) => c.status === 'error').length;
  const warnCount = checks.filter((c) => c.status === 'warn').length;
  const okCount = checks.filter((c) => c.status === 'ok').length;

  const overallStatus: CheckStatus = errorCount > 0 ? 'error' : warnCount > 0 ? 'warn' : okCount > 0 ? 'ok' : 'ok';
  const overallMeta = STATUS_META[overallStatus];

  const pickOptions = useMemo(() => {
    if (!pickingFor) return null;
    const cat = CATEGORIES.find((c) => c.id === pickingFor)!;
    const all = allComponents?.filter((c) => c.category === pickingFor) ?? [];
    const q = pickQuery.trim().toLowerCase();
    const filtered = q
      ? all.filter((c) => `${c.name} ${c.brand} ${c.tagline}`.toLowerCase().includes(q))
      : all;
    return { cat, items: filtered };
  }, [pickingFor, pickQuery, allComponents]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink-950/80 p-0 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl animate-slideUp overflow-hidden rounded-t-3xl border border-ink-700 bg-ink-850 shadow-card sm:animate-scaleIn sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink-700 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-accent/40 bg-accent/10 text-accent-glow">
              <Wrench className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-ink-50">Проверка совместимости сборки</h2>
              <p className="text-xs text-ink-400">Выберите по одному компоненту каждой категории</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-xl border border-ink-600 bg-ink-800 text-ink-300 transition-colors hover:text-ink-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[80vh] overflow-y-auto">
          {/* Summary bar */}
          <div className="flex flex-wrap items-center gap-3 border-b border-ink-700/60 px-6 py-4">
            <div className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${overallMeta.border} ${overallMeta.bg} ${overallMeta.color}`}>
              <overallMeta.icon className="h-4 w-4" />
              {errorCount > 0 ? `${errorCount} несовместим.` : warnCount > 0 ? `${warnCount} предупреждений` : 'Всё совместимо'}
            </div>
            <div className="flex items-center gap-4 text-sm text-ink-300">
              <span className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-400" />
                {okCount}
              </span>
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                {warnCount}
              </span>
              <span className="flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-rose-400" />
                {errorCount}
              </span>
            </div>
            <div className="ml-auto flex items-center gap-3 text-sm">
              <span className="text-ink-400">
                Компонентов: <span className="font-mono font-semibold text-ink-100">{summary.filled}</span>/{summary.total}
              </span>
              {summary.filled > 0 && (
                <span className="font-mono font-semibold text-accent-glow">
                  {formatPriceRange(summary.priceLow, summary.priceHigh)}
                </span>
              )}
              {summary.filled > 0 && (
                <button
                  onClick={onClearAll}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-ink-600 px-2.5 py-1.5 text-xs text-ink-400 transition-colors hover:border-rose-500/40 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Очистить
                </button>
              )}
            </div>
          </div>

          {/* Build slots */}
          <div className="grid grid-cols-1 gap-3 px-6 py-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat) => {
              const selected = build[cat.id];
              const Icon = getIcon(cat.icon);
              return (
                <div
                  key={cat.id}
                  className="rounded-xl border border-ink-700 bg-ink-900/60 p-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-lg border border-ink-600 bg-ink-800 text-accent-glow">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-ink-400">{cat.singular}</span>
                  </div>

                  {selected ? (
                    <div className="mt-2.5">
                      <div className="text-sm font-semibold leading-tight text-ink-50">{selected.name}</div>
                      <div className="mt-0.5 text-xs text-ink-400">{selected.brand}</div>
                      <div className="mt-1.5 flex items-center gap-2">
                        {selected.facets.version && (
                          <span className="text-[10px] text-ink-500">{versionLabel(selected.facets.version)}</span>
                        )}
                        <span className="text-[10px] text-ink-500">{tierLabel(selected.priceTier)}</span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          onClick={() => setPickingFor(cat.id)}
                          className="rounded-lg border border-ink-600 bg-ink-800 px-2.5 py-1.5 text-xs font-medium text-ink-200 transition-colors hover:border-accent/40 hover:text-accent-glow"
                        >
                          Заменить
                        </button>
                        <button
                          onClick={() => onClearPart(cat.id)}
                          className="grid h-7 w-7 place-items-center rounded-lg border border-ink-600 text-ink-400 transition-colors hover:border-rose-500/40 hover:text-rose-300"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setPickingFor(cat.id)}
                      className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-ink-600 py-3 text-xs font-medium text-ink-400 transition-colors hover:border-accent/40 hover:text-accent-glow"
                    >
                      <Plus className="h-4 w-4" />
                      Добавить
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Compatibility results */}
          {checks.length > 0 && (
            <div className="border-t border-ink-700/60 px-6 py-5">
              <h3 className="mb-3 text-sm font-semibold text-ink-100">Результаты проверки</h3>
              <div className="space-y-2">
                {checks.map((check, i) => {
                  const meta = STATUS_META[check.status];
                  const Icon = meta.icon;
                  return (
                    <div
                      key={i}
                      className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 ${meta.border} ${meta.bg}`}
                    >
                      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${meta.color}`} />
                      <div className="min-w-0 flex-1">
                        <span className={`text-sm font-medium ${meta.color}`}>{meta.label}</span>
                        <span className="ml-2 text-sm text-ink-200">{check.message}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {checks.length === 0 && summary.filled > 1 && (
            <div className="border-t border-ink-700/60 px-6 py-5 text-center text-sm text-ink-400">
              Выбранные компоненты пока не имеют проверяемых связей. Добавьте больше деталей для полной проверки.
            </div>
          )}

          {summary.filled <= 1 && (
            <div className="border-t border-ink-700/60 px-6 py-8 text-center text-sm text-ink-400">
              Выберите минимум 2 компонента, чтобы проверить совместимость.
            </div>
          )}
        </div>
      </div>

      {/* Picker overlay */}
      {pickingFor && pickOptions && 'cat' in pickOptions && (
        <div
          className="absolute inset-0 z-10 flex items-start justify-center bg-ink-950/60 pt-16"
          onClick={() => { setPickingFor(null); setPickQuery(''); }}
        >
          <div
            className="w-full max-w-xl animate-scaleIn rounded-2xl border border-ink-700 bg-ink-850 shadow-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-ink-700 px-4 py-3">
              <span className="text-sm font-semibold text-ink-100">Выбрать: {pickOptions.cat.singular}</span>
              <input
                autoFocus
                value={pickQuery}
                onChange={(e) => setPickQuery(e.target.value)}
                placeholder="Поиск…"
                className="flex-1 rounded-lg border border-ink-600 bg-ink-900 px-3 py-1.5 text-sm text-ink-100 placeholder:text-ink-500 focus:border-accent/40 focus:outline-none"
              />
              <button
                onClick={() => { setPickingFor(null); setPickQuery(''); }}
                className="grid h-7 w-7 place-items-center rounded-lg text-ink-400 hover:bg-ink-800 hover:text-ink-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {!allComponents ? (
                <div className="px-4 py-8 text-center text-sm text-ink-400">Загрузка каталога…</div>
              ) : pickOptions.items.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-ink-400">Ничего не найдено</div>
              ) : (
                <ul className="space-y-1">
                  {pickOptions.items.map((c) => {
                    const cat = CATEGORIES.find((x) => x.id === c.category)!;
                    const Icon = getIcon(cat.icon);
                    const isSelected = build[pickingFor]?.id === c.id;
                    return (
                      <li key={c.id}>
                        <button
                          onClick={() => {
                            onSetPart(pickingFor, c);
                            setPickingFor(null);
                            setPickQuery('');
                          }}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-ink-800 ${
                            isSelected ? 'bg-accent/10 ring-1 ring-accent/30' : ''
                          }`}
                        >
                          <span className="grid h-9 w-9 place-items-center rounded-lg border border-ink-600 bg-ink-850 text-accent-glow">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium text-ink-100">{c.brand} {c.name}</div>
                            <div className="truncate text-xs text-ink-400">{formatPriceRange(c.priceLow, c.priceHigh)}</div>
                          </div>
                          {isSelected && <Check className="h-4 w-4 text-accent-glow" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
