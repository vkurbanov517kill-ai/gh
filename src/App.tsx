import { useMemo, useState, useEffect, useCallback } from 'react';
import { Search, X, Sun, Moon, GitCompareArrows, Cpu, Wrench } from 'lucide-react';
import { CATEGORIES, COMPONENTS, type ComponentCategory, type PCComponent } from '@/data/components';
import { getIcon, tierLabel } from '@/lib/ui';
import type { BuildSelection } from '@/lib/compatibility';
import Hero from '@/components/Hero';
import ComponentCard from '@/components/ComponentCard';
import ComponentModal from '@/components/ComponentModal';
import ComparisonTray from '@/components/ComparisonTray';
import CompareModal from '@/components/CompareModal';
import CategorySection from '@/components/CategorySection';
import BuildCheckerModal from '@/components/BuildCheckerModal';

export default function App() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ComponentCategory | 'all'>('all');
  const [filters, setFilters] = useState<Record<string, Set<string>>>({});
  const [selected, setSelected] = useState<PCComponent | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showBuild, setShowBuild] = useState(false);
  const [build, setBuild] = useState<BuildSelection>({});
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('wikipc-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
    localStorage.setItem('wikipc-theme', theme);
  }, [theme]);

  const toggleFilter = useCallback((category: ComponentCategory, key: string, value: string) => {
    setFilters((prev) => {
      const catKey = `${category}:${key}`;
      const current = new Set(prev[catKey] ?? []);
      if (current.has(value)) current.delete(value);
      else current.add(value);
      const next = { ...prev, [catKey]: current };
      return next;
    });
  }, []);

  const clearFilters = useCallback((category: ComponentCategory) => {
    setFilters((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        if (k.startsWith(`${category}:`)) delete next[k];
      });
      return next;
    });
  }, []);

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }, []);

  const setBuildPart = useCallback((category: ComponentCategory, component: PCComponent | undefined) => {
    setBuild((prev) => {
      const next = { ...prev };
      if (component) next[category] = component;
      else delete next[category];
      return next;
    });
  }, []);

  const clearBuildPart = useCallback((category: ComponentCategory) => {
    setBuild((prev) => {
      const next = { ...prev };
      delete next[category];
      return next;
    });
  }, []);

  const clearBuildAll = useCallback(() => setBuild({}), []);

  const toggleAddToBuild = useCallback((component: PCComponent) => {
    setBuild((prev) => {
      const next = { ...prev };
      if (prev[component.category]?.id === component.id) {
        delete next[component.category];
      } else {
        next[component.category] = component;
      }
      return next;
    });
  }, []);

  const buildFilled = Object.values(build).filter(Boolean).length;

  const compareItems = useMemo(
    () => compareIds.map((id) => COMPONENTS.find((c) => c.id === id)).filter(Boolean) as PCComponent[],
    [compareIds],
  );

  // Close modal on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showCompare) setShowCompare(false);
        else if (selected) setSelected(null);
        else if (showSearch) setShowSearch(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showCompare, selected, showSearch]);

  const globalResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return COMPONENTS.filter((c) => {
      const haystack = `${c.name} ${c.brand} ${c.tagline} ${c.useCases.join(' ')} ${c.specs
        .map((s) => `${s.label} ${s.value}`)
        .join(' ')}`.toLowerCase();
      return haystack.includes(q);
    }).slice(0, 12);
  }, [query]);

  const scrollToCategory = (id: ComponentCategory) => {
    setActiveCategory(id);
    setShowSearch(false);
    requestAnimationFrame(() => {
      document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'auto', block: 'start' });
    });
  };

  return (
    <div className="relative min-h-screen">
      <div className="app-backdrop" />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-ink-800/80 bg-ink-950/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => {
              setActiveCategory('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-accent/40 bg-accent/10 text-accent-glow shadow-glow">
              <Cpu className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-ink-50">
              Wiki<span className="text-accent-glow">PC</span>
            </span>
          </button>

          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {CATEGORIES.slice(0, 6).map((cat) => (
              <button
                key={cat.id}
                onClick={() => scrollToCategory(cat.id)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink-300 transition-colors hover:bg-ink-800 hover:text-ink-100"
              >
                {cat.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setShowSearch(true)}
              className="group flex items-center gap-2 rounded-xl border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-ink-300 transition-colors hover:border-ink-600 hover:text-ink-100"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Поиск компонентов…</span>
              <kbd className="ml-2 hidden rounded border border-ink-600 bg-ink-800 px-1.5 py-0.5 text-[10px] text-ink-400 sm:inline">
                /
              </kbd>
            </button>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="grid h-9 w-9 place-items-center rounded-xl border border-ink-700 bg-ink-850 text-ink-300 transition-colors hover:border-ink-600 hover:text-ink-100"
              aria-label="Переключить тему"
              title={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setShowBuild(true)}
              className="relative grid h-9 w-9 place-items-center rounded-xl border border-ink-700 bg-ink-850 text-ink-300 transition-colors hover:border-accent/40 hover:text-accent-glow"
              aria-label="Проверка совместимости"
              title="Проверка совместимости сборки"
            >
              <Wrench className="h-4 w-4" />
              {buildFilled > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-ink-950">
                  {buildFilled}
                </span>
              )}
            </button>
            <button
              onClick={() => compareIds.length > 0 && setShowCompare(true)}
              disabled={compareIds.length === 0}
              className="relative grid h-9 w-9 place-items-center rounded-xl border border-ink-700 bg-ink-850 text-ink-300 transition-colors hover:border-ink-600 hover:text-ink-100 disabled:opacity-40"
              aria-label="Сравнение"
            >
              <GitCompareArrows className="h-4 w-4" />
              {compareIds.length > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-ink-950">
                  {compareIds.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-32 pt-6 sm:px-6 lg:px-8">
        <Hero onJump={scrollToCategory} />

        {/* Category tabs */}
        <div className="no-scrollbar sticky top-16 z-30 -mx-4 mt-8 overflow-x-auto border-y border-ink-800/80 bg-ink-950/80 px-4 py-2.5 backdrop-blur-xl sm:mx-0 sm:rounded-2xl sm:border">
          <div className="flex min-w-max items-center gap-1.5">
            <button
              onClick={() => setActiveCategory('all')}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                activeCategory === 'all'
                  ? 'bg-accent/15 text-accent-glow ring-1 ring-accent/40'
                  : 'text-ink-300 hover:bg-ink-800 hover:text-ink-100'
              }`}
            >
              Все ({COMPONENTS.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = COMPONENTS.filter((c) => c.category === cat.id).length;
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-accent/15 text-accent-glow ring-1 ring-accent/40'
                      : 'text-ink-300 hover:bg-ink-800 hover:text-ink-100'
                  }`}
                >
                  {cat.label}
                  <span className={`rounded-full px-1.5 text-[10px] font-semibold ${active ? 'bg-accent/20 text-accent-glow' : 'bg-ink-800 text-ink-400'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category quick-nav */}
        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((cat) => {
            const Icon = getIcon(cat.icon);
            const count = COMPONENTS.filter((c) => c.category === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => scrollToCategory(cat.id)}
                className="group surface relative overflow-hidden p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-ink-600 hover:shadow-card"
              >
                <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${cat.accent} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />
                <div className="relative">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-ink-600 bg-ink-800 text-accent-glow">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <div className="mt-3 text-sm font-semibold text-ink-100">{cat.label}</div>
                  <div className="text-xs text-ink-400">{count} тов.</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Component sections */}
        <div className="mt-16 space-y-20">
          {CATEGORIES.filter((cat) => activeCategory === 'all' || activeCategory === cat.id).map((cat) => (
            <CategorySection
              key={cat.id}
              category={cat}
              filters={filters}
              onToggleFilter={toggleFilter}
              onClearFilters={clearFilters}
              onSelect={setSelected}
              onToggleCompare={toggleCompare}
              compareIds={compareIds}
              onAddToBuild={toggleAddToBuild}
              buildIdForCategory={build[cat.id]?.id}
            />
          ))}
        </div>

        {/* Footer */}
        <footer className="mt-24 border-t border-ink-800 pt-10 text-center">
          <div className="flex items-center justify-center gap-2 text-sm text-ink-400">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <p className="mx-auto mt-3 max-w-md text-xs text-ink-500">
            Характеристики — примерные данные для справочного выбора. Цены — ориентировочные диапазоны и могут
            отличаться в зависимости от магазина и региона.
          </p>
        </footer>
      </main>

      <ComparisonTray
        items={compareItems}
        onOpen={() => setShowCompare(true)}
        onRemove={(id) => toggleCompare(id)}
        onClear={() => setCompareIds([])}
      />

      {selected && (
        <ComponentModal
          component={selected}
          onClose={() => setSelected(null)}
          onAddToBuild={toggleAddToBuild}
          inBuild={!!build[selected.category] && build[selected.category]!.id === selected.id}
        />
      )}

      {showCompare && (
        <CompareModal items={compareItems} onClose={() => setShowCompare(false)} />
      )}

      {showBuild && (
        <BuildCheckerModal
          build={build}
          onClose={() => setShowBuild(false)}
          onSetPart={setBuildPart}
          onClearPart={clearBuildPart}
          onClearAll={clearBuildAll}
        />
      )}

      {/* Global search overlay */}
      {showSearch && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-ink-950/80 px-4 pt-20 backdrop-blur-md"
          onClick={() => setShowSearch(false)}
        >
          <div
            className="w-full max-w-2xl animate-scaleIn surface shadow-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-ink-700 px-4 py-3">
              <Search className="h-5 w-5 text-ink-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск по названию, бренду или характеристике — например «AM5», «4090», «DDR5 6000»…"
                className="flex-1 bg-transparent text-base text-ink-100 placeholder:text-ink-500 focus:outline-none"
              />
              <button
                onClick={() => setShowSearch(false)}
                className="grid h-7 w-7 place-items-center rounded-lg text-ink-400 hover:bg-ink-800 hover:text-ink-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {query.trim() === '' ? (
                <div className="px-4 py-10 text-center text-sm text-ink-400">
                  Начните вводить — поиск по всем {COMPONENTS.length} компонентам.
                </div>
              ) : globalResults.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-ink-400">
                  Ничего не найдено по запросу «{query}».
                </div>
              ) : (
                <ul className="space-y-1">
                  {globalResults.map((c) => {
                    const cat = CATEGORIES.find((x) => x.id === c.category)!;
                    const Icon = getIcon(cat.icon);
                    return (
                      <li key={c.id}>
                        <button
                          onClick={() => {
                            setSelected(c);
                            setShowSearch(false);
                            setQuery('');
                          }}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-ink-800"
                        >
                          <span className="grid h-9 w-9 place-items-center rounded-lg border border-ink-600 bg-ink-850 text-accent-glow">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium text-ink-100">
                              {c.brand} {c.name}
                            </div>
                            <div className="truncate text-xs text-ink-400">
                              {cat.label} · {tierLabel(c.priceTier)}{c.facets.version ? ` · ${c.facets.version === 'desktop' ? 'Десктоп' : 'Мобильная'}` : ''}
                            </div>
                          </div>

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

      {/* Keyboard shortcut for search */}
      <KeyboardShortcuts onOpenSearch={() => setShowSearch(true)} />
    </div>
  );
}

function KeyboardShortcuts({ onOpenSearch }: { onOpenSearch: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        onOpenSearch();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onOpenSearch]);
  return null;
}