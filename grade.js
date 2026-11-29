'use strict';

const colorChannels = [
  ['R', '#ff4467', 0], ['Y', '#ffc74f', 57], ['G', '#54e883', 115],
  ['C', '#47e0df', 178], ['B', '#527eff', 235], ['M', '#e86ef5', 301],
];
const rec709 = (red, green, blue) => red * .2126 + green * .7152 + blue * .0722;
const limit = (value, low, high) => Math.min(high, Math.max(low, value));

function toneTable(values) {
  const exposure = 2 ** (values.exposure / 10 + values.brightness / 65);
  const contrast = 1 + values.contrast / 100;
  const blackPoint = values.blacks / 220;
  const whitePoint = 1 + values.whites / 220;
  const shadowPoint = limit(.25 + values.shadows / 340, .04, .49);
  const lightPoint = limit(.75 + values.highlights / 340, .51, .96);
  const stops = [Math.min(blackPoint, shadowPoint), shadowPoint, .5, lightPoint, Math.max(whitePoint, lightPoint)];
  const fade = values.fade * .0035;
  const table = new Float32Array(1024);
  for (let i = 0; i < table.length; i++) {
    const exposed = (i / (table.length - 1) * exposure - .5) * contrast + .5;
    const point = limit(exposed * 4, 0, 4);
    const lower = Math.min(3, Math.floor(point));
    const graded = stops[lower] + (stops[lower + 1] - stops[lower]) * (point - lower);
    table[i] = (graded * (1 - fade) + fade) * 255;
  }
  return table;
}

function rgbToHsl(red, green, blue, out) {
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const light = (max + min) / 2;
  out[2] = light;
  if (delta < 1e-6) {
    out[0] = out[1] = 0;
    return;
  }
  const saturation = delta / (1 - Math.abs(2 * light - 1));
  let sector = (red - green) / delta + 4;
  if (max === red) sector = (green - blue) / delta;
  else if (max === green) sector = (blue - red) / delta + 2;
  out[0] = (sector * 60 + 360) % 360;
  out[1] = saturation;
}

function hueComponent(sector) {
  return Math.max(-1, Math.min(sector - 3, 9 - sector, 1));
}

function hslToRgb(hue, saturation, light, out) {
  const amplitude = saturation * Math.min(light, 1 - light);
  const sector = hue / 30;
  out[0] = light - amplitude * hueComponent(sector);
  out[1] = light - amplitude * hueComponent((sector + 8) % 12);
  out[2] = light - amplitude * hueComponent((sector + 4) % 12);
}

function channelTable(channels) {
  return Array.from({ length: 360 }, (_, hue) => {
    const mix = [0, 0, 0];
    for (const [id, , center] of colorChannels) {
      const distance = Math.min(Math.abs(hue - center), 360 - Math.abs(hue - center));
      const weight = Math.max(0, 1 - distance / 61);
      if (!weight) continue;
      const { hue: angle, saturation, lightness } = channels[id];
      mix[0] += weight * angle;
      mix[1] += weight * saturation / 100;
      mix[2] += weight * lightness / 100;
    }
    return mix;
  });
}

function tintVector(hue, amount) {
  const rgb = [0, 0, 0];
  hslToRgb(hue, 1, .5, rgb);
  const gray = rec709(...rgb);
  return rgb.map((value) => (value - gray) * amount * .86);
}

function splitTable(tone, values) {
  const shadows = tintVector(values.shadowHue, values.shadowTint);
  const highlights = tintVector(values.highlightHue, values.highlightTint);
  const splitPoint = .5 + values.balance * .0035;
  const offsets = new Float32Array(tone.length * 3);
  for (let i = 0; i < tone.length; i++) {
    const light = tone[i] / 255;
    const darkWeight = Math.max(0, 1 - light / splitPoint) ** 1.3;
    const lightWeight = Math.max(0, (light - splitPoint) / (1 - splitPoint)) ** 1.3;
    for (let channel = 0; channel < 3; channel++) {
      offsets[3 * i + channel] = darkWeight * shadows[channel] + lightWeight * highlights[channel];
    }
  }
  return offsets;
}

