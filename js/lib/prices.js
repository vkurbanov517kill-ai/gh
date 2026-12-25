// Внешний фид цен (контракт prices.json в корне сайта) без фреймворка:
// синглтон-модуль с подписчиками; UI перерисовывает бейджи по subscribe().

let feed = null;
let state = 'idle';
let loading = null;
const listeners = new Set();

function emit() {
  for (const fn of listeners) fn();
}

/** Загружает фид цен (идемпотентно: повторные вызовы переиспользуют промис). */
export function loadPriceFeed() {
  if (loading) return loading;
  state = 'loading';
  loading = fetch(new URL('../../prices.json', import.meta.url), { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      feed = data && data.items ? data : null;
      state = 'ready';
      emit();
      return feed;
    })
    .catch(() => {
      state = 'error';
      loading = null; // allow a retry on the next loadPriceFeed() call
      emit();
      return null;
    });
  return loading;
}

export function getFeed() {
  return feed;
}

export function getFeedState() {
  return state;
}

/** Дата последнего обновления фида (updatedAt) для интерфейса, '' — если нет. */
export function formatFeedDate(feed) {
  if (!feed || !feed.updatedAt) return '';
  const d = new Date(feed.updatedAt);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function subscribePriceFeed(fn) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/**
 * Возвращает снижение цены для компонента или null, если скидки нет / фида нет.
 * Базой служит wasLow из фида, иначе — цена каталога (всегда согласовано).
 */
export function priceDrop(component, feed) {
  if (!feed) return null;
  const entry = feed.items[component.id];
  if (!entry || typeof entry.low !== 'number') return null;
  const baseLow = entry.wasLow ?? component.priceLow;
  const baseHigh = entry.wasHigh ?? component.priceHigh;
  if (entry.low >= baseLow) return null;
  const pct = Math.round(((baseLow - entry.low) / baseLow) * 100);
  return {
    currentLow: entry.low,
    currentHigh: entry.high ?? baseHigh,
    baseLow,
    baseHigh,
    pct,
  };
}

/** Количество позиций со снижением по фиду (самодостаточно, без каталога). */
export function countDrops(feed) {
  if (!feed) return 0;
  return Object.values(feed.items).filter(
    (e) => typeof e.low === 'number' && typeof e.wasLow === 'number' && e.low < e.wasLow,
  ).length;
}
