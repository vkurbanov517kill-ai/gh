import { useMemo, useState, useEffect, useCallback, useRef, lazy, Suspense, type ReactNode } from 'react';
import { Search, X, SlidersHorizontal, Plus, Cpu, Wrench, Sun, Moon, TrendingDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { CATEGORIES, TOTAL_COMPONENTS, loadAll, findComponent, type ComponentCategory, type PCComponent } from '@/data/components';
import { getIcon, tierLabel } from '@/lib/ui';
import { usePriceFeed, countDrops } from '@/lib/prices';
import type { BuildSelection } from '@/lib/compatibility';
import Hero from '@/components/Hero';
import ComparisonTray from '@/components/ComparisonTray';
import CategorySection from '@/components/CategorySection';
import SectionSkeleton from '@/components/SectionSkeleton';

const ComponentModal = lazy(() => import('@/components/ComponentModal'));
const CompareModal = lazy(() => import('@/components/CompareModal'));
const BuildCheckerModal = lazy(() => import('@/components/BuildCheckerModal'));

function pluralRu(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'позиция';
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return 'позиции';
  return 'позиций';
}

export default function App() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query), 200);
    return () => clearTimeout(id);
  }, [query]);
  const [, setActiveCategory] = useState<ComponentCategory | 'all'>('all');
  const [filters, setFilters] = useState<Record<string, Set<string>>>({});
  const [selected, setSelected] = useState<PCComponent | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showBuild, setShowBuild] = useState(false);
  const [build, setBuild] = useState<BuildSelection>({});
  const [hidePriceBanner, setHidePriceBanner] = useState(false);
  const feed = usePriceFeed();
  const drops = countDrops(feed);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Разбор ссылки ?build=…: восстанавливаем сохранённую сборку и открываем конструктор
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const buildParam = params.get('build');
    if (!buildParam) return;
    let cancelled = false;
    loadAll().then((all) => {
      if (cancelled) return;
      const byId = new Map(all.map((c) => [c.id, c]));
      const next: BuildSelection = {};
      for (const id of buildParam.split(',')) {
        const component = byId.get(id.trim());
        if (component) next[component.category] = component;
      }
      if (Object.keys(next).length > 0) {
        setBuild(next);
        setShowBuild(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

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

  const applyBuild = useCallback((next: BuildSelection) => setBuild(next), []);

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
    () => compareIds.map((id) => findComponent(id)).filter(Boolean) as PCComponent[],
    [compareIds],
  );

  // Close modal on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showBuild) setShowBuild(false);
        else if (showCompare) setShowCompare(false);
        else if (selected) setSelected(null);
        else if (showSearch) setShowSearch(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showBuild, showCompare, selected, showSearch]);

  // Глобальный поиск работает по всем категориям — при первом открытии поиска
  // подгружаются все чанки данных (дальше из кэша модуля)
  const [searchData, setSearchData] = useState<PCComponent[] | null>(null);
  useEffect(() => {
    if (showSearch && !searchData) {
      let cancelled = false;
      loadAll().then((all) => {
        if (!cancelled) setSearchData(all);
      });
      return () => {
        cancelled = true;
      };
    }
  }, [showSearch, searchData]);

  const globalResults = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q || !searchData) return [];
    return searchData.filter((c) => {
      const haystack = `${c.name} ${c.brand} ${c.tagline} ${c.useCases.join(' ')} ${c.specs
        .map((s) => `${s.label} ${s.value}`)
        .join(' ')}`.toLowerCase();
      return haystack.includes(q);
    }).slice(0, 12);
  }, [debouncedQuery, searchData]);

  const scrollToCategory = (id: ComponentCategory) => {
    setActiveCategory('all');
    setShowSearch(false);
    requestAnimationFrame(() => {
      document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
  };

  // Прокрутка панели категорий стрелками ←/→ в хедере
  const navRef = useRef<HTMLDivElement>(null);
  const [navScroll, setNavScroll] = useState({ left: false, right: false });

  const updateNavScroll = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const left = el.scrollLeft > 1;
    const right = el.scrollLeft < max - 1;
    setNavScroll((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  useEffect(() => {
    const el = navRef.current;
    updateNavScroll();
    if (!el) return;
    el.addEventListener('scroll', updateNavScroll, { passive: true });
    window.addEventListener('resize', updateNavScroll);
    return () => {
      el.removeEventListener('scroll', updateNavScroll);
      window.removeEventListener('resize', updateNavScroll);
    };
  }, [updateNavScroll]);

  const scrollNav = useCallback((dir: number) => {
    const el = navRef.current;
    if (!el) return;
    const amount = Math.max(240, el.clientWidth * 0.75);
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  }, []);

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

          <div className="ml-4 hidden min-w-0 flex-1 items-center gap-1.5 lg:flex">
            <button
              onClick={() => scrollNav(-1)}
              disabled={!navScroll.left}
              aria-label="Прокрутить категории влево"
              title="Прокрутить влево"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-ink-700 bg-ink-850 text-ink-300 transition-colors hover:border-ink-600 hover:text-ink-100 disabled:opacity-30 disabled:hover:border-ink-700 disabled:hover:text-ink-300"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <nav
              ref={navRef}
              className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => scrollToCategory(cat.id)}
                  className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-ink-300 transition-colors hover:bg-ink-800 hover:text-ink-100"
                >
                  {cat.label}
                </button>
              ))}
            </nav>
            <button
              onClick={() => scrollNav(1)}
              disabled={!navScroll.right}
              aria-label="Прокрутить категории вправо"
              title="Прокрутить вправо"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-ink-700 bg-ink-850 text-ink-300 transition-colors hover:border-ink-600 hover:text-ink-100 disabled:opacity-30 disabled:hover:border-ink-700 disabled:hover:text-ink-300"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setShowSearch(true)}
              className="group flex items-center gap-2 rounded-xl border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-ink-300 transition-colors hover:border-ink-600 hover:text-ink-100"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Поиск компонентов…</span>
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
              onClick={toggleTheme}
              className="grid h-9 w-9 place-items-center rounded-xl border border-ink-700 bg-ink-850 text-ink-300 transition-colors hover:border-accent/40 hover:text-accent-glow"
              aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
              title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={() => compareIds.length > 0 && setShowCompare(true)}
              disabled={compareIds.length === 0}
              className="relative grid h-9 w-9 place-items-center rounded-xl border border-ink-700 bg-ink-850 text-ink-300 transition-colors hover:border-ink-600 hover:text-ink-100 disabled:opacity-40"
              aria-label="Сравнение"
            >
              <Plus className="h-4 w-4" />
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

        {/* Уведомление о снижении цен (из фида prices.json) */}
        {feed && drops > 0 && !hidePriceBanner && (
          <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
            <div className="flex items-center gap-2.5 text-sm text-emerald-200">
              <TrendingDown className="h-4 w-4 shrink-0" />
              <span>
                Снижение цен: <b className="font-mono">{drops}</b> {pluralRu(drops)} в каталоге — ищите бейдж «↓» на карточках.
              </span>
            </div>
            <button
              onClick={() => setHidePriceBanner(true)}
              aria-label="Скрыть уведомление о снижении цен"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-emerald-300/80 transition-colors hover:bg-emerald-500/15 hover:text-emerald-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Category quick-nav */}
        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((cat) => {
            const Icon = getIcon(cat.icon);
            const count = cat.count;
            return (
              <button
                key={cat.id}
                onClick={() => scrollToCategory(cat.id)}
                className="group surface relative overflow-hidden p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-ink-600 hover:shadow-card"
              >
                <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${cat.accent} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />
                <div className="relative">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-ink-600 bg-ink-800 text-accent-glow">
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
          {CATEGORIES.map((cat) => (
            <LazySection key={cat.id} id={`section-${cat.id}`}>
              <CategorySection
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
            </LazySection>
          ))}
        </div>

        {/* Footer */}
        <footer className="mt-24 border-t border-ink-800 pt-10 text-center">
          <div className="flex items-center justify-center gap-2 text-sm text-ink-400">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <p className="mx-auto mt-3 max-w-md text-xs text-ink-400">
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

      <Suspense fallback={null}>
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
            onApplyBuild={applyBuild}
          />
        )}
      </Suspense>

      {/* Global search overlay */}
      {showSearch && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-ink-950/80 px-4 pt-20 backdrop-blur-md"
          onClick={() => setShowSearch(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Поиск по каталогу"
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
                aria-label="Закрыть"
                className="grid h-7 w-7 place-items-center rounded-lg text-ink-400 hover:bg-ink-800 hover:text-ink-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {debouncedQuery.trim() === '' ? (
                <div className="px-4 py-10 text-center text-sm text-ink-400">
                  Начните вводить — поиск по всем {TOTAL_COMPONENTS} компонентам.
                </div>
              ) : !searchData ? (
                <div className="px-4 py-10 text-center text-sm text-ink-400">
                  Загружаем каталог…
                </div>
              ) : globalResults.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-ink-400">
                  Ничего не найдено по запросу «{debouncedQuery}».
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
                          <span className="grid h-9 w-9 place-items-center rounded-lg border border-ink-600 bg-ink-800 text-accent-glow">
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

// Секция монтируется, когда приближается к вьюпорту: её данные подгружаются
// отдельным чанком, до этого показываем плейсхолдер. Якорь-переход работает
// даже до монтирования — id стоит на обёртке.
function LazySection({ id, children }: { id: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '400px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div id={id} ref={ref} className="scroll-mt-20">
      {visible ? children : <SectionSkeleton />}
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
