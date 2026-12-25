// WikiPC — чистый JS без фреймворков: состояние + рендер строками,
// события через делегирование; модалки рендерятся в #overlay с собственными хендлерами.
import { CATEGORIES, TOTAL_COMPONENTS, loadCategory, loadAll, findComponent } from './data/components.js';
import {
  getIcon, tierLabel, tierClass, caseLabel, useCaseClass, coresLabel, componentsLabel,
  versionLabel, versionClass, formatPriceRange, storeSearchUrls, copyText, esc,
} from './lib/ui.js';
import { loadPriceFeed, getFeed, subscribePriceFeed, priceDrop, countDrops, formatFeedDate } from './lib/prices.js';
import { checkCompatibility, findReplacements, getSummary } from './lib/compatibility.js';
import { BUILD_PRESETS } from './data/presets.js';
import { icon } from './icons.js';

const state = {
  query: '',
  dq: '',
  filters: new Map(), // `${cat}:${key}` -> Set<string>
  selected: null,
  compareIds: [],
  showCompare: false,
  showSearch: false,
  showBuild: false,
  build: {}, // category -> component
  hideBanner: false,
  theme: localStorage.getItem('theme') === 'light' ? 'light' : 'dark',
  pickingFor: null,
  pickQuery: '',
  shareState: 'idle',
  loaded: new Map(), // category -> components[]
  visible: new Set(),
};

const $ = (sel) => document.querySelector(sel);

function pluralRu(n) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'позиция';
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return 'позиции';
  return 'позиций';
}

/* ─── Тема ─────────────────────────────────────────────────────────────── */
function applyTheme() {
  document.documentElement.classList.toggle('light', state.theme === 'light');
  localStorage.setItem('theme', state.theme);
  const btn = $('#theme-btn');
  if (btn) {
    btn.innerHTML = icon(state.theme === 'dark' ? 'Sun' : 'Moon', 'i-16');
    btn.title = state.theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
    btn.setAttribute('aria-label', btn.title);
  }
}

/* ─── Хедер ────────────────────────────────────────────────────────────── */
function renderHeaderBadges() {
  const bb = $('#build-badge');
  const filled = Object.values(state.build).filter(Boolean).length;
  bb.hidden = filled === 0;
  bb.textContent = filled;
  const cb = $('#compare-badge');
  cb.hidden = state.compareIds.length === 0;
  cb.textContent = state.compareIds.length;
  const cmpBtn = $('#compare-btn');
  cmpBtn.disabled = state.compareIds.length === 0;
}

function navHtml() {
  return CATEGORIES.map(
    (c) => `<button class="nav-cat" data-act="nav-jump" data-cat="${c.id}">${esc(c.label)}</button>`,
  ).join('');
}

function updateNavArrows() {
  const el = $('#cat-nav');
  const max = el.scrollWidth - el.clientWidth;
  $('#nav-left').disabled = el.scrollLeft <= 1;
  $('#nav-right').disabled = el.scrollLeft >= max - 1;
}

function scrollNav(dir) {
  const el = $('#cat-nav');
  el.scrollBy({ left: dir * Math.max(240, el.clientWidth * 0.75), behavior: 'smooth' });
}

