import { CATEGORIES } from '../data/components.js';
function specValue(component, label) {
    return component.specs.find((s) => s.label === label)?.value;
}
function extractSocket(comp) {
    if (comp.category === 'cpu')
        return specValue(comp, 'Сокет');
    if (comp.category === 'motherboard')
        return specValue(comp, 'Сокет');
    return undefined;
}
function extractMemoryType(comp) {
    if (comp.category === 'cpu') {
        const mem = specValue(comp, 'Память');
        if (!mem)
            return [];
        const types = [];
        if (mem.includes('DDR5'))
            types.push('DDR5');
        if (mem.includes('DDR4'))
            types.push('DDR4');
        return types;
    }
    if (comp.category === 'motherboard') {
        const mem = specValue(comp, 'Память');
        if (!mem)
            return [];
        if (mem.includes('DDR5'))
            return ['DDR5'];
        if (mem.includes('DDR4'))
            return ['DDR4'];
        return [];
    }
    if (comp.category === 'ram') {
        return comp.facets.type ? [comp.facets.type] : [];
    }
    return [];
}
function extractTDP(comp) {
    if (comp.category === 'cpu' || comp.category === 'gpu') {
        const tdp = specValue(comp, 'TDP');
        if (!tdp)
            return undefined;
        const match = tdp.match(/(\d+)\s*Вт/);
        if (match)
            return parseInt(match[1], 10);
        const match2 = tdp.match(/(\d+)\s*W/);
        if (match2)
            return parseInt(match2[1], 10);
    }
    return undefined;
}
function extractPSUWattage(comp) {
    if (comp.category !== 'psu')
        return undefined;
    const power = specValue(comp, 'Мощность');
    if (!power)
        return undefined;
    const match = power.match(/(\d+)\s*Вт/);
    if (match)
        return parseInt(match[1], 10);
    const match2 = power.match(/(\d+)\s*W/);
    if (match2)
        return parseInt(match2[1], 10);
    return undefined;
}
function extractMotherboardFormFactor(comp) {
    if (comp.category !== 'motherboard')
        return undefined;
    return specValue(comp, 'Форм-фактор');
}
function extractCaseFormFactor(comp) {
    if (comp.category !== 'case')
        return [];
    const form = specValue(comp, 'Форм-фактор');
    if (!form)
        return [];
    if (form.includes('Full Tower'))
        return ['E-ATX', 'ATX', 'Micro-ATX', 'Mini-ITX'];
    if (form.includes('Mid Tower'))
        return ['ATX', 'Micro-ATX', 'Mini-ITX'];
    if (form.includes('Mini ITX') || form.includes('Mini-ITX'))
        return ['Mini-ITX'];
    return [];
}
function extractCoolerSockets(comp) {
    if (comp.category !== 'cooler')
        return [];
    const sockets = specValue(comp, 'Сокеты');
    if (!sockets)
        return [];
    const result = [];
    if (sockets.includes('LGA1700'))
        result.push('LGA1700');
    if (sockets.includes('AM5'))
        result.push('AM5');
    if (sockets.includes('AM4'))
        result.push('AM4');
    return result;
}
function extractStorageInterface(comp) {
    if (comp.category !== 'storage')
        return undefined;
    return specValue(comp, 'Интерфейс');
}
function extractMotherboardM2(comp) {
    if (comp.category !== 'motherboard')
        return false;
    const storage = specValue(comp, 'Накопители');
    return !!storage && storage.includes('M.2');
}
export function checkCompatibility(build) {
    const results = [];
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
            }
            else {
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
            }
            else {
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
            }
            else {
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
            }
            else {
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
            }
            else {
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
            }
            else if (headroom >= 0) {
                results.push({ status: 'warn', message: `БП впритык: ${psuW} Вт, потребление ~${totalDraw} Вт (запас всего ${headroom} Вт)`, parts: ['psu', 'cpu', 'gpu'] });
            }
            else {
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
            }
            else {
                results.push({ status: 'warn', message: 'NVMe-накопитель, но M.2 слот на плате может отсутствовать', parts: ['storage', 'motherboard'] });
            }
        }
        else if (storageIface && storageIface.includes('SATA')) {
            results.push({ status: 'ok', message: 'SATA-накопитель совместим с любой платой', parts: ['storage', 'motherboard'] });
        }
    }
    // Cooler height ↔ Case (if we can get cooler height and case max cooler height)
    if (cooler && caseComp) {
        const coolerHeight = specValue(cooler, 'Высота');
        const caseMaxCooler = specValue(caseComp, 'Высота кулера CPU');
        if (coolerHeight && caseMaxCooler) {
            const ch = parseInt(coolerHeight.match(/(\d+)/)?.[1] ?? '', 10);
            const cm = parseInt(caseMaxCooler.match(/(\d+)/)?.[1] ?? '', 10);
            if (ch && cm) {
                if (ch <= cm) {
                    results.push({ status: 'ok', message: `Кулер ${ch} мм помещается в корпус (макс ${cm} мм)`, parts: ['cooler', 'case'] });
                }
                else {
                    results.push({ status: 'error', message: `Кулер ${ch} мм не помещается в корпус (макс ${cm} мм)`, parts: ['cooler', 'case'] });
                }
            }
        }
    }
    // GPU length ↔ Case max GPU length
    if (gpu && caseComp) {
        const gpuLength = specValue(gpu, 'Длина');
        const caseMaxGpu = specValue(caseComp, 'Длина видеокарты');
        if (gpuLength && caseMaxGpu) {
            const gl = parseInt(gpuLength.match(/(\d+)/)?.[1] ?? '', 10);
            const cm = parseInt(caseMaxGpu.match(/(\d+)/)?.[1] ?? '', 10);
            if (gl && cm) {
                if (gl <= cm) {
                    results.push({ status: 'ok', message: `Видеокарта ${gl} мм помещается в корпус (макс ${cm} мм)`, parts: ['gpu', 'case'] });
                }
                else {
                    results.push({ status: 'error', message: `Видеокарта ${gl} мм не помещается в корпус (макс ${cm} мм)`, parts: ['gpu', 'case'] });
                }
            }
        }
    }
    return results;
}
/**
 * Подбирает замены для ошибки совместимости: оставляет один компонент
 * из пары и предлагает из каталога совместимые варианты для второго.
 * Пока покрывает сокеты (CPU↔плата) и тип памяти (CPU/плата↔RAM).
 */
