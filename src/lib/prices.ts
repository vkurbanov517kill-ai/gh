import { useEffect, useState } from 'react';
import type { PCComponent } from '@/data/components';

/**
 * Внешний фид цен (контракт public/prices.json).
 *
 * items[componentId] = { low, high, wasLow, wasHigh } в тысячах рублей (К ₽):
 *  - low/high  — текущая цена;
 *  - wasLow/wasHigh — обычная цена (базовая для расчёта «снижения»).
 *
 * Фид загружается один раз (синглтон на модуль) и кэшируется service-воркером,
 * поэтому работает и офлайн. Реальный источник подключается заменой содержимого
 * prices.json без изменения UI.
 */

export interface PriceEntry {
  low: number;
  high?: number;
  wasLow?: number;
  wasHigh?: number;
}

export interface PriceFeed {
  updatedAt?: string;
  source?: string;
  currency?: string;
  items: Record<string, PriceEntry>;
}

export type FeedState = 'idle' | 'loading' | 'ready' | 'error';

let feed: PriceFeed | null = null;
let state: FeedState = 'idle';
let loading: Promise<PriceFeed | null> | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const fn of listeners) fn();
}

/** Загружает фид цен (идемпотентно: повторные вызовы переиспользуют промис). */
export function loadPriceFeed(): Promise<PriceFeed | null> {
  if (loading) return loading;
  state = 'loading';
  loading = fetch(`${import.meta.env.BASE_URL}prices.json`, { cache: 'no-store' })
    .then((r) => (r.ok ? (r.json() as Promise<PriceFeed>) : null))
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

export function getFeed(): PriceFeed | null {
  return feed;
}

export function getFeedState(): FeedState {
  return state;
}

export function subscribePriceFeed(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Хук: подписывается на фид и запускает загрузку при первом использовании. */
export function usePriceFeed(): PriceFeed | null {
  const [value, setValue] = useState<PriceFeed | null>(feed);
  useEffect(() => {
    setValue(feed);
    if (!feed && state !== 'loading') loadPriceFeed();
    return subscribePriceFeed(() => setValue(feed));
  }, []);
  return value;
}

export interface PriceDrop {
  /** Текущая цена (К ₽). */
  currentLow: number;
  currentHigh: number;
  /** Обычная цена (К ₽) — база для процента. */
  baseLow: number;
  baseHigh: number;
  /** Величина снижения в процентах (целое). */
  pct: number;
}

/**
 * Возвращает снижение цены для компонента или null, если скидки нет / фида нет.
 * Базой служит wasLow из фида, иначе — цена каталога (всегда согласовано).
 */
export function priceDrop(component: PCComponent, feed: PriceFeed | null): PriceDrop | null {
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
export function countDrops(feed: PriceFeed | null): number {
  if (!feed) return 0;
  return Object.values(feed.items).filter(
    (e) => typeof e.low === 'number' && typeof e.wasLow === 'number' && e.low < e.wasLow,
  ).length;
}
