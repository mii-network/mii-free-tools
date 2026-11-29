'use strict';

const collections = {
  Essentials: [
    ['Clean', 5, 7, 5, 0], ['Airy', 15, -12, -8, 0], ['Punch', 2, 27, 23, 1],
    ['Soft Light', 8, -18, 5, 5], ['Natural', 1, 2, -4, 3], ['Gloss', 9, 20, 14, -3],
  ],
  Portrait: [
    ['Peach Skin', 7, -6, 4, 13], ['Fine Skin', 10, -16, -7, 6], ['Studio Soft', 4, -10, -15, -2],
    ['Warm Portrait', 2, 9, 6, 16], ['Blush', 10, 1, -10, 9, 13], ['Silver Skin', 12, 6, -26, -8],
  ],
  Cinema: [
    ['Crimson Night', -11, 25, -13, 12, 15], ['Dark Teal', -8, 24, -18, -23, -13],
    ['Indie Film', 1, -6, -25, 8, 2, 13], ['Midnight', -17, 18, -10, -20, 11],
    ['Blockbuster', -2, 30, 18, 13, -15], ['Matte Frame', 3, -9, -21, -4, 6, 25],
  ],
  Analog: [
    ['Film 35', 2, 9, -13, 9, 0, 15], ['Print 400', 6, 4, 17, 7, 4, 6],
    ['Expired Roll', -4, -16, -28, 17, 14, 23], ['Instant Print', 9, -15, 14, 14, -5, 18],
    ['Super 8', -5, 24, 15, 19, -2, 12], ['Amber Film', 0, 11, -24, 26, 3, 10],
  ],
  Warm: [
    ['Golden Hour', 9, 6, 11, 25], ['Candlelight', -4, 15, 8, 31, 7], ['Honey', 12, -6, 9, 21, -7],
    ['Desert Dust', 4, -14, -20, 26, 4, 17], ['Burnt Copper', -9, 18, 15, 28, 8],
    ['Sun Wash', 16, -9, -7, 18, -5],
  ],
  Cool: [
    ['Glacier', 6, 10, 7, -24], ['Rain Glass', -5, -3, -22, -18, -8], ['Winter Sky', 11, -8, -6, -16],
    ['Blue Hour', -9, 17, 14, -28, 8], ['Steel Blue', 3, 22, -28, -22], ['Mint Chill', 5, -11, 6, -17, -17],
  ],
  Pastel: [
    ['Rose Milk', 11, -16, -19, 8, 17], ['Lilac Air', 13, -19, -11, -9, 18], ['Baby Blue', 12, -21, 6, -17, 3],
    ['Peach Cloud', 14, -23, -6, 18, 4], ['Matcha Cream', 10, -17, -12, 2, -17],
    ['Powder', 16, -18, -25, 0, 4, 12],
  ],
  Urban: [
    ['Wet Asphalt', -12, 29, -31, -7], ['Neon Street', -5, 20, 39, -12, 17], ['Concrete', 4, 16, -42, 3],
    ['Metro', -6, 13, -22, -11, -11], ['Sodium', -2, 17, -4, 32, 3], ['Night Sign', -15, 32, 27, 7, 21],
  ],
  Landscape: [
    ['Forest', -2, 13, 15, -2, -16], ['Ocean', 4, 10, 23, -20, -7], ['Highland', 5, 20, 9, -1, -8],
    ['Autumn', 0, 12, 23, 20, 8], ['Clear Skies', 8, 15, 17, -7, 2], ['Dune', 7, -8, -17, 25, 6],
  ],
  Editorial: [
    ['Velvet', -3, 11, -13, 5, 3, 8, { shadows: 24, highlights: -23, shadowHue: 270, shadowTint: 13, highlightHue: 32, highlightTint: 18 }],
    ['Vogue Neutral', 7, 13, -22, 1, 5, 1, { blacks: -13, whites: 8, highlights: -10, detail: 20 }],
    ['Glass Skin', 9, -5, -8, 10, 4, 1, { shadows: 10, whites: -12, highlightHue: 28, highlightTint: 15 }],
    ['Soft Editorial', 5, -8, -18, -5, 9, 12, { blacks: 14, highlights: -30, highlightHue: 312, highlightTint: 14 }],
    ['Cream Print', 8, 7, -26, 15, 5, 7, { highlights: -24, shadowHue: 215, shadowTint: 11, highlightHue: 44, highlightTint: 21 }],
    ['Detail Flash', 3, 19, -7, -8, 4, 0, { shadows: -14, whites: 16, detail: 31 }],
  ],
  'Cinema Pro': [
    ['Teal Amber', -3, 13, 7, 1, 0, 3, { shadowHue: 181, shadowTint: 50, highlightHue: 35, highlightTint: 47, balance: 10 }],
    ['Sodium Blue', -5, 8, -13, -9, 2, 2, { shadowHue: 221, shadowTint: 46, highlightHue: 52, highlightTint: 43, detail: 18 }],
    ['Silver Print', -2, 18, -51, 3, -2, 16, { shadows: -14, highlights: 14, grain: 35, detail: 21 }],
    ['Twilight Violet', -10, 13, 5, -6, 8, 2, { shadowHue: 260, shadowTint: 40, highlightHue: 339, highlightTint: 40, vignette: 23 }],
    ['Desaturated Western', 3, 14, -39, 7, 1, 10, { shadowHue: 188, shadowTint: 15, highlightHue: 39, highlightTint: 35, grain: 18 }],
    ['Cold Flashback', 4, -7, -12, -12, 3, 14, { shadows: 18, highlights: -18, shadowHue: 211, shadowTint: 25, whites: -9 }],
  ],
  Night: [
    ['Cherry Neon', -9, 13, 14, 2, 13, 4, { shadowHue: 262, shadowTint: 43, highlightHue: 349, highlightTint: 45, vignette: 28 }],
    ['Night Transit', -12, 24, -6, -11, -2, 2, { blacks: -7, shadowHue: 217, shadowTint: 45, highlightHue: 145, highlightTint: 22 }],
    ['Vapor Street', -3, 12, 19, -4, 10, 9, { shadowHue: 184, shadowTint: 37, highlightHue: 312, highlightTint: 38 }],
    ['Amber Street', -11, 12, -13, 13, 1, 0, { shadowHue: 202, shadowTint: 19, highlightHue: 44, highlightTint: 55 }],
    ['Moonlight', -15, 9, -32, -17, 1, 7, { shadows: 10, shadowHue: 215, shadowTint: 36, whites: 7 }],
    ['Acid Rain', -6, 17, -14, -10, -11, 3, { shadowHue: 168, shadowTint: 35, highlightHue: 83, highlightTint: 26, grain: 16 }],
  ],
  'Film Emulation': [
    ['Warm Negative', 3, 5, 11, 12, 3, 8, { highlights: -18, shadowHue: 214, shadowTint: 20, highlightHue: 39, highlightTint: 29, grain: 21 }],
    ['Chrome Slide', 2, 21, 19, 0, -4, 1, { shadows: -19, whites: 14, shadowHue: 224, shadowTint: 14, detail: 16 }],
    ['Faded Slide', 7, -9, -15, 5, 4, 19, { blacks: 19, whites: -15, highlightHue: 47, highlightTint: 22, grain: 21 }],
    ['Night Negative', -9, 10, -5, -11, 3, 5, { shadowHue: 220, shadowTint: 33, highlightHue: 6, highlightTint: 28, grain: 26 }],
    ['Cross Process', 2, 15, 6, -1, -6, 13, { shadowHue: 178, shadowTint: 28, highlightHue: 63, highlightTint: 35, highlights: -13 }],
    ['Push 3200', -4, 20, -52, 3, 1, 9, { blacks: -8, shadowHue: 224, shadowTint: 9, grain: 55, detail: 15 }],
  ],
  Monochrome: [
    ['Classic B&W', 1, 8, -100, 0], ['Deep Noir', -8, 34, -100, 0], ['High Key', 19, 17, -100, 0],
    ['Soft Silver', 8, -14, -100, 0, 0, 12], ['Sepia', 4, 8, -100, 17], ['Cyanotype', -2, 15, -100, -26, -9],
  ],
};

