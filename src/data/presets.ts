import type { ComponentCategory } from './components';

/**
 * Готовые пресеты сборок. Каждый пресет — полностью совместимый набор
 * компонентов (проверено движком `checkCompatibility`: ноль ошибок).
 * Хранятся только id компонентов — сами компоненты подставляются из каталога
 * при загрузке, поэтому цены и характеристики всегда актуальны.
 */
export interface BuildPreset {
  id: string;
  name: string;
  /** Короткая подпись платформы и назначения, например «AM5 · DDR5 · 1440p». */
  tag: string;
  description: string;
  /** Tailwind-градиент для карточки (в стиле акцентов категорий). */
  accent: string;
  parts: Partial<Record<ComponentCategory, string>>;
}

export const BUILD_PRESETS: BuildPreset[] = [
  {
    id: 'budget-am4',
    name: 'Бюджетная',
    tag: 'AM4 · DDR4 · 1080p',
    description: 'Доступный игровой старт: Ryzen 5 5600 и GeForce RTX 4060 уверенно тянут Full HD в высоких настройках.',
    accent: 'from-emerald-500/20 to-teal-500/10',
    parts: {
      cpu: 'cpu-5600',
      motherboard: 'mb-msi-b550-tomahawk',
      ram: 'ram-crucial-pro-16',
      gpu: 'gpu-4060',
      cooler: 'cooler-hyper212',
      case: 'case-h510',
      psu: 'psu-cx650',
      storage: 'storage-crucial-p3plus',
      monitor: 'monitor-vg249q1a',
      paste: 'paste-mx4',
    },
  },
  {
    id: 'gaming-am5',
    name: 'Игровая',
    tag: 'AM5 · DDR5 · 1440p',
    description: 'Современная платформа AM5 и GeForce RTX 5070 — комфортный 1440p с высоким FPS и запасом на будущее.',
    accent: 'from-sky-500/20 to-cyan-500/10',
    parts: {
      cpu: 'cpu-7600',
      motherboard: 'mb-asrock-b650-pg',
      ram: 'ram-kingston-fury-32',
      gpu: 'gpu-5070',
      cooler: 'cooler-darkrock4',
      case: 'case-4000d',
      psu: 'psu-focus-plus-platinum-750',
      storage: 'storage-sn850x-1tb',
      monitor: 'monitor-odyssey-g7',
      paste: 'paste-mx6',
    },
  },
  {
    id: 'high-am5',
    name: 'Пред-топ',
    tag: 'AM5 · DDR5 · 1440p/4K',
    description: 'Ryzen 7 7800X3D и GeForce RTX 5080 — максимум для игр в 1440p и уверенный заход в 4K.',
    accent: 'from-violet-500/20 to-fuchsia-500/10',
    parts: {
      cpu: 'cpu-7800x3d',
      motherboard: 'mb-gigabyte-x670e-aorus',
      ram: 'ram-tridentz-32',
      gpu: 'gpu-5080',
      cooler: 'cooler-nhd15',
      case: 'case-north',
      psu: 'psu-rm850x',
      storage: 'storage-990pro-2tb',
      monitor: 'monitor-aw3423dw',
      paste: 'paste-kryonaut',
    },
  },
  {
    id: 'flagship-intel',
    name: 'Топовая',
    tag: 'LGA1700 · DDR5 · 4K',
    description: 'Без компромиссов: Core i9-14900K и GeForce RTX 5090 для 4K, стримов и тяжёлого рендера.',
    accent: 'from-amber-500/20 to-rose-500/10',
    parts: {
      cpu: 'cpu-i9-14900k',
      motherboard: 'mb-rog-z790-hero',
      ram: 'ram-tridentz-64',
      gpu: 'gpu-5090',
      cooler: 'cooler-h150i',
      case: 'case-o11',
      psu: 'psu-prime-tx-1000',
      storage: 'storage-990pro-2tb',
      monitor: 'monitor-27gr95qe',
      paste: 'paste-kryonaut-extreme',
    },
  },
];
