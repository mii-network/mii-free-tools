'use strict';

const finishingDefaults = { detail: 0, bloom: 0, halation: 0, filmGrain: 0, lensShade: 0, grainSize: 25, grainResponse: 65 };
const finishingShader = [
  'uniform vec2 texel, spread;',
  'uniform vec3 optical;',
  'uniform vec2 textureMix;',
  'uniform float grainSeed;',
  'uniform vec2 grainStyle;',
  'float luminance(vec3 value) { return dot(value, vec3(0.2126, 0.7152, 0.0722)); }',
  'vec3 adjacent(vec2 delta) {',
  '  return (texture2D(picture, uv + vec2(delta.x, 0.0)).rgb + texture2D(picture, uv - vec2(delta.x, 0.0)).rgb',
  '       + texture2D(picture, uv + vec2(0.0, delta.y)).rgb + texture2D(picture, uv - vec2(0.0, delta.y)).rgb) * 0.25;',
  '}',
  'vec3 finishFrame(vec3 edited, vec3 original) {',
  '  if (optical.x > 0.0) edited += (original - adjacent(texel)) * optical.x * 0.85;',
  '  if (optical.y > 0.0 || optical.z > 0.0) {',
  '    float light = luminance(adjacent(spread));',
  '    float glow = max(0.0, light - 0.60) * optical.y * 1.25;',
  '    float rim = max(0.0, light - max(0.57, luminance(original))) * optical.z * 1.45;',
  '    edited += (1.0 - clamp(edited, 0.0, 1.0)) * (vec3(1.0, 0.91, 0.81) * glow + vec3(1.0, 0.23, 0.06) * rim);',
  '  }',
  '  vec2 edge = uv * 2.0 - 1.0;',
  '  edited *= 1.0 - max(0.0, (dot(edge, edge) - 0.24) / 1.76) * textureMix.y * 0.66;',
  '  if (textureMix.x > 0.0) {',
  '    vec2 seed = floor(gl_FragCoord.xy / max(1.0, spread.x / texel.x * grainStyle.x));',
  '    float noise = fract(sin(dot(seed, vec2(12.9898, 78.233)) + grainSeed) * 43758.5453) - 0.5;',
  '    float y = clamp(luminance(edited), 0.0, 1.0);',
  '    float mid = 4.0 * y * (1.0 - y);',
  '    edited += noise * textureMix.x * mix(1.0, mix(0.30, 1.28, mid), grainStyle.y) * 0.22;',
  '  }',
  '  return edited;',
  '}',
].join('\n');

function finishSoftwareFrame(graded, raw, width, height, firstX, effects, seed) {
  const { detail, bloom, halation, filmGrain, lensShade, grainResponse } = effects;
  const spatial = detail || bloom || halation;
  const radius = Math.max(2, Math.round(Math.min(width, height) * .012));
  const grainSize = Math.max(1, radius * effects.grainSize);
  const stride = width * 4;
  for (let y = 0; y < height; y++) {
    const dy = (y + .5) * 2 / height - 1;
    const above = Math.max(0, y - radius) * stride;
    const below = Math.min(height - 1, y + radius) * stride;
    const nearUpper = Math.max(0, y - 1) * stride;
    const nearLower = Math.min(height - 1, y + 1) * stride;
    const row = y * stride;
    for (let x = firstX; x < width; x++) {
      const index = row + x * 4;
      let glow = 0;
      let rim = 0;
      if (bloom || halation) {
        const left = row + Math.max(0, x - radius) * 4;
        const right = row + Math.min(width - 1, x + radius) * 4;
        const up = above + x * 4;
        const down = below + x * 4;
        const surrounded = rec709(
          raw[left] + raw[right] + raw[up] + raw[down],
          raw[left + 1] + raw[right + 1] + raw[up + 1] + raw[down + 1],
          raw[left + 2] + raw[right + 2] + raw[up + 2] + raw[down + 2],
        ) / 1020;
        glow = Math.max(0, surrounded - .60) * bloom * 1.25;
        rim = Math.max(0, surrounded - Math.max(.57, rec709(raw[index], raw[index + 1], raw[index + 2]) / 255)) * halation * 1.45;
      }
      const dx = (x + .5) * 2 / width - 1;
      const shade = 1 - Math.max(0, (dx * dx + dy * dy - .24) / 1.76) * lensShade * .66;
      let noise = 0;
      if (filmGrain) {
        const grainX = Math.floor(x / grainSize);
        const grainY = Math.floor(y / grainSize);
        const hash = Math.imul(grainX + 17, 374761393) ^ Math.imul(grainY + 31, 668265263) ^ Math.imul(seed, 1274126177);
        const luminance = limit(rec709(graded[index], graded[index + 1], graded[index + 2]) * shade / 255, 0, 1);
        const response = 1 + (.30 + .98 * 4 * luminance * (1 - luminance) - 1) * grainResponse;
        noise = ((Math.imul(hash ^ (hash >>> 13), 1274126177) >>> 24) / 255 - .5) * filmGrain * response * 56;
      }
      const left = row + Math.max(0, x - 1) * 4;
      const right = row + Math.min(width - 1, x + 1) * 4;
      for (let channel = 0; channel < 3; channel++) {
        const at = index + channel;
        let value = graded[at];
        if (detail) {
          const surround = (raw[left + channel] + raw[right + channel] +
            raw[nearUpper + x * 4 + channel] + raw[nearLower + x * 4 + channel]) * .25;
          value += (raw[at] - surround) * detail * .85;
        }
        if (spatial) {
          const tint = channel === 0 ? glow + rim : channel === 1 ? glow * .91 + rim * .23 : glow * .81 + rim * .06;
          value += (255 - limit(value, 0, 255)) * tint;
        }
        graded[at] = value * shade + noise;
      }
    }
  }
}