const photoEditor = document.getElementById('photo-editor');
const $ = (id) => photoEditor.querySelector('#' + id);
const canvas = $('preview');
const stage = $('stage');
const photoFrame = $('photo-frame');
const rawCanvas = $('original');
const splitRange = $('compare-range');
const status = $('status');
const photoStatus = $('photo-status');
const adjustKeys = ['brightness', 'contrast', 'saturation', 'temperature', 'tint'];
const defaults = {
  brightness: 0, contrast: 0, saturation: 0, temperature: 0, tint: 0,
  exposure: 0, blacks: 0, shadows: 0, highlights: 0, whites: 0,
  shadowHue: 220, shadowTint: 0, highlightHue: 38, highlightTint: 0, balance: 0,
  fade: 0, vignette: 0, grain: 0, detail: 0, ratio: 0, offsetX: 0, offsetY: 0,
  intensity: 100, brushSize: 14, strength: 50, quality: 92,
};
const extent = (value, min, max) => Math.max(min, Math.min(value, max));
const neutral = ['Original', 0, 0, 0, 0];
const sliders = new Map();
const hslAxes = ['hue', 'saturation', 'lightness'];
const hslFields = new Map();
const neutralChannels = () => Object.fromEntries(colorChannels.map(([id]) => [id, { hue: 0, saturation: 0, lightness: 0 }]));
const lookKeys = [...adjustKeys, 'exposure', 'blacks', 'shadows', 'highlights', 'whites', 'fade', 'vignette', 'grain', 'detail', 'shadowTint', 'highlightTint', 'balance'];
let channels = neutralChannels();
let activeChannel = 'R';
let collection = 'Essentials';
let exportFormat = 'image/jpeg';
let originalGeometry = '';
let settings = { ...defaults };
let photo = null;
let preset = neutral;
let panel = 'filters';
let rotation = 0;
let flipped = false;
let frame = 0;
let draftPreview = false;
let finishPreview = 0;
let loadId = 0;
let strokes = [];
let activeStroke = null;