export function findReplacements(result, build, all) {
    if (result.status !== 'error')
        return [];
    const opts = [];
    const has = (c) => result.parts.includes(c);
    // CPU ↔ материнская плата: сокет
    if (has('cpu') && has('motherboard')) {
        const cpu = build.cpu;
        const mb = build.motherboard;
        const cpuSocket = cpu ? extractSocket(cpu) : undefined;
        const mbSocket = mb ? extractSocket(mb) : undefined;
        if (cpu && cpuSocket) {
            const ref = mb?.priceLow ?? 0;
            const candidates = all
                .filter((c) => c.category === 'motherboard' && c.facets.socket === cpuSocket)
                .sort((a, b) => Math.abs(a.priceLow - ref) - Math.abs(b.priceLow - ref))
                .slice(0, 3);
            if (candidates.length) {
                opts.push({ keep: 'cpu', target: 'motherboard', label: `Оставить процессор → плата (${cpuSocket})`, candidates });
            }
        }
        if (mb && mbSocket) {
            const ref = cpu?.priceLow ?? 0;
            const candidates = all
                .filter((c) => c.category === 'cpu' && c.facets.socket === mbSocket)
                .sort((a, b) => Math.abs(a.priceLow - ref) - Math.abs(b.priceLow - ref))
                .slice(0, 3);
            if (candidates.length) {
                opts.push({ keep: 'motherboard', target: 'cpu', label: `Оставить плату → процессор (${mbSocket})`, candidates });
            }
        }
    }
    // CPU/плата ↔ RAM: тип памяти
    if (has('ram') && (has('cpu') || has('motherboard'))) {
        const src = build.cpu ?? build.motherboard;
        const required = src ? extractMemoryType(src)[0] : undefined;
        if (src && required) {
            const candidates = all
                .filter((c) => c.category === 'ram' && c.facets.type === required)
                .sort((a, b) => a.priceLow - b.priceLow)
                .slice(0, 3);
            if (candidates.length) {
                const keepLabel = src.category === 'cpu' ? 'процессор' : 'плату';
                opts.push({ keep: src.category, target: 'ram', label: `Оставить ${keepLabel} → память (${required})`, candidates });
            }
        }
    }
    return opts;
}
export function getSummary(build) {
    const filled = Object.values(build).filter(Boolean).length;
    const total = CATEGORIES.length;
    const priceLow = Object.values(build).reduce((sum, c) => sum + (c?.priceLow ?? 0), 0);
    const priceHigh = Object.values(build).reduce((sum, c) => sum + (c?.priceHigh ?? 0), 0);
    return { filled, total, priceLow, priceHigh };
}
