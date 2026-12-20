export type PriceTier = 'budget' | 'mid' | 'high' | 'flagship';

export type ComponentCategory =
  | 'cpu'
  | 'gpu'
  | 'motherboard'
  | 'ram'
  | 'storage'
  | 'psu'
  | 'cooler'
  | 'case'
  | 'monitor'
  | 'paste';

export type UseCase = 'Gaming' | 'Workstation' | 'Budget' | 'Flagship' | 'Streaming' | 'Creator';

export interface SpecItem {
  label: string;
  value: string;
}

export interface PCComponent {
  id: string;
  category: ComponentCategory;
  name: string;
  brand: string;
  priceTier: PriceTier;
  priceLow: number;
  priceHigh: number;
  useCases: UseCase[];
  releaseYear: number;
  tagline: string;
  specs: SpecItem[];
  /** Архитектура / поколение (для CPU — микроархитектура, для GPU — семейство чипа, для RAM — DDR-поколение). Пустая строка — нет данных. */
  architecture?: string;
  /** Рабочий температурный диапазон в °C (макс. допустимая температура под нагрузкой). Пустая строка — не применимо. */
  operatingTemp?: string;
  /** Отметка «Народный выбор» — популярная позиция для массовых/бюджетных сборок. */
  popular?: boolean;
  /** Filterable key/value facets used for per-category filtering. */
  facets: Record<string, string>;
  icon: string; // lucide-react icon name
}

export interface CategoryMeta {
  id: ComponentCategory;
  label: string;
  singular: string;
  blurb: string;
  icon: string;
  accent: string;
  /** Количество компонентов категории. Синхронизировано с данными в src/data/parts/*. */
  count: number;
  filters: FilterDef[];
}

export interface FilterDef {
  key: string;
  label: string;
  options: string[];
}

export const PRICE_TIERS: { id: PriceTier; label: string; color: string }[] = [
  { id: 'budget', label: 'Бюджет', color: 'text-emerald-300' },
  { id: 'mid', label: 'Мид', color: 'text-sky-300' },
  { id: 'high', label: 'Пред-топ', color: 'text-violet-300' },
  { id: 'flagship', label: 'Топ', color: 'text-amber-300' },
];

// Mapping of use-case tags (kept English internally as IDs) to Russian display labels.
export const USE_CASE_LABELS: Record<UseCase, string> = {
  Gaming: 'Игры',
  Workstation: 'Рабочая станция',
  Budget: 'Бюджет',
  Flagship: 'Топ',
  Streaming: 'Стриминг',
  Creator: 'Контент',
};