function setStatus(message, target = status) {
  target.textContent = message;
}

function addSliders(target, specs) {
  for (const [key, label, min, max, suffix = ''] of specs) {
    const caption = document.createElement('label');
    const value = document.createElement('output');
    const input = document.createElement('input');
    input.type = 'range';
    input.id = 'control-' + key;
    input.min = min;
    input.max = max;
    caption.htmlFor = input.id;
    caption.append(label, value);
    $(target).append(caption, input);
    sliders.set(key, { input, value, suffix });
    input.addEventListener('input', () => {
      settings[key] = Number(input.value);
      syncSlider(key);
      if (target === 'tone-sliders') drawToneCurve();
      schedulePreview(true);
    });
    syncSlider(key);
  }
}

function syncSlider(key) {
  const { input, value, suffix } = sliders.get(key);
  input.value = settings[key];
  value.value = (key === 'exposure' ? (settings[key] / 10).toFixed(1) : settings[key]) + suffix;
}

addSliders('adjust-sliders', [
  ['brightness', 'BRIGHTNESS', -60, 60], ['contrast', 'CONTRAST', -60, 60],
  ['saturation', 'SATURATION', -100, 70], ['temperature', 'TEMPERATURE', -60, 60],
  ['tint', 'TINT', -60, 60],
]);
addSliders('effect-sliders', [
  ['fade', 'FADE', 0, 100], ['vignette', 'VIGNETTE', 0, 100], ['grain', 'GRAIN', 0, 100],
  ['detail', 'DETAIL', -60, 75],
]);
addSliders('tone-sliders', [
  ['exposure', 'EXPOSURE', -20, 20, ' EV'], ['blacks', 'BLACKS', -60, 60],
  ['shadows', 'SHADOWS', -60, 60], ['highlights', 'HIGHLIGHTS', -60, 60], ['whites', 'WHITES', -60, 60],
]);
addSliders('split-grade', [
  ['shadowHue', 'SHADOW HUE', 0, 359, '°'], ['shadowTint', 'SHADOW INTENSITY', 0, 100],
  ['highlightHue', 'HIGHLIGHT HUE', 0, 359, '°'], ['highlightTint', 'HIGHLIGHT INTENSITY', 0, 100],
  ['balance', 'BALANCE', -85, 85],
]);
addSliders('crop-offsets', [
  ['offsetX', 'HORIZONTAL POSITION', -100, 100], ['offsetY', 'VERTICAL POSITION', -100, 100],
]);
addSliders('brush-sliders', [
  ['brushSize', 'BRUSH SIZE', 3, 40, '%'], ['strength', 'SOFTEN', 10, 100, '%'],
]);
addSliders('quality-slider', [['quality', 'QUALITY', 40, 100, '%']]);