function gradePixels(pixels, width, height, values, channels) {
  const table = toneTable(values);
  const channelMix = channels && Object.values(channels).some(({ hue, saturation, lightness }) => hue || saturation || lightness)
    ? channelTable(channels) : null;
  const tintOffsets = values.shadowTint || values.highlightTint ? splitTable(table, values) : null;
  const components = [0, 0, 0];
  const saturation = Math.max(0, 1 + values.saturation / 100);
  const warm = values.temperature * .7;
  const magenta = values.tint * .44;
  const edge = values.vignette / 135;
  const noise = values.grain * .55;

  for (let y = 0, index = 0; y < height; y++) {
    const dy = (y + .5) * 2 / height - 1;
    for (let x = 0; x < width; x++, index += 4) {
      if (!pixels[index + 3]) continue;
      const red = pixels[index];
      const green = pixels[index + 1];
      const blue = pixels[index + 2];
      const gray = rec709(red, green, blue);
      const tone = Math.round(gray * 1023 / 255);
      const level = table[tone];
      const gain = limit((level + 16) / (gray + 16), .33, 2.3) * saturation;
      let r = level + (red - gray) * gain + warm + magenta;
      let g = level + (green - gray) * gain - magenta;
      let b = level + (blue - gray) * gain - warm + magenta;
      if (channelMix) {
        rgbToHsl(limit(r / 255, 0, 1), limit(g / 255, 0, 1), limit(b / 255, 0, 1), components);
        const hue = components[0];
        const chroma = components[1];
        const light = components[2];
        const [angle, boost, brightness] = channelMix[Math.round(hue) % 360];
        const blend = Math.min(1, chroma * 5);
        if (blend && (angle || boost || brightness)) {
          hslToRgb(
            (hue + angle * blend + 360) % 360,
            limit(chroma * (1 + boost), 0, 1),
            limit(light + brightness * blend * .45, 0, 1),
            components,
          );
          r = components[0] * 255;
          g = components[1] * 255;
          b = components[2] * 255;
        }
      }
      if (tintOffsets) {
        const offset = tone * 3;
        r += tintOffsets[offset];
        g += tintOffsets[offset + 1];
        b += tintOffsets[offset + 2];
      }
      if (edge) {
        const dx = (x + .5) * 2 / width - 1;
        const shade = 1 - Math.max(0, (dx * dx + dy * dy - .25) / 1.75) * edge;
        r *= shade;
        g *= shade;
        b *= shade;
      }
      let speckle = 0;
      if (noise) {
        const hash = Math.imul(x + 17, 374761393) ^ Math.imul(y + 31, 668265263);
        speckle = (((Math.imul(hash ^ (hash >>> 13), 1274126177) >>> 24) / 255) - .5) * noise;
      }
      pixels[index] = r + speckle;
      pixels[index + 1] = g + speckle;
      pixels[index + 2] = b + speckle;
    }
  }
}

function applyDetail(pixels, width, height, amount) {
  const source = new Uint8ClampedArray(pixels);
  const step = Math.max(1, Math.round(Math.max(width, height) / 900));
  const weight = amount / 100;
  for (let y = step; y < height - step; y++) {
    for (let x = step; x < width - step; x++) {
      const i = (y * width + x) * 4;
      if (source[i + 3] !== 255) continue;
      const left = i - 4 * step;
      const right = i + 4 * step;
      const up = i - width * 4 * step;
      const down = i + width * 4 * step;
      if (source[left + 3] !== 255 || source[right + 3] !== 255 || source[up + 3] !== 255 || source[down + 3] !== 255) continue;
      for (let c = 0; c < 3; c++) {
        const average = (source[left + c] + source[right + c] + source[up + c] + source[down + c]) * .25;
        pixels[i + c] = source[i + c] + (source[i + c] - average) * weight;
      }
    }
  }
}