function scrollToCategory(id) {
  state.showSearch = false;
  renderOverlay();
  requestAnimationFrame(() => {
    document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
}

/* ─── Баннер снижений цен ──────────────────────────────────────────────── */
function renderBanner() {
  const host = $('#banner-host');
  const feed = getFeed();
  const drops = countDrops(feed);
  const updated = formatFeedDate(feed);
  const footerDate = $('#prices-updated');
  if (footerDate) footerDate.textContent = updated ? `Цены обновлены: ${updated}` : '';
  if (!feed || state.hideBanner || (drops === 0 && !updated)) {
    host.innerHTML = '';
    return;
  }
  const text = drops > 0
    ? `Снижение цен: <b class="mono">${drops}</b> ${pluralRu(drops)} в каталоге — ищите бейдж «↓» на карточках.${updated ? ` Цены обновлены: <b class="mono">${updated}</b>.` : ''}`
    : `Цены обновлены: <b class="mono">${updated}</b>.`;
  host.innerHTML = `
    <div class="banner">
      <div class="banner-text">${icon('TrendingDown', 'i-16 shrink0')}
        <span>${text}</span>
      </div>
      <button class="icon-btn banner-close" data-act="hide-banner" aria-label="Скрыть уведомление о снижении цен">${icon('X', 'i-16')}</button>
    </div>`;
}

/* ─── Быстрые категории ────────────────────────────────────────────────── */
function quickNavHtml() {
  return CATEGORIES.map((cat) => {
    const Icon = getIcon(cat.icon);
    return `
      <button class="quick surface" data-act="nav-jump" data-cat="${cat.id}">
        <div class="quick-grad ${cat.accent}"></div>
        <div class="quick-body">
          <span class="icon-box">${Icon('i-20')}</span>
          <div class="quick-label">${esc(cat.label)}</div>
          <div class="quick-count">${cat.count} тов.</div>
        </div>
      </button>`;
  }).join('');
}

/* ─── Секции категорий ─────────────────────────────────────────────────── */
function skeletonHtml() {
  return `
    <div class="skeleton" aria-hidden="true">
      <div class="sk-head">
        <div class="sk-icon"></div>
        <div class="sk-lines"><div class="sk-line w44"></div><div class="sk-line w80"></div></div>
      </div>
      <div class="sk-chips">${'<div class="sk-chip"></div>'.repeat(5)}</div>
      <div class="grid-cards">${'<div class="sk-card"></div>'.repeat(8)}</div>
    </div>`;
}

function emptyStateHtml(cat) {
  return `
    <div class="empty">
      <span class="icon-box lg">${icon('SearchX', 'i-24')}</span>
      <h3>Ничего не найдено по этим фильтрам</h3>
      <p>Попробуйте убрать один-два фильтра, чтобы расширить выборку.</p>
      <button class="btn-ghost" data-act="clear-filters" data-cat="${cat.id}">${icon('RotateCcw', 'i-16')} Сбросить фильтры</button>
    </div>`;
}

function cardHtml(c, cat) {
  const Icon = getIcon(cat.icon);
  const feed = getFeed();
  const drop = priceDrop(c, feed);
  const stores = storeSearchUrls(c.name);
  const inCompare = state.compareIds.includes(c.id);
  const compareDisabled = state.compareIds.length >= 3 && !inCompare;
  const inBuild = state.build[cat.id]?.id === c.id;
  return `
    <div class="card surface ${inCompare ? 'ring' : ''}">
      <div class="card-top">
        <span class="icon-box">${Icon('i-20')}</span>
        <div class="card-badges">
          ${c.popular ? `<span class="badge b-amber pop" title="Народный выбор — популярная позиция для массовых сборок">${icon('Star', 'i-12')} Народный выбор</span>` : ''}
          ${drop ? `<span class="badge b-emerald" title="Цена снизилась на ${drop.pct}%">↓ −${drop.pct}%</span>` : ''}
          ${c.facets.version ? `<span class="badge ${versionClass(c.facets.version)}">${esc(versionLabel(c.facets.version))}</span>` : ''}
          <span class="badge ${tierClass(c.priceTier)}">${esc(tierLabel(c.priceTier))}</span>
        </div>
      </div>
      <button class="card-title" data-act="select" data-id="${c.id}">
        <div class="card-brand">${esc(c.brand)}</div>
        <div class="card-name">${esc(c.name)}</div>
      </button>
      <div class="meta-chips">
        <span class="meta">${icon('Calendar', 'i-12 dim')} ${c.releaseYear}</span>
        ${c.architecture ? `<span class="meta">${icon('Cpu', 'i-12 dim')} <span class="trunc">${esc(c.architecture)}</span></span>` : ''}
        ${c.operatingTemp ? `<span class="meta">${icon('Thermometer', 'i-12 dim')} <span class="trunc">${esc(c.operatingTemp)}</span></span>` : ''}
        <a class="meta link" href="${stores.dns}" target="_blank" rel="noopener noreferrer" title="Искать в DNS">DNS ${icon('ExternalLink', 'i-10 dim')}</a>
        <a class="meta link" href="${stores.market}" target="_blank" rel="noopener noreferrer" title="Искать в Яндекс.Маркете">Маркет ${icon('ExternalLink', 'i-10 dim')}</a>
      </div>
      <p class="card-tagline">${esc(c.tagline)}</p>
      <ul class="card-specs">
        ${c.specs.slice(0, 3).map((s) => `<li><span class="spec-label">${esc(s.label)}</span><span class="spec-value trunc">${esc(s.value)}</span></li>`).join('')}
      </ul>
      <div class="use-chips">
        ${c.useCases.slice(0, 3).map((u) => `<span class="chip use static">${esc(caseLabel(u))}</span>`).join('')}
      </div>
      <div class="card-actions">
        <button class="mini-btn ${inBuild ? 'on' : ''}" data-act="add-build" data-id="${c.id}" title="${inBuild ? 'В сборке — нажмите, чтобы убрать' : 'Добавить в сборку'}">
          ${icon(inBuild ? 'Check' : 'Hammer', 'i-14 shrink0')} В сборку
        </button>
        <button class="mini-btn ${inCompare ? 'on' : ''}" data-act="compare" data-id="${c.id}" ${compareDisabled ? 'disabled' : ''} title="${inCompare ? 'Убрать из сравнения' : compareDisabled ? 'Сравнение заполнено' : 'Добавить в сравнение'}">
          ${icon(inCompare ? 'Check' : 'Plus', 'i-14 shrink0')} В сравнение
        </button>
        <button class="mini-btn" data-act="select" data-id="${c.id}">Подробно</button>
      </div>
    </div>`;
}

function sectionHtml(cat) {
  const Icon = getIcon(cat.icon);
  const items = state.loaded.get(cat.id) ?? [];
  const filtered = items.filter((c) =>
    cat.filters.every((f) => {
      const sel = state.filters.get(`${cat.id}:${f.key}`);
      if (!sel || sel.size === 0) return true;
      return sel.has(c.facets[f.key] ?? '');
    }),
  );
  const sorted = [...filtered].sort((a, b) => a.priceLow - b.priceLow);
  const feed = getFeed();
  const discountCount = items.filter((c) => priceDrop(c, feed) !== null).length;
  const activeCount = [...state.filters.keys()].filter((k) => k.startsWith(`${cat.id}:`) && state.filters.get(k).size > 0).length;

  const chips = cat.filters
    .map((f) => {
      const key = `${cat.id}:${f.key}`;
      const active = state.filters.get(key) ?? new Set();
      return `
        <div class="chip-row">
          <span class="chip-label">${esc(f.label)}:</span>
          ${f.options
            .map((opt) => {
              const isActive = active.has(opt);
              const label = f.key === 'priceTier' ? tierLabel(opt) : f.key === 'version' ? versionLabel(opt) : f.key === 'cores' ? coresLabel(opt) : opt;
              return `<button class="chip ${isActive ? 'chip-active' : ''}" data-act="filter" data-cat="${cat.id}" data-key="${f.key}" data-val="${esc(opt)}" aria-pressed="${isActive}">${esc(label)}</button>`;
            })
            .join('')}
        </div>`;
    })
    .join('');

  return `
    <div class="sec-head">
      <div class="sec-head-left">
        <span class="icon-box">${Icon('i-20')}</span>
        <div>
          <h2>${esc(cat.label)}</h2>
          <p class="sec-blurb">${esc(cat.blurb)}</p>
        </div>
      </div>
      <div class="sec-head-right">
        ${discountCount > 0 ? `<span class="badge b-emerald">↓ ${discountCount} со скидкой</span>` : ''}
        <span class="sec-count">показано <span class="mono">${sorted.length}</span> из ${items.length}</span>
      </div>
    </div>
    <div class="filters">
      ${chips}
      ${activeCount > 0 ? `<button class="clear-filters" data-act="clear-filters" data-cat="${cat.id}">${icon('RotateCcw', 'i-12')} Очистить фильтры ${icon('X', 'i-12')}</button>` : ''}
    </div>
    ${sorted.length === 0 ? emptyStateHtml(cat) : `<div class="grid-cards">${sorted.map((c) => cardHtml(c, cat)).join('')}</div>`}`;
}

function renderSection(cat) {
  const host = document.getElementById(`section-${cat.id}`);
  if (!host) return;
  if (!state.visible.has(cat.id) || !state.loaded.has(cat.id)) {
    // Незагруженные секции — только один раз, скелетон не переписываем.
    if (host.dataset.skeleton === '1') return;
    host.innerHTML = skeletonHtml();
    host.dataset.skeleton = '1';
    return;
  }
  delete host.dataset.skeleton;
  host.innerHTML = sectionHtml(cat);
}

/* Перерисовать только уже загруженные секции (не трогает скелетоны). */
function renderLoadedSections() {
  for (const cat of CATEGORIES) {
    if (state.visible.has(cat.id) && state.loaded.has(cat.id)) renderSection(cat);
  }
}

/* Ленивая подгрузка секций: данные и рендер — когда секция приблизилась к вьюпорту. */
function setupLazySections() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const cat = e.target.dataset.cat;
        state.visible.add(cat);
        io.unobserve(e.target);
        const meta = CATEGORIES.find((c) => c.id === cat);
        loadCategory(cat).then((list) => {
          state.loaded.set(cat, list);
          if (meta) renderSection(meta);
        });
      }
    },
    { rootMargin: '400px 0px' },
  );
  document.querySelectorAll('.cat-wrap').forEach((el) => io.observe(el));
}

