'use strict';

const ccLayers = [
  { id: 'tone', label: 'Primary Tone', group: 'video-tone', file: 'primary-tone', fields: ['exposure', 'brightness', 'contrast', 'blacks', 'shadows', 'highlights', 'whites', 'fade'] },
  { id: 'balance', label: 'White Balance', group: 'video-balance', file: 'white-balance', fields: ['saturation', 'temperature', 'tint'] },
  { id: 'curve', label: 'Film Curve', file: 'film-curve' },
  { id: 'zones', label: 'Luma Zones', file: 'luma-zones' },
  { id: 'hsl', label: 'Selective HSL', group: 'video-hsl', file: 'selective-hsl', fields: [] },
  { id: 'qualifier', label: 'Color Qualifier', file: 'color-qualifier' },
  { id: 'lumasat', label: 'Luma vs Sat', file: 'luma-vs-sat' },
  { id: 'midtone', label: 'Midtone Color', file: 'midtone-color' },
  { id: 'split', label: 'Split Tone', group: 'video-split', file: 'split-tone', fields: ['shadowHue', 'shadowTint', 'highlightHue', 'highlightTint', 'balance'] },
  { id: 'print', label: 'Film Print', file: 'film-print' },
  { id: 'detail', label: 'Edge Detail', group: 'video-detail', spatial: ['detail'] },
  { id: 'glow', label: 'Bloom & Halation', group: 'video-glow', spatial: ['bloom', 'halation'] },
  { id: 'grain', label: 'Film Grain', group: 'video-grain', spatial: ['filmGrain'] },
  { id: 'lens', label: 'Vignette', group: 'video-lens', spatial: ['lensShade'] },
];
const colorLayers = ccLayers.filter(({ file }) => file);
const finishingLayers = ccLayers.filter(({ spatial }) => spatial);

function defaultLayerLevels() {
  return Object.fromEntries(ccLayers.map(({ id }) => [id, 100]));
}

function colorStages(original, grade, channels, levels, intensity) {
  return colorLayers.map((layer, index) => {
    const master = masterStageFields[layer.id];
    const settings = master ? grade : { ...original };
    if (!master) for (const key of layer.fields) settings[key] = grade[key];
    const hues = layer.id === 'hsl' ? channels : null;
    const strength = levels[layer.id] * intensity / 10000;
    const active = (master || layer.fields).some((key) => settings[key] !== original[key]) ||
      Boolean(hues && Object.values(hues).some(({ hue, saturation, lightness }) => hue || saturation || lightness));
    return { ...layer, master: Boolean(master), settings, hues, strength, active,
      name: String(index + 1).padStart(2, '0') + '-' + layer.file };
  });
}

function spatialStages(settings, levels, intensity) {
  return Object.fromEntries(finishingLayers.flatMap(({ id, spatial }) =>
    spatial.map((key) => [key, settings[key] * levels[id] * intensity / 1000000])));
}

function applyColorStages(pixels, width, height, stages) {
  for (const stage of stages) {
    if (!stage.active || stage.strength === 0) continue;
    const before = stage.strength < 1 ? pixels.slice() : null;
    if (stage.master) {
      applyMasterColor(pixels, stage.id, stage.settings);
    } else {
      gradePixels(pixels, width, height, stage.settings, stage.hues);
    }
    for (let i = 0; i < pixels.length; i += 4) {
      for (let channel = 0; channel < 3; channel++) {
        const index = i + channel;
        const value = limit(pixels[index], 0, 255);
        pixels[index] = before ? before[index] + (value - before[index]) * stage.strength : value;
      }
    }
  }
}

function layeredLut(stages, size) {
  const pixels = new Float32Array(size ** 3 * 4);
  for (let b = 0, index = 0; b < size; b++) {
    for (let g = 0; g < size; g++) {
      for (let r = 0; r < size; r++, index += 4) {
        pixels[index] = r * 255 / (size - 1);
        pixels[index + 1] = g * 255 / (size - 1);
        pixels[index + 2] = b * 255 / (size - 1);
        pixels[index + 3] = 255;
      }
    }
  }
  applyColorStages(pixels, size, size * size, stages);
  return pixels;
}

function presetArchive(files) {
  const encoder = new TextEncoder();
  const chunks = [];
  const directory = [];
  const table = Uint32Array.from({ length: 256 }, (_, start) => {
    let value = start;
    for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
    return value;
  });
  let offset = 0;
  let directoryLength = 0;
  for (const [filename, content] of files) {
    const name = encoder.encode(filename);
    const data = encoder.encode(content);
    let crc = 0xffffffff;
    for (const byte of data) crc = (crc >>> 8) ^ table[(crc ^ byte) & 255];
    crc = (crc ^ 0xffffffff) >>> 0;

    // ZIP stored entry and its matching directory entry. No source media is appended.
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true);
    local.setUint16(12, 0x0021, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true);
    chunks.push(local.buffer, name, data);

    const central = new DataView(new ArrayBuffer(46));
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, 20, true);
    central.setUint16(6, 20, true);
    central.setUint16(8, 0x0800, true);
    central.setUint16(14, 0x0021, true);
    central.setUint32(16, crc, true);
    central.setUint32(20, data.length, true);
    central.setUint32(24, data.length, true);
    central.setUint16(28, name.length, true);
    central.setUint32(42, offset, true);
    directory.push(central.buffer, name);
    directoryLength += central.byteLength + name.length;
    offset += local.byteLength + name.length + data.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, directoryLength, true);
  end.setUint32(16, offset, true);
  return new Blob([...chunks, ...directory, end.buffer], { type: 'application/zip' });
}
