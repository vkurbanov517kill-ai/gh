/* eslint-disable react-hooks/static-components -- getIcon() это lookup существующего компонента из таблицы ICONS, а не создание компонента в рендере (false positive правила) */
import { Check, Hammer, Calendar, Cpu, Thermometer, Plus, Star, ExternalLink } from '@/icons';
import { type PCComponent, type CategoryMeta } from '@/data/components';
import { getIcon, tierColor, tierLabel, caseLabel, versionLabel, versionColor, storeSearchUrls } from '@/lib/ui';
import { usePriceFeed, priceDrop } from '@/lib/prices';

interface Props {
  component: PCComponent;
  category: CategoryMeta;
  onToggleCompare: (id: string) => void;
  inCompare: boolean;
  compareDisabled?: boolean;
  onSelect: (c: PCComponent) => void;
  onAddToBuild?: (component: PCComponent) => void;
  inBuild?: boolean;
}

export default function ComponentCard({
  component,
  category,
  onToggleCompare,
  inCompare,
  compareDisabled,
  onSelect,
  onAddToBuild,
  inBuild,
}: Props) {
  const Icon = getIcon(category.icon);
  const feed = usePriceFeed();
  const drop = priceDrop(component, feed);
  const stores = storeSearchUrls(component.name);

  return (
    <div
      className={`group surface relative flex flex-col overflow-hidden p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink-600 hover:shadow-card ${
        inCompare ? 'ring-1 ring-accent/50' : ''
      }`}
    >
      {/* Top: icon + tier + compare */}
      <div className="flex items-start justify-between">
        <span className="grid h-11 w-11 place-items-center rounded-xl border border-ink-600 bg-ink-800 text-accent-glow transition-transform duration-300 group-hover:scale-105">
          <Icon className="h-5 w-5" strokeWidth={2} />
        </span>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {component.popular && (
            <span
              className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-300 light:text-amber-700"
              title="Народный выбор — популярная позиция для массовых сборок"
            >
              <Star className="h-3 w-3" />
              Народный выбор
            </span>
          )}
          {drop && (
            <span
              className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-300"
              title={`Цена снизилась на ${drop.pct}%`}
            >
              ↓ −{drop.pct}%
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
        </div>
      </div>

      {/* Brand + name */}
      <button onClick={() => onSelect(component)} className="mt-3 text-left">
        <div className="text-xs font-medium uppercase tracking-wider text-ink-400">{component.brand}</div>
        <div className="mt-0.5 text-base font-semibold leading-snug text-ink-50 transition-colors group-hover:text-accent-glow">
          {component.name}
        </div>
      </button>

      {/* Meta chips: year / architecture / temp */}
      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-md border border-ink-700 bg-ink-800/60 px-1.5 py-0.5 text-[11px] font-medium text-ink-300">
          <Calendar className="h-3 w-3 text-ink-500" />
          {component.releaseYear}
        </span>
        {component.architecture && (
          <span className="inline-flex items-center gap-1 rounded-md border border-ink-700 bg-ink-800/60 px-1.5 py-0.5 text-[11px] font-medium text-ink-300">
            <Cpu className="h-3 w-3 text-ink-500" />
            <span className="truncate max-w-[120px]">{component.architecture}</span>
          </span>
        )}
        {component.operatingTemp && (
          <span className="inline-flex items-center gap-1 rounded-md border border-ink-700 bg-ink-800/60 px-1.5 py-0.5 text-[11px] font-medium text-ink-300">
            <Thermometer className="h-3 w-3 text-ink-500" />
            <span className="truncate max-w-[120px]">{component.operatingTemp}</span>
          </span>
        )}
        <a
          href={stores.dns}
          target="_blank"
          rel="noopener noreferrer"
          title="Искать в DNS"
          className="inline-flex items-center gap-1 rounded-md border border-ink-700 bg-ink-800/60 px-1.5 py-0.5 text-[11px] font-medium text-ink-300 transition-colors hover:border-accent/40 hover:text-accent-glow"
        >
          DNS <ExternalLink className="h-2.5 w-2.5 text-ink-500" />
        </a>
        <a
          href={stores.market}
          target="_blank"
          rel="noopener noreferrer"
          title="Искать в Яндекс.Маркете"
          className="inline-flex items-center gap-1 rounded-md border border-ink-700 bg-ink-800/60 px-1.5 py-0.5 text-[11px] font-medium text-ink-300 transition-colors hover:border-accent/40 hover:text-accent-glow"
        >
          Маркет <ExternalLink className="h-2.5 w-2.5 text-ink-500" />
        </a>
      </div>

      {/* Tagline */}
      <p className="mt-2 text-sm leading-relaxed text-ink-400">{component.tagline}</p>

      {/* Spec highlights (first 3) */}
      <ul className="mt-3 space-y-1.5 border-t border-ink-700/70 pt-3">
        {component.specs.slice(0, 3).map((s) => (
          <li key={s.label} className="flex items-baseline justify-between gap-2 text-xs">
            <span className="text-ink-400">{s.label}</span>
            <span className="truncate font-medium text-ink-200">{s.value}</span>
          </li>
        ))}
      </ul>

      {/* Use-case tags */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {component.useCases.slice(0, 3).map((u) => (
          <span key={u} className="chip pointer-events-none text-[11px]">
            {caseLabel(u)}
          </span>
        ))}
      </div>

      {/* Footer: actions */}
      <div className="mt-auto flex flex-nowrap items-center justify-end gap-2 pt-4">
        {onAddToBuild && (
          <button
            onClick={() => onAddToBuild(component)}
            title={inBuild ? 'В сборке — нажмите, чтобы убрать' : 'Добавить в сборку'}
            className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-[10px] font-medium transition-colors ${
              inBuild
                ? 'border-accent/50 bg-accent/15 text-accent-glow'
                : 'border-ink-600 bg-ink-800 text-ink-300 hover:border-accent/40 hover:text-accent-glow'
            }`}
          >
            {inBuild ? <Check className="h-3.5 w-3.5 shrink-0" /> : <Hammer className="h-3.5 w-3.5 shrink-0" />}
            В сборку
          </button>
        )}
        <button
          onClick={() => onToggleCompare(component.id)}
          disabled={compareDisabled && !inCompare}
          title={inCompare ? 'Убрать из сравнения' : compareDisabled ? 'Сравнение заполнено' : 'Добавить в сравнение'}
          className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-[10px] font-medium transition-colors ${
            inCompare
              ? 'border-accent/50 bg-accent/15 text-accent-glow'
              : 'border-ink-600 bg-ink-800 text-ink-300 hover:border-accent/40 hover:text-accent-glow disabled:opacity-40 disabled:hover:border-ink-600 disabled:hover:text-ink-300'
          }`}
        >
          {inCompare ? <Check className="h-3.5 w-3.5 shrink-0" /> : <Plus className="h-3.5 w-3.5 shrink-0" />}
          В сравнение
        </button>
        <button
          onClick={() => onSelect(component)}
          className="inline-flex items-center justify-center whitespace-nowrap rounded-lg border border-ink-600 bg-ink-800 px-2 py-1.5 text-[10px] font-medium text-ink-200 transition-colors hover:border-accent/40 hover:text-accent-glow"
        >
          Подробно
        </button>
      </div>
    </div>
  );
}