/* ─── Панель сравнения ─────────────────────────────────────────────────── */
function renderTray() {
  const host = $('#tray-host');
  const items = state.compareIds.map((id) => findComponent(id)).filter(Boolean);
  if (items.length === 0) {
    host.innerHTML = '';
    return;
  }
  host.innerHTML = `
    <div class="tray">
      <div class="tray-inner">
        <div class="tray-title">${icon('GitCompareArrows', 'i-16 accent')} Сравнение</div>
        <div class="tray-items">
          ${items
            .map((c) => {
              const cat = CATEGORIES.find((x) => x.id === c.category);
              const Icon = getIcon(cat.icon);
              return `
                <div class="tray-chip">
                  ${Icon('i-16 accent')}
                  <span class="trunc">${esc(c.name)}</span>
                  <button class="icon-btn xs" data-act="compare" data-id="${c.id}" aria-label="Убрать ${esc(c.name)} из сравнения">${icon('X', 'i-12')}</button>
                </div>`;
            })
            .join('')}
          ${'<div class="tray-slot">+ Добавить ещё</div>'.repeat(3 - items.length)}
        </div>
        <div class="tray-actions">
          <button class="btn-ghost sm" data-act="compare-clear">${icon('Trash2', 'i-16')} Очистить</button>
          <button class="btn-primary" data-act="compare-open" ${items.length < 2 ? 'disabled' : ''}>${icon('GitCompareArrows', 'i-16')} Сравнить ${items.length}</button>
        </div>
      </div>
    </div>`;
}

/* ─── Оверлеи (модалки + поиск) ────────────────────────────────────────── */
function overlayShell(inner, cls) {
  return `<div class="overlay"><div class="dialog ${cls}" role="dialog" aria-modal="true">${inner}</div></div>`;
}