export const TOTAL_COMPONENTS = 144;

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'cpu',
    label: 'Процессоры',
    singular: 'Процессор',
    blurb: 'Двигатель вашей сборки — ядра, частоты и набор инструкций задают потолок производительности',
    icon: 'Cpu',
    accent: 'from-cyan-500/20 to-blue-500/10',
    count: 31,
    filters: [
      { key: 'brand', label: 'Бренд', options: ['Intel', 'AMD'] },
      { key: 'socket', label: 'Сокет', options: ['LGA1700', 'AM5', 'AM4'] },
      { key: 'cores', label: 'Количество ядер', options: ['4', '6', '8', '10', '12', '14', '16', '24'] },
      { key: 'priceTier', label: 'Класс', options: ['budget', 'mid', 'high', 'flagship'] },
    ],
  },
  {
    id: 'gpu',
    label: 'Видеокарты',
    singular: 'Видеокарта',
    blurb: 'Пиксели и кадры — главный фактор игровой производительности и скорости рендера',
    icon: 'MonitorPlay',
    accent: 'from-emerald-500/20 to-cyan-500/10',
    count: 55,
    filters: [
      { key: 'series', label: 'Серия', options: ['RTX 50', 'RTX 40', 'RTX 30', 'RTX 20', 'GTX 16', 'GTX 10', 'RX 90', 'RX 70', 'Arc B', 'Arc A'] },
      { key: 'brand', label: 'Бренд', options: ['NVIDIA', 'AMD', 'Intel'] },
      { key: 'vram', label: 'Видеопамять', options: ['6 GB', '8 GB', '10 GB', '11 GB', '12 GB', '16 GB', '24 GB', '32 GB'] },
      { key: 'version', label: 'Версия', options: ['desktop', 'mobile'] },
      { key: 'priceTier', label: 'Класс', options: ['budget', 'mid', 'high', 'flagship'] },
    ],
  },
  {
    id: 'motherboard',
    label: 'Материнские платы',
    singular: 'Мат. плата',
    blurb: 'Каркас, соединяющий все компоненты. Чипсет и сокет определяют, что можно установить и разгонять',
    icon: 'CircuitBoard',
    accent: 'from-amber-500/20 to-rose-500/10',
    count: 9,
    filters: [
      { key: 'brand', label: 'Бренд', options: ['ASUS', 'MSI', 'Gigabyte', 'ASRock'] },
      { key: 'chipset', label: 'Чипсет', options: ['Z790', 'B760', 'X670E', 'B650', 'B550'] },
      { key: 'socket', label: 'Сокет', options: ['LGA1700', 'AM5', 'AM4'] },
      { key: 'priceTier', label: 'Класс', options: ['budget', 'mid', 'high', 'flagship'] },
    ],
  },
  {
    id: 'ram',
    label: 'Оперативная память',
    singular: 'Память',
    blurb: 'Рабочая память для ОС и приложений. Объём, скорость и задержки формируют запас под многозадачность',
    icon: 'MemoryStick',
    accent: 'from-violet-500/20 to-fuchsia-500/10',
    count: 6,
    filters: [
      { key: 'brand', label: 'Бренд', options: ['Corsair', 'G.Skill', 'Kingston', 'Crucial'] },
      { key: 'type', label: 'Тип', options: ['DDR5', 'DDR4'] },
      { key: 'priceTier', label: 'Класс', options: ['budget', 'mid', 'high', 'flagship'] },
    ],
  },
  {
    id: 'storage',
    label: 'Накопители',
    singular: 'Накопитель',
    blurb: 'NVMe, SATA SSD и HDD — баланс скорости, объёма и цены за гигабайт',
    icon: 'HardDrive',
    accent: 'from-sky-500/20 to-indigo-500/10',
    count: 6,
    filters: [
      { key: 'brand', label: 'Бренд', options: ['Samsung', 'WD', 'Crucial', 'Seagate'] },
      { key: 'form', label: 'Форм-фактор', options: ['NVMe', 'SATA SSD', 'HDD'] },
      { key: 'priceTier', label: 'Класс', options: ['budget', 'mid', 'high', 'flagship'] },
    ],
  },
  {
    id: 'psu',
    label: 'Блоки питания',
    singular: 'Блок питания',
    blurb: 'Чистое и стабильное питание незаменимо. Запас по мощности и сертификат 80 Plus защищают инвестиции',
    icon: 'Plug',
    accent: 'from-yellow-500/20 to-amber-500/10',
    count: 8,
    filters: [
      { key: 'brand', label: 'Бренд', options: ['Corsair', 'Seasonic', 'EVGA', 'be quiet!'] },
      { key: 'rating', label: 'КПД', options: ['80+ Bronze', '80+ Gold', '80+ Platinum', '80+ Titanium'] },
      { key: 'priceTier', label: 'Класс', options: ['budget', 'mid', 'high', 'flagship'] },
    ],
  },
  {
    id: 'cooler',
    label: 'Охлаждение CPU',
    singular: 'Кулер',
    blurb: 'Воздух или вода — хороший кулер удерживает турбочастоты и держит шум под контролем',
    icon: 'Fan',
    accent: 'from-teal-500/20 to-cyan-500/10',
    count: 5,
    filters: [
      { key: 'brand', label: 'Бренд', options: ['Noctua', 'be quiet!', 'Corsair', 'Arctic'] },
      { key: 'type', label: 'Тип', options: ['Воздух', 'СЖО 240мм', 'СЖО 280мм', 'СЖО 360мм'] },
      { key: 'priceTier', label: 'Класс', options: ['budget', 'mid', 'high', 'flagship'] },
    ],
  },
  {
    id: 'case',
    label: 'Корпуса',
    singular: 'Корпус',
    blurb: 'Форма, продув и качество сборки. Хороший корпус делает сборку приятной, а компоненты — холодными',
    icon: 'Box',
    accent: 'from-slate-500/20 to-zinc-500/10',
    count: 8,
    filters: [
      { key: 'brand', label: 'Бренд', options: ['Fractal', 'Lian Li', 'NZXT', 'Corsair'] },
      { key: 'form', label: 'Форм-фактор', options: ['Mid Tower', 'Mini ITX', 'Full Tower'] },
      { key: 'priceTier', label: 'Класс', options: ['budget', 'mid', 'high', 'flagship'] },
    ],
  },
  {
    id: 'monitor',
    label: 'Мониторы',
    singular: 'Монитор',
    blurb: 'Окно во всё, что создаёт ваша сборка. Тип матрицы, частота и разрешение определяют впечатление',
    icon: 'Monitor',
    accent: 'from-rose-500/20 to-pink-500/10',
    count: 6,
    filters: [
      { key: 'brand', label: 'Бренд', options: ['LG', 'ASUS', 'Samsung', 'Dell'] },
      { key: 'resolution', label: 'Разрешение', options: ['1440p', '4K', '1080p', 'Ultrawide'] },
      { key: 'priceTier', label: 'Класс', options: ['budget', 'mid', 'high', 'flagship'] },
    ],
  },
  {
    id: 'paste',
    label: 'Термопаста',
    singular: 'Термопаста',
    blurb: 'То, что часто забывают, но от чего зависит температура всего ПК. Теплопроводность, состав и долговечность',
    icon: 'Syringe',
    accent: 'from-orange-500/20 to-amber-500/10',
    count: 10,
    filters: [
      { key: 'brand', label: 'Бренд', options: ['Arctic', 'Noctua', 'Thermal Grizzly', 'Corsair', 'GD Timer', 'Zalman', 'DeepCool'] },
      { key: 'priceTier', label: 'Класс', options: ['budget', 'mid', 'high', 'flagship'] },
    ],
  },
];

