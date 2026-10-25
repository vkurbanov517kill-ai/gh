import { SearchX, RotateCcw } from 'lucide-react';

export default function EmptyState({ onReset }: { onReset?: () => void }) {
  return (
    <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-700 bg-ink-850/40 py-14 text-center animate-fadeIn">
      <span className="grid h-14 w-14 place-items-center rounded-2xl border border-ink-700 bg-ink-850 text-ink-400">
        <SearchX className="h-6 w-6" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink-100">Ничего не найдено по этим фильтрам</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-400">
        Попробуйте убрать один-два фильтра, чтобы расширить выборку.
      </p>
      {onReset && (
        <button onClick={onReset} className="btn-ghost mt-4">
          <RotateCcw className="h-4 w-4" />
          Сбросить фильтры
        </button>
      )}
    </div>
  );
}