function componentModalHtml(c) {
  const cat = CATEGORIES.find((x) => x.id === c.category);
  const Icon = getIcon(cat.icon);
  const feed = getFeed();
  const drop = priceDrop(c, feed);
  const stores = storeSearchUrls(c.name);
  const inBuild = state.build[cat.id]?.id === c.id;
  return overlayShell(
    `
    <div class="modal-head ${cat.accent}">
      <div class="modal-head-shade"></div>
      <div class="modal-head-body">
        <div class="modal-head-left">
          <span class="icon-box xl">${Icon('i-28', 1.8)}</span>
          <div>
            <div class="overline">${esc(c.brand)} · ${esc(cat.singular)}</div>
            <h2>${esc(c.name)}</h2>
            <p class="modal-tagline">${esc(c.tagline)}</p>
          </div>
        </div>
        <button class="icon-btn md" data-act="close-modal" aria-label="Закрыть">${icon('X', 'i-16')}</button>
      </div>
      <div class="modal-head-badges">
        ${c.popular ? `<span class="badge b-amber pop">${icon('Star', 'i-12')} Народный выбор</span>` : ''}
        ${c.facets.version ? `<span class="badge ${versionClass(c.facets.version)}">${esc(versionLabel(c.facets.version))}</span>` : ''}
        <span class="badge ${tierClass(c.priceTier)}">${esc(tierLabel(c.priceTier))}</span>
        <span class="badge b-neutral wide">${icon('Cpu', 'i-12')} Релиз ${c.releaseYear}</span>
        ${c.architecture ? `<span class="badge b-neutral wide">${icon('Cpu', 'i-12')} ${esc(c.architecture)}</span>` : ''}
        ${c.operatingTemp ? `<span class="badge b-neutral wide">${icon('Thermometer', 'i-12')} ${esc(c.operatingTemp)}</span>` : ''}
        ${c.useCases.map((u) => `<span class="badge ${useCaseClass(u)}">${esc(caseLabel(u))}</span>`).join('')}
      </div>
    </div>
    <div class="modal-body">
      <div class="price-box">
        <div class="price-left">
          <div class="overline">Цена</div>
          <div class="price-row">
            ${drop
              ? `<span class="price drop">${formatPriceRange(drop.currentLow, drop.currentHigh)}</span>
                 <span class="price old">${formatPriceRange(drop.baseLow, drop.baseHigh)}</span>
                 <span class="badge b-emerald">↓ −${drop.pct}%</span>`
              : `<span class="price">${formatPriceRange(c.priceLow, c.priceHigh)}</span>`}
          </div>
        </div>
        <div class="price-right">
          <span class="overline">Где купить:</span>
          <a class="store-link" href="${stores.dns}" target="_blank" rel="noopener noreferrer">DNS ${icon('ExternalLink', 'i-12')}</a>
          <a class="store-link" href="${stores.market}" target="_blank" rel="noopener noreferrer">Маркет ${icon('ExternalLink', 'i-12')}</a>
        </div>
      </div>
      <h3 class="overline">Характеристики</h3>
      <dl class="spec-list">
        ${c.specs.map((s) => `<div class="spec-row"><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`).join('')}
      </dl>
    </div>
    <div class="modal-foot">
      <span class="foot-note">${inBuild ? 'Добавлен в сборку' : 'Добавить в сборку для проверки совместимости'}</span>
      <button class="${inBuild ? 'btn-outline' : 'btn-primary'}" data-act="add-build" data-id="${c.id}">
        ${icon(inBuild ? 'Check' : 'Wrench', 'i-16')} ${inBuild ? 'В сборке' : 'В сборку'}
      </button>
    </div>`,
    'wide',
  );
}

function compareModalHtml(items) {
  const allKeys = [...new Set(items.flatMap((i) => i.specs.map((s) => s.label)))];
  const rows = allKeys.map((label) => ({
    label,
    values: items.map((i) => i.specs.find((s) => s.label === label)?.value ?? null),
  }));
  const minus = `<span class="dim">${icon('Minus', 'i-14')}</span>`;
  return overlayShell(
    `
    <div class="modal-top">
      <h2>Сравнение ${items.length} ${componentsLabel(items.length)}</h2>
      <button class="icon-btn md" data-act="close-modal" aria-label="Закрыть">${icon('X', 'i-16')}</button>
    </div>
    <div class="compare-scroll">
      <table class="cmp-table">
        <thead>
          <tr>
            <th class="cmp-param">Параметр</th>
            ${items
              .map((c) => {
                const cat = CATEGORIES.find((x) => x.id === c.category);
                const Icon = getIcon(cat.icon);
                return `
                  <th>
                    <div class="cmp-head">
                      <span class="icon-box sm">${Icon('i-16')}</span>
                      <div>
                        <div class="overline xs">${esc(c.brand)} · ${esc(cat.singular)}</div>
                        <div class="cmp-name">${esc(c.name)}</div>
                      </div>
                    </div>
                    <div class="cmp-head-badges">
                      ${c.facets.version ? `<span class="badge sm ${versionClass(c.facets.version)}">${esc(versionLabel(c.facets.version))}</span>` : ''}
                      <span class="badge sm ${tierClass(c.priceTier)}">${esc(tierLabel(c.priceTier))}</span>
                    </div>
                  </th>`;
              })
              .join('')}
          </tr>
        </thead>
        <tbody>
          <tr><td class="cmp-key">Год выпуска</td>${items.map((c) => `<td>${c.releaseYear}</td>`).join('')}</tr>
          <tr class="alt"><td class="cmp-key">Архитектура</td>${items.map((c) => `<td>${c.architecture ?? minus}</td>`).join('')}</tr>
          <tr><td class="cmp-key">Раб. температура</td>${items.map((c) => `<td>${c.operatingTemp ?? minus}</td>`).join('')}</tr>
          ${rows
            .map(
              (row, i) => `
              <tr class="${i % 2 === 0 ? 'alt' : ''}"><td class="cmp-key">${esc(row.label)}</td>${row.values
                .map((v) => `<td>${v ?? minus}</td>`)
                .join('')}</tr>`,
            )
            .join('')}
          <tr class="alt"><td class="cmp-key">Назначение</td>${items
            .map((c) => `<td><div class="use-chips">${c.useCases.map((u) => `<span class="chip use static sm">${esc(caseLabel(u))}</span>`).join('')}</div></td>`)
            .join('')}</tr>
        </tbody>
      </table>
    </div>
    <div class="modal-top foot">
      <span class="foot-note">${icon('Check', 'i-14 accent')} Подсказка: добавляйте до 3 компонентов для сравнения.</span>
      <button class="link-btn" data-act="close-modal">Закрыть</button>
    </div>`,
    'xwide',
  );
}

const STATUS_META = {
  ok: { icon: 'Check', color: 'st-ok', label: 'Совместимо' },
  warn: { icon: 'AlertTriangle', color: 'st-warn', label: 'Внимание' },
  error: { icon: 'AlertCircle', color: 'st-error', label: 'Несовместимо' },
};