for (const name of Object.keys(collections)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = name;
  button.setAttribute('aria-pressed', String(name === collection));
  button.addEventListener('click', () => {
    collection = name;
    for (const option of $('family').children) option.setAttribute('aria-pressed', String(option === button));
    showPresets();
  });
  $('family').append(button);
}

for (const [id, color] of colorChannels) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = id;
  button.setAttribute('aria-label', { R: 'Red', Y: 'Yellow', G: 'Green', C: 'Cyan', B: 'Blue', M: 'Magenta' }[id]);
  button.setAttribute('aria-pressed', String(id === activeChannel));
  button.style.setProperty('--swatch', color);
  button.addEventListener('click', () => {
    activeChannel = id;
    for (const option of $('channels').children) option.setAttribute('aria-pressed', String(option === button));
    syncHsl();
  });
  $('channels').append(button);
}

for (const key of hslAxes) {
  const label = document.createElement('label');
  const output = document.createElement('output');
  const input = document.createElement('input');
  label.htmlFor = 'hsl-' + key;
  label.append(key.toUpperCase(), output);
  input.id = label.htmlFor;
  input.type = 'range';
  input.min = key === 'hue' ? -45 : -100;
  input.max = key === 'hue' ? 45 : 100;
  input.addEventListener('input', () => {
    channels[activeChannel][key] = Number(input.value);
    syncHsl();
    schedulePreview(true);
  });
  hslFields.set(key, { input, output });
  $('hsl-sliders').append(label, input);
}

function syncHsl() {
  for (const [key, { input, output }] of hslFields) {
    input.value = channels[activeChannel][key];
    output.value = input.value + (key === 'hue' ? '°' : '');
  }
}

for (const button of photoEditor.querySelectorAll('[data-grade]')) {
  button.addEventListener('click', () => {
    for (const option of photoEditor.querySelectorAll('[data-grade]')) {
      const selected = option === button;
      option.setAttribute('aria-pressed', String(selected));
      $(option.dataset.grade + '-grade').hidden = !selected;
    }
  });
}

function lookValues(item, intensity, controls) {
  const values = Object.fromEntries(lookKeys.map((key) => [key, controls[key]]));
  for (const [index, key] of adjustKeys.entries()) values[key] += (item[index + 1] || 0) * intensity;
  const options = { fade: item[6] || 0, ...item[7] };
  for (const [key, value] of Object.entries(options)) {
    values[key] = (values[key] || 0) + value * intensity;
  }
  for (const key of ['shadowHue', 'highlightHue']) {
    const field = key.replace('Hue', 'Tint');
    const manual = controls[field];
    const auto = (options[field] || 0) * intensity;
    const base = controls[key];
    const delta = ((options[key] ?? base) - base + 540) % 360 - 180;
    values[key] = manual + auto ? (base + delta * auto / (manual + auto) + 360) % 360 : base;
  }
  for (const key of ['fade', 'vignette', 'grain', 'shadowTint', 'highlightTint']) {
    values[key] = extent(values[key], 0, 100);
  }
  return values;
}

