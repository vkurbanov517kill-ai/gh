import { ArrowDown, Sparkles, Layers } from 'lucide-react';
import { CATEGORIES, COMPONENTS } from '@/data/components';

export default function Hero({ onJump }: { onJump: (id: any) => void }) {
  return (
    <section className="relative overflow-hidden pt-10 sm:pt-16">
      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-ink-700 bg-ink-850/60 px-3 py-1 text-xs font-medium text-ink-300 backdrop-blur">
          <Sparkles className="h-3.5 w-3.5 text-accent-glow" />
          <span>Статичный справочник · {COMPONENTS.length} компонентов · {CATEGORIES.length} категорий</span>
        </div>

        <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight text-ink-50 sm:text-6xl">
          Подберите правильные детали
          <br />
          <span className="bg-gradient-to-r from-accent-glow via-accent to-accent-deep bg-clip-text text-transparent">
            для вашей сборки.
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-balance text-base leading-relaxed text-ink-300 sm:text-lg">
          Сфокусированный справочник для сборщиков ПК — реальные характеристики, фильтры по важному и
          сравнение до трёх компонентов бок о бок.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button onClick={() => onJump('cpu')} className="btn-primary">
            <Layers className="h-4 w-4" />
            Смотреть компоненты
          </button>
          <a href="#section-cpu" className="btn-ghost">
            <ArrowDown className="h-4 w-4" />
            К процессорам
          </a>
        </div>
      </div>
    </section>
  );
}