// ─── Ленивая загрузка данных категорий ────────────────────────────────────
// Данные каждой категории лежат в src/data/parts/<category>.ts и собираются
// в отдельный чанк: секция страницы подгружает только свою категорию, глобальный
// поиск и конструктор сборки — все сразу (loadAll). Кэш на уровне модуля.

const PART_LOADERS: Record<ComponentCategory, () => Promise<PCComponent[]>> = {
  cpu: () => import('./parts/cpu').then((m) => m.CPU_COMPONENTS),
  gpu: () => import('./parts/gpu').then((m) => m.GPU_COMPONENTS),
  motherboard: () => import('./parts/motherboard').then((m) => m.MOTHERBOARD_COMPONENTS),
  ram: () => import('./parts/ram').then((m) => m.RAM_COMPONENTS),
  storage: () => import('./parts/storage').then((m) => m.STORAGE_COMPONENTS),
  psu: () => import('./parts/psu').then((m) => m.PSU_COMPONENTS),
  cooler: () => import('./parts/cooler').then((m) => m.COOLER_COMPONENTS),
  case: () => import('./parts/case').then((m) => m.CASE_COMPONENTS),
  monitor: () => import('./parts/monitor').then((m) => m.MONITOR_COMPONENTS),
  paste: () => import('./parts/paste').then((m) => m.PASTE_COMPONENTS),
};

const categoryCache = new Map<ComponentCategory, PCComponent[]>();
const byId = new Map<string, PCComponent>();

/** Загружает данные категории (идемпотентно, результат кэшируется). */
export async function loadCategory(category: ComponentCategory): Promise<PCComponent[]> {
  const cached = categoryCache.get(category);
  if (cached) return cached;
  const list = await PART_LOADERS[category]();
  categoryCache.set(category, list);
  for (const c of list) byId.set(c.id, c);
  return list;
}

/** Синхронный доступ к уже загруженным компонентам по id. */
export function findComponent(id: string): PCComponent | undefined {
  return byId.get(id);
}

/** Загружает все категории (глобальный поиск, конструктор сборки). */
export async function loadAll(): Promise<PCComponent[]> {
  await Promise.all(Object.keys(PART_LOADERS).map((k) => loadCategory(k as ComponentCategory)));
  return [...categoryCache.values()].flat();
}