function applyLook(context, width, height, values, localChannels) {
  const selective = localChannels && Object.values(localChannels).some(({ hue, saturation, lightness }) => hue || saturation || lightness);
  const grade = selective || lookKeys.some((key) => key !== 'detail' && key !== 'balance' && values[key]);
  if (!grade && !values.detail) return;
  const photo = context.getImageData(0, 0, width, height);
  if (grade) gradePixels(photo.data, width, height, values, localChannels);
  if (values.detail) applyDetail(photo.data, width, height, values.detail);
  context.putImageData(photo, 0, 0);
}

function drawToneCurve() {
  const curve = $('tone-curve');
  const ctx = curve.getContext('2d');
  const { width, height } = curve;
  const lookup = toneTable(lookValues(preset, settings.intensity / 100, settings));
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = '#75203e';
  ctx.beginPath();
  for (let step = 1; step <= 3; step++) {
    const x = width * step / 4;
    const y = height * step / 4;
    ctx.moveTo(x, 0); ctx.lineTo(x, height);
    ctx.moveTo(0, y); ctx.lineTo(width, y);
  }
  ctx.moveTo(0, height); ctx.lineTo(width, 0);
  ctx.stroke();
  ctx.strokeStyle = '#ff4977';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x < width; x++) {
    const value = lookup[Math.round(x * (lookup.length - 1) / (width - 1))];
    const y = 3 + (height - 6) * (1 - extent(value / 255, 0, 1));
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.lineWidth = 1;
}

function paintThumbnail(canvas, item) {
  if (!photo) return;
  const { width, height } = canvas;
  const ctx = setupCanvas(canvas, width, height);
  const crop = geometry(photo.width, photo.height, 0, width / height, 0, 0);
  ctx.drawImage(photo.image, crop.x, crop.y, crop.width, crop.height, 0, 0, width, height);
  applyLook(ctx, width, height, lookValues(item, 1, defaults));
}

function showPresets() {
  $('presets').replaceChildren();
  for (const item of [neutral, ...collections[collection]]) {
    const button = document.createElement('button');
    const thumb = document.createElement('canvas');
    const label = document.createElement('span');
    thumb.width = 120;
    thumb.height = 74;
    thumb.setAttribute('aria-hidden', 'true');
    label.textContent = item[0];
    button.type = 'button';
    button.append(thumb, label);
    button.setAttribute('aria-pressed', String(item === preset));
    button.addEventListener('click', () => {
      preset = item;
      for (const option of $('presets').children) option.setAttribute('aria-pressed', String(option === button));
      drawToneCurve();
      schedulePreview();
    });
    $('presets').append(button);
    paintThumbnail(thumb, item);
  }
}
syncHsl();
drawToneCurve();
showPresets();

const tools = [...photoEditor.querySelectorAll('[data-panel]')];
for (const button of tools) {
  button.addEventListener('click', () => {
    panel = button.dataset.panel;
    for (const tool of tools) {
      const selected = tool === button;
      tool.setAttribute('aria-pressed', String(selected));
      $(tool.dataset.panel).hidden = !selected;
    }
    syncBrush();
  });
}

function syncBrush() {
  const brushing = panel === 'retouch';
  canvas.classList.toggle('brush', brushing);
  photoFrame.classList.toggle('retouching', brushing);
  rawCanvas.hidden = brushing;
  $('comparison').hidden = brushing;
  $('undo').disabled = !strokes.length;
}

function geometry(width, height, angle, ratio, offsetX, offsetY) {
  const sideways = angle % 180 !== 0;
  const orientedWidth = sideways ? height : width;
  const orientedHeight = sideways ? width : height;
  const cropWidth = ratio ? Math.min(orientedWidth, orientedHeight * ratio) : orientedWidth;
  const cropHeight = ratio ? Math.min(orientedHeight, orientedWidth / ratio) : orientedHeight;
  return {
    orientedWidth, orientedHeight, width: cropWidth, height: cropHeight,
    x: (orientedWidth - cropWidth) * (offsetX + 100) / 200,
    y: (orientedHeight - cropHeight) * (offsetY + 100) / 200,
  };
}

function outputSize(crop, edge, pixels) {
  const scale = Math.min(1, edge / Math.max(crop.width, crop.height), Math.sqrt(pixels / (crop.width * crop.height)));
  return [Math.max(1, Math.round(crop.width * scale)), Math.max(1, Math.round(crop.height * scale))];
}

