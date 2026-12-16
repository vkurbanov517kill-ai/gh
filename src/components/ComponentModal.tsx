/* eslint-disable react-hooks/static-components -- getIcon() это lookup существующего компонента из таблицы ICONS, а не создание компонента в рендере (false positive правила) */
import { X, Cpu, Thermometer, Wrench, Check, ExternalLink, Star } from 'lucide-react';
import { type PCComponent, CATEGORIES, type UseCase } from '@/data/components';
import { getIcon, tierColor, tierLabel, caseLabel, versionLabel, versionColor, formatPriceRange, storeSearchUrls } from '@/lib/ui';
import { usePriceFeed, priceDrop } from '@/lib/prices';

interface Props {
  component: PCComponent;
  onClose: () => void;
  onAddToBuild?: (component: PCComponent) => void;
  inBuild?: boolean;
}

const useCaseColors: Record<UseCase, string> = {
  Gaming: 'text-cyan-300 light:text-cyan-700 bg-cyan-500/10 border-cyan-500/30',
  Workstation: 'text-violet-300 light:text-violet-700 bg-violet-500/10 border-violet-500/30',
  Budget: 'text-emerald-300 light:text-emerald-700 bg-emerald-500/10 border-emerald-500/30',
  Flagship: 'text-amber-300 light:text-amber-700 bg-amber-500/10 border-amber-500/30',
  Streaming: 'text-rose-300 light:text-rose-700 bg-rose-500/10 border-rose-500/30',
  Creator: 'text-sky-300 light:text-sky-700 bg-sky-500/10 border-sky-500/30',
};

export default function ComponentModal({ component, onClose, onAddToBuild, inBuild }: Props) {
  const category = CATEGORIES.find((c) => c.id === component.category)!;
  const Icon = getIcon(category.icon);
  const feed = usePriceFeed();
  const drop = priceDrop(component, feed);
  const stores = storeSearchUrls(component.name);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink-950/80 p-0 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Подробнее: ${component.brand} ${component.name}`}
        className="relative w-full max-w-2xl animate-slideUp overflow-hidden rounded-t-3xl border border-ink-700 bg-ink-850 shadow-card sm:animate-scaleIn sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`relative bg-gradient-to-br ${category.accent} p-6`}>
          <div className="absolute inset-0 bg-ink-950/60" />
          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-ink-600 bg-ink-900 text-accent-glow">
                <Icon className="h-7 w-7" strokeWidth={1.8} />
              </span>
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-ink-400">
                  {component.brand} · {category.singular}
                </div>
                <h2 className="mt-1 text-2xl font-bold leading-tight text-ink-50">{component.name}</h2>
                <p className="mt-1.5 text-sm text-ink-300">{component.tagline}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Закрыть"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-ink-600 bg-ink-800 text-ink-300 transition-colors hover:text-ink-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="relative mt-4 flex flex-wrap items-center gap-2">
            {component.popular && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-300 light:text-amber-700">
                <Star className="h-3 w-3" />
                Народный выбор
              </span>
            )}
            {component.facets.version && (
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${versionColor(component.facets.version)}`}>
                {versionLabel(component.facets.version)}
              </span>
            )}
            <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${tierColor(component.priceTier)}`}>
              {tierLabel(component.priceTier)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-600 bg-ink-900 px-2.5 py-0.5 text-xs text-ink-300">
              <Cpu className="h-3 w-3" />
              Релиз {component.releaseYear}
            </span>
            {component.architecture && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-600 bg-ink-900 px-2.5 py-0.5 text-xs text-ink-300">
                <Cpu className="h-3 w-3" />
                {component.architecture}
              </span>
            )}
            {component.operatingTemp && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-600 bg-ink-900 px-2.5 py-0.5 text-xs text-ink-300">
                <Thermometer className="h-3 w-3" />
                {component.operatingTemp}
              </span>
            )}
            {component.useCases.map((u) => (
              <span key={u} className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${useCaseColors[u]}`}>
                {caseLabel(u)}
              </span>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] overflow-y-auto p-6">
          {/* Цена + где купить */}
          <div className="mb-6 rounded-2xl border border-ink-700 bg-ink-900/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Цена</div>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  {drop ? (
                    <>
                      <span className="text-lg font-bold text-emerald-300">
                        {formatPriceRange(drop.currentLow, drop.currentHigh)}
                      </span>
                      <span className="text-sm text-ink-500 line-through">
                        {formatPriceRange(drop.baseLow, drop.baseHigh)}
                      </span>
                      <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                        ↓ −{drop.pct}%
                      </span>
                    </>
                  ) : (
                    <span className="text-lg font-bold text-ink-100">
                      {formatPriceRange(component.priceLow, component.priceHigh)}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-ink-400">Где купить:</span>
                <a
                  href={stores.dns}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-ink-600 bg-ink-800 px-3 py-1.5 text-xs font-medium text-ink-200 transition-colors hover:border-accent/40 hover:text-accent-glow"
                >
                  DNS <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={stores.citilink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-ink-600 bg-ink-800 px-3 py-1.5 text-xs font-medium text-ink-200 transition-colors hover:border-accent/40 hover:text-accent-glow"
                >
                  Ситилинк <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-400">Характеристики</h3>
          <dl className="mt-3 divide-y divide-ink-700/70">
            {component.specs.map((s) => (
              <div key={s.label} className="grid grid-cols-2 gap-3 py-2.5 text-sm">
                <dt className="text-ink-400">{s.label}</dt>
                <dd className="text-right font-medium text-ink-100">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Footer: add to build */}
        {onAddToBuild && (
          <div className="flex items-center justify-between border-t border-ink-700 px-6 py-4">
            <span className="text-xs text-ink-400">
              {inBuild ? 'Добавлен в сборку' : 'Добавить в сборку для проверки совместимости'}
            </span>
            <button
              onClick={() => onAddToBuild(component)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all ${
                inBuild
                  ? 'border border-accent/50 bg-accent/15 text-accent-glow'
                  : 'btn-primary'
              }`}
            >
              {inBuild ? <Check className="h-4 w-4" /> : <Wrench className="h-4 w-4" />}
              {inBuild ? 'В сборке' : 'В сборку'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