function buildModalHtml(all) {
  const build = state.build;
  const checks = checkCompatibility(build);
  const summary = getSummary(build);
  const errorCount = checks.filter((c) => c.status === 'error').length;
  const warnCount = checks.filter((c) => c.status === 'warn').length;
  const okCount = checks.filter((c) => c.status === 'ok').length;
  const overall = errorCount > 0 ? 'error' : warnCount > 0 ? 'warn' : 'ok';
  const meta = STATUS_META[overall];
  const byId = new Map((all ?? []).map((c) => [c.id, c]));

  const presetPrice = (p) => {
    let low = 0, high = 0;
    for (const id of Object.values(p.parts)) {
      const c = byId.get(id);
      if (c) { low += c.priceLow; high += c.priceHigh; }
    }
    return { low, high };
  };

  const shareLabel =
    state.shareState === 'copied' ? 'Скопировано' : state.shareState === 'error' ? 'Ошибка' : 'Поделиться';
  const shareIcon = state.shareState === 'copied' ? icon('Check', 'i-14 okc') : icon('Share2', 'i-14');

  const slots = CATEGORIES.map((cat) => {
    const sel = build[cat.id];
    const Icon = getIcon(cat.icon);
    return `
      <div class="slot">
        <div class="slot-head">
          <span class="icon-box sm">${Icon('i-16')}</span>
          <span class="overline xs">${esc(cat.singular)}</span>
        </div>
        ${sel
          ? `
          <div class="slot-sel">
            <div class="slot-name">${esc(sel.name)}</div>
            <div class="slot-brand">${esc(sel.brand)}</div>
            <div class="slot-meta">
              ${sel.facets.version ? `<span>${esc(versionLabel(sel.facets.version))}</span>` : ''}
              <span>${esc(tierLabel(sel.priceTier))}</span>
            </div>
            <div class="slot-actions">
              <button class="btn-outline sm" data-act="pick" data-cat="${cat.id}">Заменить</button>
              <button class="icon-btn sm danger" data-act="clear-part" data-cat="${cat.id}" aria-label="Убрать">${icon('X', 'i-14')}</button>
            </div>
          </div>`
          : `
          <button class="slot-add" data-act="pick" data-cat="${cat.id}">${icon('Plus', 'i-16')} Добавить</button>`}
      </div>`;
  }).join('');

  const checksHtml = checks
    .map((check) => {
      const m = STATUS_META[check.status];
      const repl = check.status === 'error' && all ? findReplacements(check, build, all) : [];
      return `
        <div class="check ${m.color}">
          ${icon(m.icon, 'i-16 shrink0 mt05')}
          <div class="check-body">
            <span class="check-label">${m.label}</span>
            <span class="check-msg">${esc(check.message)}</span>
            ${repl
              .map(
                (opt) => `
              <div class="repl-row">
                <span class="repl-label">${esc(opt.label)}:</span>
                ${opt.candidates
                  .map(
                    (cand) =>
                      `<button class="chip xs" data-act="replace" data-target="${opt.target}" data-id="${cand.id}" title="Заменить на ${esc(cand.brand)} ${esc(cand.name)} — ${formatPriceRange(cand.priceLow, cand.priceHigh)}">${esc(cand.name)} · ${formatPriceRange(cand.priceLow, cand.priceHigh)}</button>`,
                  )
                  .join('')}
              </div>`,
              )
              .join('')}
          </div>
        </div>`;
    })
    .join('');

  const picker = state.pickingFor
    ? (() => {
        const cat = CATEGORIES.find((c) => c.id === state.pickingFor);
        const q = state.pickQuery.trim().toLowerCase();
        const items = (all ?? []).filter((c) => c.category === state.pickingFor).filter((c) => (q ? `${c.name} ${c.brand} ${c.tagline}`.toLowerCase().includes(q) : true));
        return `
          <div class="picker-back" data-act="close-picker">
            <div class="picker">
              <div class="picker-head">
                <span class="picker-title">Выбрать: ${esc(cat.singular)}</span>
                <input class="picker-input" id="pick-input" value="${esc(state.pickQuery)}" placeholder="Поиск…" />
                <button class="icon-btn sm" data-act="close-picker" aria-label="Закрыть">${icon('X', 'i-16')}</button>
              </div>
              <div class="picker-list">
                ${!all
                  ? '<div class="pick-empty">Загрузка каталога…</div>'
                  : items.length === 0
                    ? '<div class="pick-empty">Ничего не найдено</div>'
                    : `<ul>${items
                        .map((c) => {
                          const ccat = CATEGORIES.find((x) => x.id === c.category);
                          const Icon = getIcon(ccat.icon);
                          const isSel = build[state.pickingFor]?.id === c.id;
                          return `
                            <li><button class="pick-row ${isSel ? 'sel' : ''}" data-act="pick-select" data-id="${c.id}">
                              <span class="icon-box sm">${Icon('i-16')}</span>
                              <div class="pick-text">
                                <div class="trunc sm">${esc(c.brand)} ${esc(c.name)}</div>
                                <div class="trunc xs dim">${formatPriceRange(c.priceLow, c.priceHigh)}</div>
                              </div>
                              ${isSel ? icon('Check', 'i-16 accent') : ''}
                            </button></li>`;
                        })
                        .join('')}</ul>`}
              </div>
            </div>
          </div>`;
      })()
    : '';

  return overlayShell(
    `
    <div class="modal-top">
      <div class="modal-top-left">
        <span class="icon-box accent-box">${icon('Wrench', 'i-20')}</span>
        <div>
          <h2>Проверка совместимости сборки</h2>
          <p class="xs dim">Выберите по одному компоненту каждой категории</p>
        </div>
      </div>
      <button class="icon-btn md" data-act="close-modal" aria-label="Закрыть">${icon('X', 'i-16')}</button>
    </div>
    <div class="build-scroll">
      <div class="summary-bar">
        <div class="badge st ${meta.color}">${icon(meta.icon, 'i-16')} ${errorCount > 0 ? `${errorCount} несовместим.` : warnCount > 0 ? `${warnCount} предупреждений` : 'Всё совместимо'}</div>
        <div class="summary-counts">
          <span class="cnt ok">${icon('Check', 'i-16')} ${okCount}</span>
          <span class="cnt warn">${icon('AlertTriangle', 'i-16')} ${warnCount}</span>
          <span class="cnt error">${icon('AlertCircle', 'i-16')} ${errorCount}</span>
        </div>
        <div class="summary-right">
          <span class="dim">Компонентов: <span class="mono strong">${summary.filled}</span>/${summary.total}</span>
          ${summary.filled > 0 ? `<span class="mono strong accent">${formatPriceRange(summary.priceLow, summary.priceHigh)}</span>` : ''}
          ${summary.filled > 0 ? `<button class="btn-outline xs" data-act="share-build" title="Скопировать ссылку на эту сборку">${shareIcon} ${shareLabel}</button>` : ''}
          ${summary.filled > 0 ? `<button class="btn-outline xs danger" data-act="clear-build">${icon('Trash2', 'i-14')} Очистить</button>` : ''}
        </div>
      </div>
      <div class="presets">
        <div class="presets-head">
          ${icon('Sparkles', 'i-16 accent')}
          <h3>Готовые сборки</h3>
          <span class="xs dim">— полный совместимый набор в один клик</span>
        </div>
        <div class="preset-grid">
          ${BUILD_PRESETS.map((p) => {
            const price = presetPrice(p);
            return `
              <button class="preset" data-act="load-preset" data-id="${p.id}">
                <div class="preset-grad ${p.accent}"></div>
                <div class="preset-body">
                  <div class="preset-top">
                    <span class="preset-name">${esc(p.name)}</span>
                    <span class="preset-tag mono">${esc(p.tag)}</span>
                  </div>
                  <p class="preset-desc">${esc(p.description)}</p>
                  <div class="preset-foot">
                    <span class="mono accent sm">${all ? formatPriceRange(price.low, price.high) : '…'}</span>
                    <span class="preset-load">Загрузить ${icon('ArrowRight', 'i-14')}</span>
                  </div>
                </div>
              </button>`;
          }).join('')}
        </div>
      </div>
      <div class="slot-grid">${slots}</div>
      ${checks.length > 0 ? `<div class="checks"><h3 class="checks-title">Результаты проверки</h3><div class="checks-list">${checksHtml}</div></div>` : ''}
      ${checks.length === 0 && summary.filled > 1 ? '<div class="note">Выбранные компоненты пока не имеют проверяемых связей. Добавьте больше деталей для полной проверки.</div>' : ''}
      ${summary.filled <= 1 ? '<div class="note">Выберите минимум 2 компонента, чтобы проверить совместимость.</div>' : ''}
    </div>
    ${picker}`,
    'xwide build',
  );
}