function currentCrop() {
  return geometry(photo.width, photo.height, rotation, settings.ratio, settings.offsetX, settings.offsetY);
}

function sourceTransform(context, crop, width, height) {
  context.scale(width / crop.width, height / crop.height);
  context.translate(crop.orientedWidth / 2 - crop.x, crop.orientedHeight / 2 - crop.y);
  context.scale(flipped ? -1 : 1, 1);
  context.rotate(rotation * Math.PI / 180);
  context.translate(-photo.width / 2, -photo.height / 2);
}

function setupCanvas(target, width, height) {
  if (target.width !== width) target.width = width;
  if (target.height !== height) target.height = height;
  const context = target.getContext('2d', { willReadFrequently: true });
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, width, height);
  return context;
}

const softenLayer = document.createElement('canvas');
const maskLayer = document.createElement('canvas');
const sampleLayer = document.createElement('canvas');

function applyRetouch(context, target, crop) {
  if (!strokes.length) return;
  const { width, height } = target;
  const mask = setupCanvas(maskLayer, width, height);
  mask.save();
  sourceTransform(mask, crop, width, height);
  for (const stroke of strokes) {
    for (const point of stroke.points) {
      const gradient = mask.createRadialGradient(point.x, point.y, stroke.radius * .25, point.x, point.y, stroke.radius);
      gradient.addColorStop(0, 'rgba(255,255,255,' + stroke.strength + ')');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      mask.fillStyle = gradient;
      mask.fillRect(point.x - stroke.radius, point.y - stroke.radius, stroke.radius * 2, stroke.radius * 2);
    }
  }
  mask.restore();

  const reduction = Math.max(2, Math.max(width, height) / 145);
  const sampleWidth = Math.max(1, Math.round(width / reduction));
  const sampleHeight = Math.max(1, Math.round(height / reduction));
  const sample = setupCanvas(sampleLayer, sampleWidth, sampleHeight);
  sample.imageSmoothingQuality = 'high';
  sample.drawImage(target, 0, 0, sampleWidth, sampleHeight);
  const soften = setupCanvas(softenLayer, width, height);
  soften.imageSmoothingQuality = 'high';
  soften.drawImage(sampleLayer, 0, 0, width, height);
  soften.globalCompositeOperation = 'destination-in';
  soften.drawImage(maskLayer, 0, 0);
  soften.globalCompositeOperation = 'source-over';
  context.globalCompositeOperation = 'source-atop';
  context.drawImage(softenLayer, 0, 0);
  context.globalCompositeOperation = 'source-over';
}

function render(target, edge, pixels, raw = false, opaque = false) {
  const crop = currentCrop();
  const [width, height] = outputSize(crop, edge, pixels);
  const context = setupCanvas(target, width, height);
  context.save();
  sourceTransform(context, crop, width, height);
  context.imageSmoothingQuality = 'high';
  context.drawImage(photo.image, 0, 0);
  context.restore();

  if (!raw) {
    applyLook(context, width, height, lookValues(preset, settings.intensity / 100, settings), channels);
    applyRetouch(context, target, crop);
  }
  if (opaque) {
    context.globalCompositeOperation = 'destination-over';
    context.fillStyle = '#fff';
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = 'source-over';
  }
  return crop;
}

function schedulePreview(interactive = false) {
  if (!photo) return;
  clearTimeout(finishPreview);
  draftPreview = interactive;
  if (interactive) finishPreview = setTimeout(schedulePreview, 170);
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    try {
      const crop = draftPreview ? render(canvas, 560, 145000) : render(canvas, 1050, 715000);
      const geometryKey = [rotation, flipped, crop.width, crop.height, crop.x, crop.y].join('|');
      if (originalGeometry !== geometryKey) {
        render(rawCanvas, 1050, 715000, true);
        photoFrame.style.setProperty('--photo-aspect', crop.width / crop.height);
        originalGeometry = geometryKey;
      }
      const [width, height] = outputSize(crop, 4096, 12000000);
      $('dimensions').textContent = width + ' × ' + height + ' PX';
      sliders.get('offsetX').input.disabled = crop.orientedWidth - crop.width < 1;
      sliders.get('offsetY').input.disabled = crop.orientedHeight - crop.height < 1;
    } catch {
      setStatus('Could not display this photo. Try a smaller image.', photoStatus);
    }
  });
}

