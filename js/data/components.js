// Индекс каталога: метаданные категорий + ленивая загрузка данных категорий
// отдельными ES-модулями (как чанки в исходной сборке, но нативными импортами).

export const TOTAL_COMPONENTS = 142;

export const CATEGORIES = [
  {
    id: 'cpu',
    label: 'Процессоры',
    singular: 'Процессор',
    blurb: 'Двигатель вашей сборки — ядра, частоты и набор инструкций задают потолок производительности',
    icon: 'Cpu',
    accent: 'grad-cyan',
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
    accent: 'grad-emerald',
    count: 53,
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
    accent: 'grad-amber',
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
    accent: 'grad-violet',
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
    accent: 'grad-sky',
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
    accent: 'grad-yellow',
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
    accent: 'grad-teal',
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
    accent: 'grad-slate',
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
    accent: 'grad-rose',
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
    accent: 'grad-orange',
    count: 10,
    filters: [
      { key: 'brand', label: 'Бренд', options: ['Arctic', 'Noctua', 'Thermal Grizzly', 'Corsair', 'GD Timer', 'Zalman', 'DeepCool'] },
      { key: 'priceTier', label: 'Класс', options: ['budget', 'mid', 'high', 'flagship'] },
    ],
  },
];

const PART_LOADERS = {
  cpu: () => import('./parts/cpu.js').then((m) => m.CPU_COMPONENTS),
  gpu: () => import('./parts/gpu.js').then((m) => m.GPU_COMPONENTS),
  motherboard: () => import('./parts/motherboard.js').then((m) => m.MOTHERBOARD_COMPONENTS),
  ram: () => import('./parts/ram.js').then((m) => m.RAM_COMPONENTS),
  storage: () => import('./parts/storage.js').then((m) => m.STORAGE_COMPONENTS),
  psu: () => import('./parts/psu.js').then((m) => m.PSU_COMPONENTS),
  cooler: () => import('./parts/cooler.js').then((m) => m.COOLER_COMPONENTS),
  case: () => import('./parts/case.js').then((m) => m.CASE_COMPONENTS),
  monitor: () => import('./parts/monitor.js').then((m) => m.MONITOR_COMPONENTS),
  paste: () => import('./parts/paste.js').then((m) => m.PASTE_COMPONENTS),
};

const categoryCache = new Map();
const byId = new Map();

/** Загружает данные категории (идемпотентно, результат кэшируется). */
export async function loadCategory(category) {
  const cached = categoryCache.get(category);
  if (cached) return cached;
  const list = await PART_LOADERS[category]();
  categoryCache.set(category, list);
  for (const c of list) byId.set(c.id, c);
  return list;
}

/** Синхронный доступ к уже загруженным компонентам по id. */
export function findComponent(id) {
  return byId.get(id);
}

/** Загружает все категории (глобальный поиск, конструктор сборки). */
export async function loadAll() {
  await Promise.all(Object.keys(PART_LOADERS).map((k) => loadCategory(k)));
  return [...categoryCache.values()].flat();
}
