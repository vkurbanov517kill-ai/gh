import { type PCComponent, type ComponentCategory } from '@/data/components';

export type CheckStatus = 'ok' | 'warn' | 'error';

export interface CheckResult {
  status: CheckStatus;
  message: string;
  parts: ComponentCategory[];
}

export type BuildSelection = Partial<Record<ComponentCategory, PCComponent>>;

function specValue(component: PCComponent, label: string): string | undefined {
  return component.specs.find((s) => s.label === label)?.value;
}

function extractSocket(comp: PCComponent): string | undefined {
  if (comp.category === 'cpu') return specValue(comp, 'Сокет');
  if (comp.category === 'motherboard') return specValue(comp, 'Сокет');
  return undefined;
}

function extractMemoryType(comp: PCComponent): string[] {
  if (comp.category === 'cpu') {
    const mem = specValue(comp, 'Память');
    if (!mem) return [];
    const types: string[] = [];
    if (mem.includes('DDR5')) types.push('DDR5');
    if (mem.includes('DDR4')) types.push('DDR4');
    return types;
  }
  if (comp.category === 'motherboard') {
    const mem = specValue(comp, 'Память');
    if (!mem) return [];
    if (mem.includes('DDR5')) return ['DDR5'];
    if (mem.includes('DDR4')) return ['DDR4'];
    return [];
  }
  if (comp.category === 'ram') {
    return comp.facets.type ? [comp.facets.type] : [];
  }
  return [];
}

function extractTDP(comp: PCComponent): number | undefined {
  if (comp.category === 'cpu' || comp.category === 'gpu') {
    const tdp = specValue(comp, 'TDP');
    if (!tdp) return undefined;
    const match = tdp.match(/(\d+)\s*Вт/);
    if (match) return parseInt(match[1], 10);
    const match2 = tdp.match(/(\d+)\s*W/);
    if (match2) return parseInt(match2[1], 10);
  }
  return undefined;
}

function extractPSUWattage(comp: PCComponent): number | undefined {
  if (comp.category !== 'psu') return undefined;
  const power = specValue(comp, 'Мощность');
  if (!power) return undefined;
  const match = power.match(/(\d+)\s*Вт/);
  if (match) return parseInt(match[1], 10);
  const match2 = power.match(/(\d+)\s*W/);
  if (match2) return parseInt(match2[1], 10);
  return undefined;
}

function extractMotherboardFormFactor(comp: PCComponent): string | undefined {
  if (comp.category !== 'motherboard') return undefined;
  return specValue(comp, 'Форм-фактор');
}

function extractCaseFormFactor(comp: PCComponent): string[] {
  if (comp.category !== 'case') return [];
  const form = specValue(comp, 'Форм-фактор');
  if (!form) return [];
  if (form.includes('Full Tower')) return ['E-ATX', 'ATX', 'Micro-ATX', 'Mini-ITX'];
  if (form.includes('Mid Tower')) return ['ATX', 'Micro-ATX', 'Mini-ITX'];
  if (form.includes('Mini ITX') || form.includes('Mini-ITX')) return ['Mini-ITX'];
  return [];
}

function extractCoolerSockets(comp: PCComponent): string[] {
  if (comp.category !== 'cooler') return [];
  const sockets = specValue(comp, 'Сокеты');
  if (!sockets) return [];
  const result: string[] = [];
  if (sockets.includes('LGA1700')) result.push('LGA1700');
  if (sockets.includes('AM5')) result.push('AM5');
  if (sockets.includes('AM4')) result.push('AM4');
  return result;
}

function extractStorageInterface(comp: PCComponent): string | undefined {
  if (comp.category !== 'storage') return undefined;
  return specValue(comp, 'Интерфейс');
}

function extractMotherboardM2(comp: PCComponent): boolean {
  if (comp.category !== 'motherboard') return false;
  const storage = specValue(comp, 'Накопители');
  return !!storage && storage.includes('M.2');
}

