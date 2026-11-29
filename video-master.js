'use strict';

const masterControls = {
  curve: [
    ['toe', 'BLACK TOE', -60, 60],
    ['curveMid', 'MIDTONE PIVOT', -60, 60],
    ['shoulder', 'HIGHLIGHT SHOULDER', -60, 60],
  ],
  zones: [
    ['zoneDeep', 'DEEP SHADOWS', -60, 60],
    ['zoneMid', 'MIDTONE EXPOSURE', -60, 60],
    ['zoneLight', 'BRIGHT HIGHLIGHTS', -60, 60],
  ],
  midtone: [
    ['midHue', 'MIDTONE HUE', 0, 359, '°'],
    ['midTint', 'MIDTONE TINT', 0, 100],
  ],
  qualifier: [
    ['skinHue', 'TARGET HUE', 0, 359, '°'],
    ['skinWidth', 'HUE WIDTH', 10, 80, '°'],
    ['skinTurn', 'HUE SHIFT', -30, 30, '°'],
    ['skinSat', 'TARGET SATURATION', -60, 60],
    ['skinLift', 'TARGET LIGHTNESS', -60, 60],
  ],
  lumasat: [
    ['darkSat', 'SHADOW SATURATION', -100, 75],
    ['midSat', 'MIDTONE SATURATION', -100, 75],
    ['lightSat', 'HIGHLIGHT SATURATION', -100, 75],
  ],
  print: [
    ['density', 'PRINT DENSITY', -60, 60],
    ['crosstalk', 'DYE MIX', -65, 65],
    ['gamut', 'CHROMA ROLLOFF', 0, 100],
  ],
};

const masterDefaults = {
  toe: 0, curveMid: 0, shoulder: 0, zoneDeep: 0, zoneMid: 0, zoneLight: 0,
  midHue: 34, midTint: 0, skinHue: 30, skinWidth: 35, skinTurn: 0, skinSat: 0, skinLift: 0,
  darkSat: 0, midSat: 0, lightSat: 0, density: 0, crosstalk: 0, gamut: 0,
};

const masterStageFields = {
  curve: ['toe', 'curveMid', 'shoulder'],
  zones: ['zoneDeep', 'zoneMid', 'zoneLight'],
  midtone: ['midTint'],
  qualifier: ['skinTurn', 'skinSat', 'skinLift'],
  lumasat: ['darkSat', 'midSat', 'lightSat'],
  print: ['density', 'crosstalk', 'gamut'],
};

function smoothMask(low, high, value) {
  const t = limit((value - low) / (high - low), 0, 1);
  return t * t * (3 - 2 * t);
}

function masterColorTable(id, settings) {
  const table = new Float32Array(1024);
  for (let i = 0; i < table.length; i++) {
    const y = i / (table.length - 1);
    const shadow = 1 - smoothMask(.08, .55, y);
    const light = smoothMask(.45, .93, y);
    const mid = Math.max(0, 1 - shadow - light);
    if (id === 'curve') {
      const toe = 27 * y * (1 - y) ** 8;
      const shoulder = 27 * (1 - y) * y ** 8;
      const pivot = 16 * y ** 2 * (1 - y) ** 2;
      table[i] = limit(y + (settings.toe * toe + settings.curveMid * pivot + settings.shoulder * shoulder) / 510, 0, 1);
    } else if (id === 'zones') {
      const stops = (settings.zoneDeep * shadow + settings.zoneMid * mid + settings.zoneLight * light) / 50;
      table[i] = limit(y * 2 ** stops, 0, 1);
    } else if (id === 'lumasat') {
      table[i] = 1 + (settings.darkSat * shadow + settings.midSat * mid + settings.lightSat * light) / 100;
    } else {
      table[i] = mid;
    }
  }
  return table;
}

function applyMasterColor(pixels, id, settings) {
  const table = masterColorTable(id, settings);
  const hsl = [0, 0, 0];
  const tint = id === 'midtone' ? tintVector(settings.midHue, settings.midTint) : null;
  for (let p = 0; p < pixels.length; p += 4) {
    if (!pixels[p + 3]) continue;
    let r = pixels[p] / 255;
    let g = pixels[p + 1] / 255;
    let b = pixels[p + 2] / 255;
    const y = rec709(r, g, b);
    const sample = table[Math.round(y * 1023)];
    let level = y;
    let chroma = 1;
    switch (id) {
      case 'curve':
      case 'zones':
        level = sample;
        chroma = Math.min(1.35, (level + .10) / (y + .10));
        break;
      case 'lumasat':
        chroma = sample;
        break;
      case 'midtone':
        r += tint[0] * sample / 255;
        g += tint[1] * sample / 255;
        b += tint[2] * sample / 255;
        break;
      case 'qualifier': {
        rgbToHsl(r, g, b, hsl);
        const distance = Math.abs(hsl[0] - settings.skinHue);
        const hueMask = 1 - smoothMask(settings.skinWidth * .30, settings.skinWidth, Math.min(distance, 360 - distance));
        const mask = hueMask * smoothMask(.08, .23, hsl[1]) * smoothMask(.09, .30, y) * (1 - smoothMask(.75, .97, y));
        if (mask === 0) continue;
        const hue = (hsl[0] + settings.skinTurn * mask + 360) % 360;
        hslToRgb(hue, limit(hsl[1] * (1 + settings.skinSat * mask / 100), 0, 1),
          limit(hsl[2] + settings.skinLift * mask / 170, 0, 1), hsl);
        [r, g, b] = hsl;
        break;
      }
      case 'print': {
        const dye = settings.crosstalk / 255;
        const red = r;
        r += (g - b) * dye * .36;
        g += (b - red) * dye * .34;
        b += (red - r * .35 - g * .65) * dye * .59;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const stress = smoothMask(.30, .95, max - min);
        const edge = Math.max(smoothMask(.73, 1, max), 1 - smoothMask(0, .19, min));
        level = limit(y + settings.density / 100 * (y - .5) * y * (1 - y) * 2.5, 0, 1);
        chroma = 1 - settings.gamut / 100 * stress * edge * .54;
        break;
      }
    }
    pixels[p] = limit((level + (r - y) * chroma) * 255, 0, 255);
    pixels[p + 1] = limit((level + (g - y) * chroma) * 255, 0, 255);
    pixels[p + 2] = limit((level + (b - y) * chroma) * 255, 0, 255);
  }
}