function searchOverlayHtml() {
  const q = state.dq.trim().toLowerCase();
  let body;
  if (q === '') {
    body = `<div class="pick-empty">Начните вводить — поиск по всем ${TOTAL_COMPONENTS} компонентам.</div>`;
  } else if (!state.allComponents) {
    body = '<div class="pick-empty">Загружаем каталог…</div>';
  } else {
    const results = state.allComponents
      .filter((c) => {
        const haystack = `${c.name} ${c.brand} ${c.tagline} ${c.useCases.join(' ')} ${c.specs.map((s) => `${s.label} ${s.value}`).join(' ')}`.toLowerCase();
        return haystack.includes(q);
      })
      .slice(0, 12);
    body = results.length === 0
      ? `<div class="pick-empty">Ничего не найдено по запросу «${esc(state.dq)}».</div>`
      : `<ul class="search-list">${results
          .map((c) => {
            const cat = CATEGORIES.find((x) => x.id === c.category);
            const Icon = getIcon(cat.icon);
            return `
              <li><button class="pick-row" data-act="search-select" data-id="${c.id}">
                <span class="icon-box sm">${Icon('i-16')}</span>
                <div class="pick-text">
                  <div class="trunc sm">${esc(c.brand)} ${esc(c.name)}</div>
                  <div class="trunc xs dim">${esc(cat.label)} · ${esc(tierLabel(c.priceTier))}${c.facets.version ? ` · ${c.facets.version === 'desktop' ? 'Десктоп' : 'Мобильная'}` : ''}</div>
                </div>
              </button></li>`;
          })
          .join('')}</ul>`;
  }
  return overlayShell(
    `
    <div class="search-head">
      ${icon('Search', 'i-20 dim')}
      <input id="search-input" class="search-input" value="${esc(state.query)}" placeholder="Поиск по названию, бренду или характеристике — например «AM5», «4090», «DDR5 6000»…" />
      <button class="icon-btn sm" data-act="close-modal" aria-label="Закрыть">${icon('X', 'i-16')}</button>
    </div>
    <div class="search-body">${body}</div>`,
    'wide search',
  );
}

function renderOverlay() {
  const host = $('#overlay-root');
  if (state.selected) {
    host.innerHTML = componentModalHtml(state.selected);
  } else if (state.showCompare) {
    const items = state.compareIds.map((id) => findComponent(id)).filter(Boolean);
    host.innerHTML = items.length ? compareModalHtml(items) : '';
  } else if (state.showBuild) {
    host.innerHTML = buildModalHtml(state.allComponents ?? null);
  } else if (state.showSearch) {
    host.innerHTML = searchOverlayHtml();
  } else {
    host.innerHTML = '';
  }
  // Хендлеры оверлея: клик по подложке закрывает, внутри — не закрывает.
  const overlay = host.querySelector('.overlay');
  if (!overlay) return;
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeTop();
  });
  // Клик по пустой области диалога не закрывает оверлей: делегирование на document
  // срабатывает только по [data-act], а подложка закрывается отдельным хендлером выше.
  const input = host.querySelector('#search-input');
  if (input) {
    input.focus();
    input.addEventListener('input', onSearchInput);
  }
  const pickInput = host.querySelector('#pick-input');
  if (pickInput) {
    pickInput.focus();
    pickInput.addEventListener('input', onPickInput);
  }
}