function syncComparison() {
  const percent = Number(splitRange.value);
  photoFrame.style.setProperty('--split', percent + '%');
  splitRange.setAttribute('aria-valuetext', percent + '% original, ' + (100 - percent) + '% edited');
  photoFrame.classList.toggle('edge-start', percent < 8);
  photoFrame.classList.toggle('edge-end', percent > 92);
  photoFrame.classList.toggle('begin-zero', percent === 0);
  photoFrame.classList.toggle('end-full', percent === 100);
}
splitRange.addEventListener('input', syncComparison);
syncComparison();

function resetEdits() {
  settings = { ...defaults, quality: settings.quality };
  rotation = 0;
  flipped = false;
  activeStroke = null;
  strokes = [];
  preset = neutral;
  channels = neutralChannels();
  splitRange.value = '50';
  syncComparison();
  markChoice($('ratio'), '0');
  $('intensity').value = '100';
  $('intensity-value').value = '100%';
  $('flip').setAttribute('aria-pressed', 'false');
  for (const key of sliders.keys()) syncSlider(key);
  syncHsl();
  drawToneCurve();
  showPresets();
  syncBrush();
  schedulePreview();
}

async function decode(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function openPhoto(file) {
  if (!file) return;
  const request = ++loadId;
  const signature = new Uint8Array(await file.slice(0, 12).arrayBuffer().catch(() => new ArrayBuffer(0)));
  if (request !== loadId) return;
  const png = [137, 80, 78, 71, 13, 10, 26, 10].every((byte, i) => signature[i] === byte);
  const jpg = signature[0] === 255 && signature[1] === 216 && signature[2] === 255;
  const webp = String.fromCharCode(...signature).match(/^RIFF[\s\S]{4}WEBP$/);
  if (!png && !jpg && !webp) {
    setStatus('Choose a JPG, PNG, or WebP photo.', photoStatus);
    return;
  }
  if (file.size > 40 * 1024 * 1024) {
    setStatus('Choose a photo under 40 MB.', photoStatus);
    return;
  }
  setStatus('Opening photo…', photoStatus);
  try {
    const image = await decode(file);
    if (request !== loadId) return;
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    if (!width || !height || width * height > 48000000) {
      setStatus('Choose a photo under 48 megapixels.', photoStatus);
      return;
    }
    photo = { name: file.name, image, width, height };
    photoEditor.querySelectorAll('fieldset').forEach((field) => { field.disabled = false; });
    $('photo-name').textContent = photo.name;
    $('open').hidden = true;
    photoEditor.querySelector('.preview-actions').hidden = false;
    $('reset').hidden = false;
    originalGeometry = '';
    photoFrame.hidden = false;
    photoEditor.classList.add('has-photo');
    setStatus('', photoStatus);
    resetEdits();
  } catch {
    if (request === loadId) setStatus('Could not open this photo. Try another file.', photoStatus);
  }
}

function choosePhoto() {
  $('file').click();
}
$('open').addEventListener('click', choosePhoto);
$('change').addEventListener('click', choosePhoto);
$('file').addEventListener('change', () => {
  void openPhoto($('file').files[0]);
  $('file').value = '';
});
stage.addEventListener('dragover', (event) => {
  event.preventDefault();
  stage.classList.add('dragging');
});
stage.addEventListener('dragleave', (event) => {
  if (!stage.contains(event.relatedTarget)) stage.classList.remove('dragging');
});
stage.addEventListener('drop', (event) => {
  event.preventDefault();
  stage.classList.remove('dragging');
  void openPhoto(event.dataTransfer.files[0]);
});
$('reset').addEventListener('click', resetEdits);
$('intensity').addEventListener('input', () => {
  settings.intensity = Number($('intensity').value);
  $('intensity-value').value = settings.intensity + '%';
  drawToneCurve();
  schedulePreview(true);
});
function markChoice(group, value) {
  for (const button of group.children) button.setAttribute('aria-pressed', String(button.value === value));
}

for (const button of $('ratio').children) {
  button.addEventListener('click', () => {
    settings.ratio = Number(button.value);
    markChoice($('ratio'), button.value);
    settings.offsetX = settings.offsetY = 0;
    syncSlider('offsetX');
    syncSlider('offsetY');
    schedulePreview();
  });
}
$('rotate').addEventListener('click', () => {
  rotation = (rotation + 90) % 360;
  schedulePreview();
});
$('flip').addEventListener('click', () => {
  flipped = !flipped;
  $('flip').setAttribute('aria-pressed', String(flipped));
  schedulePreview();
});

function brushPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  const crop = currentCrop();
  const x = ((event.clientX - bounds.left) / bounds.width) * crop.width + crop.x - crop.orientedWidth / 2;
  const y = ((event.clientY - bounds.top) / bounds.height) * crop.height + crop.y - crop.orientedHeight / 2;
  const angle = rotation * Math.PI / 180;
  const horizontal = flipped ? -x : x;
  return {
    x: horizontal * Math.cos(angle) + y * Math.sin(angle) + photo.width / 2,
    y: y * Math.cos(angle) - horizontal * Math.sin(angle) + photo.height / 2,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  if (!photo || panel !== 'retouch' || activeStroke || event.button !== 0) return;
  const crop = currentCrop();
  const stroke = {
    radius: Math.min(crop.width, crop.height) * settings.brushSize / 200,
    strength: settings.strength / 100,
    points: [brushPoint(event)],
  };
  activeStroke = { pointer: event.pointerId, stroke };
  strokes.push(stroke);
  canvas.setPointerCapture(event.pointerId);
  syncBrush();
  schedulePreview();
});
canvas.addEventListener('pointermove', (event) => {
  if (activeStroke?.pointer !== event.pointerId) return;
  const { points, radius } = activeStroke.stroke;
  const next = brushPoint(event);
  const previous = points[points.length - 1];
  const distance = Math.hypot(next.x - previous.x, next.y - previous.y);
  if (distance < radius / 3) return;
  const steps = Math.min(80, Math.ceil(distance / (radius / 2)));
  for (let step = 1; step <= steps; step++) {
    points.push({
      x: previous.x + (next.x - previous.x) * step / steps,
      y: previous.y + (next.y - previous.y) * step / steps,
    });
  }
  schedulePreview(true);
});
for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(eventName, (event) => {
    if (activeStroke?.pointer === event.pointerId) activeStroke = null;
  });
}
$('undo').addEventListener('click', () => {
  activeStroke = null;
  strokes.pop();
  syncBrush();
  schedulePreview();
});

for (const button of $('format').children) {
  button.addEventListener('click', () => {
    exportFormat = button.value;
    markChoice($('format'), exportFormat);
    $('quality-slider').hidden = exportFormat === 'image/png';
  });
}

$('download').addEventListener('click', async () => {
  if (!photo || $('download').disabled) return;
  const format = exportFormat;
  const quality = settings.quality / 100;
  const name = photo.name.replace(/\.[^.]*$/, '') || 'photo';
  const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[format];
  const output = document.createElement('canvas');
  $('download').disabled = true;
  setStatus('Preparing download…');
  try {
    render(output, 4096, 12000000, false, format === 'image/jpeg');
    const blob = await new Promise((resolve) => output.toBlob(resolve, format, quality));
    if (!blob || blob.type !== format) {
      setStatus('This browser could not export that format. Try PNG or JPG.');
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name + '-mii.' + extension;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    setStatus('Download ready · ' + output.width + ' × ' + output.height + ' px');
  } catch {
    setStatus('Could not export this photo. Try again or choose a smaller photo.');
  } finally {
    output.width = output.height = 1;
    softenLayer.width = softenLayer.height = 1;
    maskLayer.width = maskLayer.height = 1;
    $('download').disabled = false;
  }
});