export function checkCompatibility(build: BuildSelection): CheckResult[] {
  const results: CheckResult[] = [];
  const cpu = build.cpu;
  const mb = build.motherboard;
  const ram = build.ram;
  const gpu = build.gpu;
  const psu = build.psu;
  const cooler = build.cooler;
  const caseComp = build.case;
  const storage = build.storage;

  // CPU ↔ Motherboard socket
  if (cpu && mb) {
    const cpuSocket = extractSocket(cpu);
    const mbSocket = extractSocket(mb);
    if (cpuSocket && mbSocket) {
      if (cpuSocket === mbSocket) {
        results.push({ status: 'ok', message: `Сокет совпадает: ${cpuSocket}`, parts: ['cpu', 'motherboard'] });
      } else {
        results.push({ status: 'error', message: `Несовместимый сокет: процессор ${cpuSocket}, плата ${mbSocket}`, parts: ['cpu', 'motherboard'] });
      }
    }
  }

  // CPU ↔ RAM type
  if (cpu && ram) {
    const cpuMem = extractMemoryType(cpu);
    const ramMem = extractMemoryType(ram);
    if (cpuMem.length > 0 && ramMem.length > 0) {
      const compatible = ramMem.some((r) => cpuMem.includes(r));
      if (compatible) {
        results.push({ status: 'ok', message: `Тип памяти совместим: ${ramMem.join(', ')}`, parts: ['cpu', 'ram'] });
      } else {
        results.push({ status: 'error', message: `Процессор поддерживает ${cpuMem.join(', ')}, а память — ${ramMem.join(', ')}`, parts: ['cpu', 'ram'] });
      }
    }
  }

  // Motherboard ↔ RAM type
  if (mb && ram) {
    const mbMem = extractMemoryType(mb);
    const ramMem = extractMemoryType(ram);
    if (mbMem.length > 0 && ramMem.length > 0) {
      const compatible = ramMem.some((r) => mbMem.includes(r));
      if (compatible) {
        results.push({ status: 'ok', message: `Плата поддерживает ${mbMem.join(', ')}, память — ${ramMem.join(', ')}`, parts: ['motherboard', 'ram'] });
      } else {
        results.push({ status: 'error', message: `Мат. плата поддерживает ${mbMem.join(', ')}, а память — ${ramMem.join(', ')}`, parts: ['motherboard', 'ram'] });
      }
    }
  }

  // Cooler ↔ CPU socket
  if (cooler && cpu) {
    const coolerSockets = extractCoolerSockets(cooler);
    const cpuSocket = extractSocket(cpu);
    if (coolerSockets.length > 0 && cpuSocket) {
      if (coolerSockets.includes(cpuSocket)) {
        results.push({ status: 'ok', message: `Кулер поддерживает сокет ${cpuSocket}`, parts: ['cooler', 'cpu'] });
      } else {
        results.push({ status: 'error', message: `Кулер не поддерживает сокет ${cpuSocket} (поддерживает: ${coolerSockets.join(', ')})`, parts: ['cooler', 'cpu'] });
      }
    }
  }

  // Motherboard ↔ Case form factor
  if (mb && caseComp) {
    const mbForm = extractMotherboardFormFactor(mb);
    const caseForms = extractCaseFormFactor(caseComp);
    if (mbForm && caseForms.length > 0) {
      if (caseForms.includes(mbForm)) {
        results.push({ status: 'ok', message: `Корпус вмещает формат ${mbForm}`, parts: ['motherboard', 'case'] });
      } else {
        results.push({ status: 'error', message: `Корпус не вмещает плату ${mbForm} (поддерживает: ${caseForms.join(', ')})`, parts: ['motherboard', 'case'] });
      }
    }
  }

  // PSU ↔ total power (CPU + GPU)
  if (psu && (cpu || gpu)) {
    const psuW = extractPSUWattage(psu);
    const cpuTdp = cpu ? extractTDP(cpu) : 0;
    const gpuTdp = gpu ? extractTDP(gpu) : 0;
    if (psuW && (cpuTdp || gpuTdp)) {
      const totalDraw = (cpuTdp ?? 0) + (gpuTdp ?? 0) + 80;
      const headroom = psuW - totalDraw;
      if (headroom >= 100) {
        results.push({ status: 'ok', message: `Запас по питанию: ${psuW} Вт БП, потребление ~${totalDraw} Вт (запас ${headroom} Вт)`, parts: ['psu', 'cpu', 'gpu'] });
      } else if (headroom >= 0) {
        results.push({ status: 'warn', message: `БП впритык: ${psuW} Вт, потребление ~${totalDraw} Вт (запас всего ${headroom} Вт)`, parts: ['psu', 'cpu', 'gpu'] });
      } else {
        results.push({ status: 'error', message: `БП недостаточен: ${psuW} Вт, потребление ~${totalDraw} Вт (не хватает ${Math.abs(headroom)} Вт)`, parts: ['psu', 'cpu', 'gpu'] });
      }
    }
  }

  // Storage ↔ Motherboard interface
  if (storage && mb) {
    const storageIface = extractStorageInterface(storage);
    const hasM2 = extractMotherboardM2(mb);
    if (storageIface && storageIface.includes('NVMe')) {
      if (hasM2) {
        results.push({ status: 'ok', message: 'На плате есть M.2 слот для NVMe', parts: ['storage', 'motherboard'] });
      } else {
        results.push({ status: 'warn', message: 'NVMe-накопитель, но M.2 слот на плате может отсутствовать', parts: ['storage', 'motherboard'] });
      }
    } else if (storageIface && storageIface.includes('SATA')) {
      results.push({ status: 'ok', message: 'SATA-накопитель совместим с любой платой', parts: ['storage', 'motherboard'] });
    }
  }

  // Cooler height ↔ Case (if we can get cooler height and case max cooler height)
  if (cooler && caseComp) {
    const coolerHeight = specValue(cooler, 'Высота');
    const caseMaxCooler = specValue(caseComp, 'Макс. высота кулера');
    if (coolerHeight && caseMaxCooler) {
      const ch = parseInt(coolerHeight.match(/(\d+)/)?.[1] ?? '', 10);
      const cm = parseInt(caseMaxCooler.match(/(\d+)/)?.[1] ?? '', 10);
      if (ch && cm) {
        if (ch <= cm) {
          results.push({ status: 'ok', message: `Кулер ${ch} мм помещается в корпус (макс ${cm} мм)`, parts: ['cooler', 'case'] });
        } else {
          results.push({ status: 'error', message: `Кулер ${ch} мм не помещается в корпус (макс ${cm} мм)`, parts: ['cooler', 'case'] });
        }
      }
    }
  }

  // GPU length ↔ Case (if we can get GPU length and case max GPU length)
  if (gpu && caseComp) {
    const gpuLength = specValue(gpu, 'Длина');
    const caseMaxGpu = specValue(caseComp, 'Макс. длина видеокарты');
    if (gpuLength && caseMaxGpu) {
      const gl = parseInt(gpuLength.match(/(\d+)/)?.[1] ?? '', 10);
      const cm = parseInt(caseMaxGpu.match(/(\d+)/)?.[1] ?? '', 10);
      if (gl && cm) {
        if (gl <= cm) {
          results.push({ status: 'ok', message: `Видеокарта ${gl} мм помещается в корпус (макс ${cm} мм)`, parts: ['gpu', 'case'] });
        } else {
          results.push({ status: 'error', message: `Видеокарта ${gl} мм не помещается в корпус (макс ${cm} мм)`, parts: ['gpu', 'case'] });
        }
      }
    }
  }

  return results;
}

export function getSummary(build: BuildSelection): { filled: number; total: number; priceLow: number; priceHigh: number } {
  const filled = Object.values(build).filter(Boolean).length;
  const total = 9;
  const priceLow = Object.values(build).reduce((sum, c) => sum + (c?.priceLow ?? 0), 0);
  const priceHigh = Object.values(build).reduce((sum, c) => sum + (c?.priceHigh ?? 0), 0);
  return { filled, total, priceLow, priceHigh };
}