function closeTop() {
  if (state.showBuild) state.showBuild = false;
  else if (state.showCompare) state.showCompare = false;
  else if (state.selected) state.selected = null;
  else if (state.showSearch) state.showSearch = false;
  renderOverlay();
}

let searchTimer = null;
function onSearchInput(e) {
  state.query = e.target.value;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.dq = state.query;
    renderOverlay();
    const input = $('#search-input');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }, 200);
}

let pickTimer = null;
function onPickInput(e) {
  state.pickQuery = e.target.value;
  clearTimeout(pickTimer);
  pickTimer = setTimeout(() => {
    renderOverlay();
    const input = $('#pick-input');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }, 120);
}

/* ─── Действия ─────────────────────────────────────────────────────────── */
function toggleFilter(cat, key, val) {
  const k = `${cat}:${key}`;
  const cur = new Set(state.filters.get(k) ?? []);
  if (cur.has(val)) cur.delete(val);
  else cur.add(val);
  state.filters.set(k, cur);
  renderSection(CATEGORIES.find((c) => c.id === cat));
}

function clearFilters(cat) {
  for (const k of [...state.filters.keys()]) if (k.startsWith(`${cat}:`)) state.filters.delete(k);
  renderSection(CATEGORIES.find((c) => c.id === cat));
}

function toggleCompare(id) {
  if (state.compareIds.includes(id)) state.compareIds = state.compareIds.filter((x) => x !== id);
  else if (state.compareIds.length < 3) state.compareIds = [...state.compareIds, id];
  renderHeaderBadges();
  renderTray();
  const comp = findComponent(id);
  if (comp) renderSection(CATEGORIES.find((x) => x.id === comp.category));
  else renderLoadedSections();
}

function toggleBuildPart(c) {
  const next = { ...state.build };
  if (next[c.category]?.id === c.id) delete next[c.category];
  else next[c.category] = c;
  state.build = next;
  renderHeaderBadges();
  renderSection(CATEGORIES.find((x) => x.id === c.category));
  if (state.showBuild || state.selected) renderOverlay();
}

function setBuildPart(cat, component) {
  const next = { ...state.build };
  if (component) next[cat] = component;
  else delete next[cat];
  state.build = next;
  renderHeaderBadges();
  renderSection(CATEGORIES.find((x) => x.id === cat));
  if (state.showBuild) renderOverlay();
}

function shareBuild() {
  const ids = Object.values(state.build).filter(Boolean).map((c) => c.id);
  if (ids.length === 0) return;
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('build', ids.join(','));
  copyText(url.toString()).then((ok) => {
    state.shareState = ok ? 'copied' : 'error';
    renderOverlay();
    setTimeout(() => {
      state.shareState = 'idle';
      if (state.showBuild) renderOverlay();
    }, 2000);
  });
}

function applyPreset(preset) {
  if (!state.allComponents) return;
  const byId = new Map(state.allComponents.map((c) => [c.id, c]));
  const next = {};
  for (const [cat, id] of Object.entries(preset.parts)) {
    const c = byId.get(id);
    if (c) next[cat] = c;
  }
  state.build = next;
  renderHeaderBadges();
  for (const catId of Object.keys(preset.parts)) renderSection(CATEGORIES.find((x) => x.id === catId));
  renderOverlay();
}

/* Делегирование кликов по статичному UI (карточки, чипы, хедер, трей). */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-act]');
  if (!btn || btn.disabled) return;
  const act = btn.dataset.act;
  const id = btn.dataset.id;
  switch (act) {
    case 'theme':
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      break;
    case 'open-search':
      state.showSearch = true;
      if (!state.allComponents) loadAll().then((all) => { state.allComponents = all; if (state.showSearch) renderOverlay(); });
      renderOverlay();
      break;
    case 'open-build':
      state.showBuild = true;
      if (!state.allComponents) loadAll().then((all) => { state.allComponents = all; if (state.showBuild) renderOverlay(); });
      renderOverlay();
      break;
    case 'compare-open':
      state.showCompare = true;
      renderOverlay();
      break;
    case 'close-modal':
      closeTop();
      break;
    case 'hide-banner':
      state.hideBanner = true;
      renderBanner();
      break;
    case 'to-top':
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;
    case 'nav-jump':
      scrollToCategory(btn.dataset.cat);
      break;
    case 'nav-left':
      scrollNav(-1);
      break;
    case 'nav-right':
      scrollNav(1);
      break;
    case 'filter':
      toggleFilter(btn.dataset.cat, btn.dataset.key, btn.dataset.val);
      break;
    case 'clear-filters':
      clearFilters(btn.dataset.cat);
      break;
    case 'select': {
      const c = findComponent(id);
      if (c) {
        state.selected = c;
        state.showSearch = false;
        state.query = '';
        state.dq = '';
        renderOverlay();
      }
      break;
    }
    case 'compare':
      toggleCompare(id);
      break;
    case 'compare-clear':
      state.compareIds = [];
      renderHeaderBadges();
      renderTray();
      renderLoadedSections();
      break;
    case 'add-build': {
      const c = findComponent(id);
      if (c) toggleBuildPart(c);
      break;
    }
    case 'pick':
      state.pickingFor = btn.dataset.cat;
      state.pickQuery = '';
      renderOverlay();
      break;
    case 'close-picker':
      state.pickingFor = null;
      state.pickQuery = '';
      renderOverlay();
      break;
    case 'pick-select': {
      const c = findComponent(id);
      if (c) setBuildPart(state.pickingFor, c);
      state.pickingFor = null;
      state.pickQuery = '';
      renderOverlay();
      break;
    }
    case 'clear-part':
      setBuildPart(btn.dataset.cat, undefined);
      break;
    case 'clear-build':
      state.build = {};
      renderHeaderBadges();
      renderLoadedSections();
      renderOverlay();
      break;
    case 'load-preset': {
      const preset = BUILD_PRESETS.find((p) => p.id === id);
      if (preset) applyPreset(preset);
      break;
    }
    case 'share-build':
      shareBuild();
      break;
    case 'replace':
      setBuildPart(btn.dataset.target, findComponent(id));
      break;
    case 'search-select': {
      const c = findComponent(id);
      if (c) {
        state.selected = c;
        state.showSearch = false;
        state.query = '';
        state.dq = '';
        renderOverlay();
      }
      break;
    }
  }
});

