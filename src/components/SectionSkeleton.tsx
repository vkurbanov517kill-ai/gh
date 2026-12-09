// Плейсхолдер секции, пока она не приблизилась к вьюпорту и данные не загружены
export default function SectionSkeleton() {
  return (
    <div className="animate-pulse space-y-5" aria-hidden>
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-xl border border-ink-600 bg-ink-850" />
        <div className="space-y-2">
          <div className="h-6 w-44 rounded-lg bg-ink-800" />
          <div className="h-4 w-80 max-w-full rounded bg-ink-850" />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-8 w-28 rounded-full border border-ink-700 bg-ink-850" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-80 rounded-2xl border border-ink-700 bg-ink-850/60" />
        ))}
      </div>
    </div>
  );
}