/* ─── Инициализация ────────────────────────────────────────────────────── */
function initShell() {
  $('#app').innerHTML = `
    <div class="backdrop"></div>
    <header class="header">
      <div class="header-inner">
        <button class="logo" data-act="to-top" aria-label="WikiPC — наверх">
          <span class="logo-box">${icon('Cpu', 'i-20', 2.2)}</span>
          <span class="logo-text">Wiki<span class="accent">PC</span></span>
        </button>
        <div class="header-nav">
          <button class="icon-btn nav-arrow" id="nav-left" data-act="nav-left" aria-label="Прокрутить категории влево" title="Прокрутить влево">${icon('ChevronLeft', 'i-16')}</button>
          <nav class="cat-nav" id="cat-nav">${navHtml()}</nav>
          <button class="icon-btn nav-arrow" id="nav-right" data-act="nav-right" aria-label="Прокрутить категории вправо" title="Прокрутить вправо">${icon('ChevronRight', 'i-16')}</button>
        </div>
        <div class="header-actions">
          <button class="search-btn" data-act="open-search">${icon('Search', 'i-16')} <span class="search-label">Поиск компонентов…</span></button>
          <button class="icon-btn" id="build-btn" data-act="open-build" aria-label="Проверка совместимости" title="Проверка совместимости сборки">
            ${icon('Wrench', 'i-16')}<span class="dot-badge" id="build-badge" hidden></span>
          </button>
          <button class="icon-btn" id="theme-btn" data-act="theme" aria-label="Сменить тему"></button>
          <button class="icon-btn" id="compare-btn" data-act="compare-open" aria-label="Сравнение">
            ${icon('Plus', 'i-16')}<span class="dot-badge" id="compare-badge" hidden></span>
          </button>
        </div>
      </div>
    </header>
    <main class="main">
      <section class="hero">
        <div class="hero-inner">
          <div class="hero-pill">${icon('Sparkles', 'i-14 accent')} <span>Статичный справочник · ${TOTAL_COMPONENTS} компонентов · ${CATEGORIES.length} категорий</span></div>
          <h1>Подберите правильные детали<br /><span class="grad-text">для вашей сборки.</span></h1>
          <p class="hero-sub">Сайт для подбора комплектующих своего домашнего компьютера</p>
          <div class="hero-cta">
            <button class="btn-primary" data-act="nav-jump" data-cat="cpu">${icon('Layers', 'i-16')} Смотреть компоненты</button>
          </div>
        </div>
      </section>
      <div id="banner-host"></div>
      <div class="quick-grid">${quickNavHtml()}</div>
      <div class="sections">
        ${CATEGORIES.map((c) => `<div class="cat-wrap" id="section-${c.id}" data-cat="${c.id}"></div>`).join('')}
      </div>
      <footer class="footer">
        <div class="footer-icon">${icon('SlidersHorizontal', 'i-16')}</div>
        <p>Характеристики — примерные данные для справочного выбора. Цены — ориентировочные диапазоны и могут отличаться в зависимости от магазина и региона.</p>
        <p id="prices-updated" class="dim"></p>
      </footer>
    </main>
    <div id="tray-host"></div>
    <div id="overlay-root"></div>`;
  applyTheme();
  renderHeaderBadges();
  renderBanner();
  renderTray();
  for (const cat of CATEGORIES) renderSection(cat);
  setupLazySections();
  const nav = $('#cat-nav');
  nav.addEventListener('scroll', updateNavArrows, { passive: true });
  window.addEventListener('resize', updateNavArrows);
  updateNavArrows();
}

/* Горячие клавиши: Escape — закрыть верхний оверлей, «/» — открыть поиск. */
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeTop();
  if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
    e.preventDefault();
    if (!state.allComponents) loadAll().then((all) => { state.allComponents = all; });
    state.showSearch = true;
    renderOverlay();
  }
});

/* Фид цен: при обновлении — баннер и бейджи карточек. */
subscribePriceFeed(() => {
  renderBanner();
  renderLoadedSections();
  if (state.selected || state.showBuild || state.showCompare) renderOverlay();
});
loadPriceFeed();

/* ?build=… — восстановление сохранённой сборки и открытие конструктора. */
const buildParam = new URLSearchParams(window.location.search).get('build');
if (buildParam) {
  loadAll().then((all) => {
    const byId = new Map(all.map((c) => [c.id, c]));
    const next = {};
    for (const id of buildParam.split(',')) {
      const c = byId.get(id.trim());
      if (c) next[c.category] = c;
    }
    if (Object.keys(next).length > 0) {
      state.allComponents = all;
      state.build = next;
      state.showBuild = true;
      renderHeaderBadges();
      renderOverlay();
    }
  });
}

initShell();

if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
