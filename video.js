'use strict';

const videoEditor = document.getElementById('video-editor');
const el = (id) => videoEditor.querySelector('#' + id);
const video = el('source-video');
const canvas = el('video-preview');
const viewer = el('video-frame');
const seek = el('seek');
const compare = el('video-compare');
const status = el('video-status');
const input = el('video-file');
const lutSize = 33;
const exportQualities = {
  720: { longEdge: 1280, bitrate: 14_000_000, codecs: ['avc1.42001f'] },
  1080: { longEdge: 1920, bitrate: 28_000_000, codecs: ['avc1.640028', 'avc1.420028'] },
  2160: { longEdge: 3840, bitrate: 60_000_000, codecs: ['avc1.640033', 'avc1.4d0033', 'avc1.420033'] },
};
const defaults = {
  ...masterDefaults,
  exposure: 0, brightness: 0, contrast: 0, blacks: 0, shadows: 0, highlights: 0, whites: 0,
  saturation: 0, temperature: 0, tint: 0, fade: 0, vignette: 0, grain: 0,
  shadowHue: 220, shadowTint: 0, highlightHue: 40, highlightTint: 0, balance: 0,
};
const controls = {
  'video-tone': [
    ['exposure', 'EXPOSURE', -20, 20, ' EV'], ['contrast', 'CONTRAST', -55, 55],
    ['blacks', 'BLACKS', -60, 60], ['shadows', 'SHADOWS', -60, 60],
    ['highlights', 'HIGHLIGHTS', -60, 60], ['whites', 'WHITES', -60, 60], ['fade', 'FADE', 0, 100],
  ],
  'video-balance': [
    ['saturation', 'SATURATION', -100, 75], ['temperature', 'TEMPERATURE', -60, 60],
    ['tint', 'TINT', -60, 60],
  ],
  'video-detail': [['detail', 'EDGE SHARPNESS', 0, 100]],
  'video-glow': [['bloom', 'SOFT BLOOM', 0, 100], ['halation', 'FILM HALATION', 0, 100]],
  'video-grain': [['filmGrain', 'GRAIN AMOUNT', 0, 100], ['grainSize', 'GRAIN SIZE', 0, 100],
    ['grainResponse', 'MIDTONE EMPHASIS', 0, 100]],
  'video-lens': [['lensShade', 'EDGE DARKENING', 0, 100]],
  'video-split': [
    ['shadowHue', 'SHADOW HUE', 0, 359, '°'], ['shadowTint', 'SHADOW INTENSITY', 0, 100],
    ['highlightHue', 'HIGHLIGHT HUE', 0, 359, '°'], ['highlightTint', 'HIGHLIGHT INTENSITY', 0, 100],
    ['balance', 'BALANCE', -85, 85],
  ],
};
let grade = { ...defaults };
let finishing = { ...finishingDefaults };
let activeFinishing = finishing;
let exportJob;
let audio;
let resolution = 720;
const emptyChannels = () => Object.fromEntries(colorChannels.map(([key]) => [key, { hue: 0, saturation: 0, lightness: 0 }]));
let channels = emptyChannels();
let selectedLook = 'Original';
const allPresets = { ...signatureCollections, ...masterCollections, ...videoPresets };
let family = Object.keys(allPresets)[0];
let layerLevels = defaultLayerLevels();
const layerSliders = new Map();
let activeChannel = 'R';
let intensity = 100;
const hslControls = new Map();
let renderer;
let source;
let openToken = 0;
let previewFrame = 0;
let playbackFrame = 0;
let lutDirty = true;
const sliders = new Map();

function notify(message) {
  status.textContent = message;
}

function currentStages() {
  return colorStages(defaults, grade, channels, layerLevels, intensity);
}

function cubeText(data, size) {
  const rows = ['TITLE "MII VIDEO CC"', 'LUT_3D_SIZE ' + size, 'DOMAIN_MIN 0.0 0.0 0.0', 'DOMAIN_MAX 1.0 1.0 1.0'];
  for (let i = 0; i < data.length; i += 4) {
    rows.push([data[i], data[i + 1], data[i + 2]].map((value) => (value / 255).toFixed(6)).join(' '));
  }
  return rows.join('\n') + '\n';
}

function createRenderer(target) {
  const gl = target.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  function shader(type, text) {
    const result = gl.createShader(type);
    gl.shaderSource(result, text);
    gl.compileShader(result);
    if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) throw Error('The video grading shader did not compile.');
    return result;
  }
  const vertex = shader(gl.VERTEX_SHADER, [
    'attribute vec2 position;',
    'varying vec2 uv;',
    'void main() { uv = position * 0.5 + 0.5; gl_Position = vec4(position, 0.0, 1.0); }',
  ].join('\n'));
  const fragment = shader(gl.FRAGMENT_SHADER, [
    'precision highp float;',
    'varying vec2 uv;',
    'uniform sampler2D picture, lut;',
    'uniform float split, cubeSize;',
    finishingShader,
    'void main() {',
    '  vec3 pixel = texture2D(picture, uv).rgb;',
    '  if (uv.x < split) { gl_FragColor = vec4(pixel, 1.0); return; }',
    '  vec3 index = pixel * (cubeSize - 1.0);',
    '  float z = floor(index.b);',
    '  float x = (index.r + 0.5) / cubeSize;',
    '  float y = (z * cubeSize + index.g + 0.5) / (cubeSize * cubeSize);',
    '  float next = min(z + 1.0, cubeSize - 1.0) * cubeSize;',
    '  float nextY = (next + index.g + 0.5) / (cubeSize * cubeSize);',
    '  vec3 color = mix(texture2D(lut, vec2(x,y)).rgb, texture2D(lut, vec2(x,nextY)).rgb, fract(index.b));',
    '  gl_FragColor = vec4(finishFrame(color, pixel), 1.0);',
    '}',
  ].join('\n'));
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('The video renderer could not start.');
  gl.useProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  const points = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, points);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const attribute = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
  function texture(unit, name) {
    const handle = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, handle);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
    return handle;
  }
  const picture = texture(0, 'picture');
  const lut = texture(1, 'lut');
  const splitUniform = gl.getUniformLocation(program, 'split');
  const texelUniform = gl.getUniformLocation(program, 'texel');
  const spreadUniform = gl.getUniformLocation(program, 'spread');
  const opticalUniform = gl.getUniformLocation(program, 'optical');
  const textureUniform = gl.getUniformLocation(program, 'textureMix');
  const noiseUniform = gl.getUniformLocation(program, 'grainSeed');
  const grainUniform = gl.getUniformLocation(program, 'grainStyle');
  gl.uniform1f(gl.getUniformLocation(program, 'cubeSize'), lutSize);
  const [maxWidth, maxHeight] = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  const maxBuffer = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);
  return {
    supportsSize(width, height) {
      return !gl.isContextLost() && width <= Math.min(maxWidth, maxBuffer) && height <= Math.min(maxHeight, maxBuffer);
    },
    loadLut(pixels) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, lut);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, lutSize, lutSize * lutSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(pixels.buffer));
    },
    draw(videoSource, split, effects, seed) {
      if (gl.isContextLost()) throw Error('The graphics context was interrupted.');
      if (gl.drawingBufferWidth !== target.width || gl.drawingBufferHeight !== target.height) {
        throw Error('The device could not render at this resolution. Choose a smaller export size.');
      }
      gl.viewport(0, 0, target.width, target.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, picture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, videoSource);
      gl.uniform1f(splitUniform, split);
      const radius = Math.max(2, Math.round(Math.min(target.width, target.height) * .012));
      gl.uniform2f(texelUniform, 1 / target.width, 1 / target.height);
      gl.uniform2f(spreadUniform, radius / target.width, radius / target.height);
      gl.uniform3f(opticalUniform, effects.detail, effects.bloom, effects.halation);
      gl.uniform2f(textureUniform, effects.filmGrain, effects.lensShade);
      gl.uniform1f(noiseUniform, seed % 307);
      gl.uniform2f(grainUniform, effects.grainSize, effects.grainResponse);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

function createSoftwareRenderer(target) {
  const context = target.getContext('2d', { alpha: false, willReadFrequently: true });
  if (!context) throw Error('This browser could not start the video preview.');
  const row = lutSize * 4;
  const plane = lutSize * row;
  const coordinates = Array.from({ length: 256 }, (_, value) => {
    const scaled = value * (lutSize - 1) / 255;
    const lower = Math.min(lutSize - 2, Math.floor(scaled));
    return [lower, scaled - lower];
  });
  const mix = (a, b, weight) => a + (b - a) * weight;
  let table;
  return {
    software: true,
    loadLut(pixels) { table = pixels; },
    draw(videoSource, split, effects, seed) {
      const { width, height } = target;
      context.drawImage(videoSource, 0, 0, width, height);
      const x = Math.round(width * split);
      if (x >= width) return;
      const hasFinishing = Boolean(effects.detail || effects.bloom || effects.halation || effects.filmGrain || effects.lensShade);
      const graded = context.getImageData(hasFinishing ? 0 : x, 0, hasFinishing ? width : width - x, height);
      const data = graded.data;
      const raw = effects.detail || effects.bloom || effects.halation ? data.slice() : data;
      for (let i = 0; i < data.length; i += 4) {
        if (hasFinishing && i / 4 % width < x) continue;
        const red = coordinates[data[i]];
        const green = coordinates[data[i + 1]];
        const blue = coordinates[data[i + 2]];
        const first = red[0] * 4 + green[0] * row + blue[0] * plane;
        for (let channel = 0; channel < 3; channel++) {
          const corner = first + channel;
          const lowNear = mix(table[corner], table[corner + 4], red[1]);
          const lowFar = mix(table[corner + row], table[corner + row + 4], red[1]);
          const highNear = mix(table[corner + plane], table[corner + plane + 4], red[1]);
          const highFar = mix(table[corner + plane + row], table[corner + plane + row + 4], red[1]);
          data[i + channel] = mix(mix(lowNear, lowFar, green[1]), mix(highNear, highFar, green[1]), blue[1]);
        }
      }
      if (hasFinishing) {
        finishSoftwareFrame(data, raw, width, height, x, effects, seed);
        context.putImageData(graded, 0, 0, x, 0, width - x, height);
      } else {
        context.putImageData(graded, x, 0);
      }
    },
  };
}

function videoSize(width, height, shortEdge, longEdge, upscale = false) {
  const fit = Math.min(shortEdge / Math.min(width, height), longEdge / Math.max(width, height));
  const scale = upscale ? fit : Math.min(1, fit);
  const even = (value) => Math.max(2, Math.floor(value * scale / 2) * 2);
  return [even(width), even(height)];
}

function resizeOutput(shortEdge, longEdge, upscale = false) {
  const [width, height] = videoSize(video.videoWidth, video.videoHeight, shortEdge, longEdge, upscale);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  viewer.style.setProperty('--photo-aspect', width / height);
}

function resizePreview() {
  if (renderer?.software) resizeOutput(360, 640);
  else resizeOutput(510, 900);
}

function draw() {
  if (!source || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
  if (!renderer) {
    renderer = createRenderer(canvas) || createSoftwareRenderer(canvas);
    if (!exportJob) resizePreview();
    updateExportSupport();
  }
  if (lutDirty) {
    renderer.loadLut(new Uint8ClampedArray(layeredLut(currentStages(), lutSize)));
    lutDirty = false;
  }
  renderer.draw(video, exportJob ? 0 : Number(compare.value) / 100, activeFinishing, Math.floor(video.currentTime * 24));
  if (exportJob?.outputContext) {
    const { outputContext, width, height } = exportJob;
    outputContext.drawImage(canvas, 0, 0, width, height);
  }
}

function drawSoon() {
  if (previewFrame || !source) return;
  previewFrame = requestAnimationFrame(() => {
    previewFrame = 0;
    try { draw(); } catch (error) { failGraphics(error); }
  });
}

function failGraphics(error) {
  video.pause();
  if (exportJob) finishExport(error.message);
  else notify(error.message);
}

function updateTimeline() {
  seek.value = Math.min(video.currentTime, video.duration || 0);
  el('timestamp').textContent = timeText(Number(seek.value));
  styleRange(seek);
  if (exportJob) el('progress').value = video.currentTime / video.duration * 100;
}

function timeText(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function pump() {
  if (playbackFrame || video.paused || video.ended) return;
  const next = () => {
    playbackFrame = 0;
    try {
      draw();
      updateTimeline();
      pump();
    } catch (error) {
      failGraphics(error);
    }
  };
  playbackFrame = video.requestVideoFrameCallback ? video.requestVideoFrameCallback(next) : requestAnimationFrame(next);
}

function cancelPump() {
  if (!playbackFrame) return;
  if (video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(playbackFrame);
  else cancelAnimationFrame(playbackFrame);
  playbackFrame = 0;
}

function updateSplit() {
  viewer.style.setProperty('--split', compare.value + '%');
  compare.setAttribute('aria-valuetext', compare.value + '% original');
  viewer.classList.toggle('edge-start', compare.value < 8);
  viewer.classList.toggle('edge-end', compare.value > 92);
  drawSoon();
}
compare.addEventListener('input', updateSplit);
video.addEventListener('play', () => { el('play').textContent = 'PAUSE'; pump(); });
video.addEventListener('pause', () => { el('play').textContent = 'PLAY'; cancelPump(); });
video.addEventListener('seeked', () => { updateTimeline(); drawSoon(); });
video.addEventListener('timeupdate', updateTimeline);
video.addEventListener('ended', () => {
  cancelPump();
  updateTimeline();
  if (exportJob) finishExport();
});
video.addEventListener('error', () => {
  if (exportJob) {
    finishExport('Export stopped because the clip could not be read.');
  } else if (source) {
    releaseSource();
    notify('This browser could not read the clip. Try an MP4 with H.264 video.');
  }
});
seek.addEventListener('input', () => {
  video.currentTime = Number(seek.value);
  styleRange(seek);
});
el('play').addEventListener('click', async () => {
  if (!source || exportJob) return;
  try {
    if (video.paused) {
      if (audio) await audio.context.resume();
      await video.play();
    } else video.pause();
  } catch {
    notify('Could not play this video in this browser.');
  }
});

function releaseSource() {
  if (!source) return;
  const url = source.url;
  source = null;
  video.pause();
  cancelPump();
  video.removeAttribute('src');
  video.load();
  URL.revokeObjectURL(url);
  videoEditor.classList.remove('has-photo');
  viewer.hidden = true;
  el('playback').hidden = true;
  el('choose-video').hidden = false;
  el('change-video').hidden = true;
  el('clip-name').textContent = 'PREVIEW';
  el('clip-info').textContent = '';
  el('download-jump').hidden = true;
  updateExportSupport();
}

function openVideo(file) {
  if (!file || exportJob) return;
  if (!/\.(mp4|mov|webm)$/i.test(file.name) || !file.size) {
    notify('Choose an MP4, MOV, or WebM video.');
    return;
  }
  const token = ++openToken;
  releaseSource();
  source = { name: file.name, file, url: URL.createObjectURL(file) };
  notify('Opening video…');
  video.onloadeddata = () => {
    if (!source || token !== openToken) return;
    if (!video.videoWidth || !Number.isFinite(video.duration)) {
      releaseSource();
      notify('Choose a locally saved video with a finite duration.');
      return;
    }
    resizePreview();
    el('clip-name').textContent = file.name;
    el('clip-info').textContent = video.videoWidth + ' × ' + video.videoHeight + ' PX · ' + timeText(video.duration);
    seek.max = video.duration;
    updateTimeline();
    viewer.hidden = false;
    el('playback').hidden = false;
    el('choose-video').hidden = true;
    el('change-video').hidden = false;
    el('download-jump').hidden = false;
    videoEditor.classList.add('has-photo');
    notify('');
    updateExportSupport();
    drawSoon();
  };
  video.src = source.url;
  video.load();
}

el('choose-video').addEventListener('click', () => input.click());
el('change-video').addEventListener('click', () => input.click());
input.addEventListener('change', () => {
  openVideo(input.files[0]);
  input.value = '';
});

function syncControls() {
  for (const [key, { slider, output, unit }] of sliders) {
    const value = finishing[key] ?? grade[key];
    slider.value = value;
    styleRange(slider);
    output.value = (key === 'exposure' ? (value / 10).toFixed(1) : value) + unit;
  }
  for (const button of el('video-looks').children) {
    button.setAttribute('aria-pressed', String(button.dataset.look === selectedLook));
  }
}

for (const [id, fields] of Object.entries(masterControls)) controls['video-' + id] = fields;
for (const { id, label, group = 'video-' + id } of ccLayers) {
  const fieldset = el(group);
  const panel = document.createElement('details');
  const heading = document.createElement('summary');
  heading.textContent = label;
  fieldset.before(panel);
  panel.append(heading, fieldset);
}
for (const [target, fields] of Object.entries(controls)) {
  for (const [key, name, min, max, unit = ''] of fields) {
    const label = document.createElement('label');
    const output = document.createElement('output');
    const slider = document.createElement('input');
    slider.id = 'video-control-' + key;
    slider.type = 'range';
    slider.min = min;
    slider.max = max;
    label.htmlFor = slider.id;
    label.append(name, output);
    el(target).append(label, slider);
    sliders.set(key, { slider, output, unit });
    slider.addEventListener('input', () => {
      const settings = key in finishingDefaults ? finishing : grade;
      settings[key] = Number(slider.value);
      selectedLook = '';
      syncControls();
      refreshGrade();
    });
  }
}

function styleRange(slider) {
  const min = Number(slider.min || 0);
  const max = Number(slider.max || 100);
  slider.style.setProperty('--range-fill', (Number(slider.value) - min) / (max - min) * 100 + '%');
}

function refreshGrade() {
  activeFinishing = spatialStages(finishing, layerLevels, intensity);
  activeFinishing.grainSize = finishing.grainSize / 100;
  activeFinishing.grainResponse = finishing.grainResponse / 100;
  lutDirty = true;
  drawSoon();
}

function applyPreset(name, options) {
  selectedLook = name;
  const { finishing: lookFinishing, hues = videoPresetChannels[name], ...lookGrade } = options;
  layerLevels = defaultLayerLevels();
  syncLayerControls();
  grade = { ...defaults, ...lookGrade };
  finishing = { ...finishingDefaults, ...lookFinishing };
  channels = { ...emptyChannels(), ...hues };
  // Each preset remains immutable when its HSL settings are adjusted.
  for (const key of Object.keys(channels)) channels[key] = { ...channels[key] };
  if (name === 'Original') {
    intensity = 100;
    el('look-strength').value = 100;
    updateStrength();
  }
  syncControls();
  syncHsl();
  refreshGrade();
}

function previewPalette(options, name) {
  const data = new Uint8ClampedArray([
    28, 31, 41, 255, 61, 91, 155, 255, 47, 122, 104, 255,
    175, 66, 70, 255, 213, 150, 109, 255, 229, 185, 96, 255,
    199, 161, 206, 255, 238, 239, 233, 255,
  ]);
  const hues = options.hues || videoPresetChannels[name];
  const paletteChannels = hues ? { ...emptyChannels(), ...hues } : null;
  const stages = colorStages(defaults, { ...defaults, ...options }, paletteChannels, defaultLayerLevels(), 100);
  applyColorStages(data, data.length / 4, 1, stages);
  const colors = [];
  for (let i = 0; i < data.length; i += 4) colors.push('rgb(' + data[i] + ',' + data[i + 1] + ',' + data[i + 2] + ')');
  return 'linear-gradient(105deg,' + colors.join(',') + ')';
}

function showLooks() {
  el('video-looks').replaceChildren();
  for (const [name, options] of Object.entries(allPresets[family])) {
    const button = document.createElement('button');
    const palette = document.createElement('span');
    palette.className = 'preset-swatch';
    palette.setAttribute('aria-hidden', 'true');
    palette.style.setProperty('--palette', previewPalette(options, name));
    button.type = 'button';
    button.dataset.look = name;
    button.setAttribute('aria-pressed', String(name === selectedLook));
    button.append(palette, name);
    button.addEventListener('click', () => applyPreset(name, options));
    el('video-looks').append(button);
  }
}

for (const name of Object.keys(allPresets)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = name;
  button.setAttribute('aria-pressed', String(name === family));
  button.addEventListener('click', () => {
    family = name;
    for (const option of el('look-families').children) option.setAttribute('aria-pressed', String(option === button));
    showLooks();
  });
  el('look-families').append(button);
}

function syncHsl() {
  for (const [key, { slider, output }] of hslControls) {
    slider.value = channels[activeChannel][key];
    styleRange(slider);
    output.value = slider.value + (key === 'hue' ? '°' : '%');
  }
}

for (const [key, color] of colorChannels) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = key;
  button.setAttribute('aria-label', { R: 'Red', Y: 'Yellow', G: 'Green', C: 'Cyan', B: 'Blue', M: 'Magenta' }[key]);
  button.setAttribute('aria-pressed', String(key === activeChannel));
  button.style.setProperty('--swatch', color);
  button.addEventListener('click', () => {
    activeChannel = key;
    for (const option of el('video-channels').children) option.setAttribute('aria-pressed', String(option === button));
    syncHsl();
  });
  el('video-channels').append(button);
}

for (const [key, caption, range] of [['hue', 'HUE SHIFT', 180], ['saturation', 'COLOR SATURATION', 100], ['lightness', 'COLOR LIGHTNESS', 100]]) {
  const label = document.createElement('label');
  const slider = document.createElement('input');
  const output = document.createElement('output');
  slider.id = 'video-hsl-' + key;
  slider.type = 'range';
  slider.min = -range;
  slider.max = range;
  label.htmlFor = slider.id;
  label.append(caption, output);
  el('video-hsl-sliders').append(label, slider);
  hslControls.set(key, { slider, output });
  slider.addEventListener('input', () => {
    channels[activeChannel][key] = Number(slider.value);
    selectedLook = '';
    syncHsl();
    syncControls();
    refreshGrade();
  });
}

function updateStrength() {
  intensity = Number(el('look-strength').value);
  el('look-strength-value').value = intensity + '%';
  styleRange(el('look-strength'));
  refreshGrade();
}
function syncLayerControls() {
  for (const [id, { slider, output }] of layerSliders) {
    slider.value = layerLevels[id];
    output.value = layerLevels[id] + '%';
    styleRange(slider);
  }
}

for (const { id, label } of ccLayers) {
  const row = document.createElement('div');
  row.className = 'layer-control';
  const caption = document.createElement('label');
  const output = document.createElement('output');
  const slider = document.createElement('input');
  slider.id = 'layer-' + id;
  slider.type = 'range';
  slider.min = '0';
  slider.max = '100';
  caption.htmlFor = slider.id;
  caption.append(label, output);
  row.append(caption, slider);
  el('video-layers').append(row);
  layerSliders.set(id, { slider, output });
  slider.addEventListener('input', () => {
    layerLevels[id] = Number(slider.value);
    selectedLook = '';
    syncLayerControls();
    syncControls();
    refreshGrade();
  });
}
syncLayerControls();

el('original-look').addEventListener('click', () => applyPreset('Original', {}));
el('look-strength').addEventListener('input', updateStrength);
showLooks();
syncControls();
syncHsl();
styleRange(seek);
updateStrength();
updateSplit();

const tabs = [...videoEditor.querySelectorAll('[data-video-panel]')];
function showPanel(name) {
  if (exportJob) return;
  for (const button of tabs) {
    const selected = button.dataset.videoPanel === name;
    button.setAttribute('aria-pressed', String(selected));
    el(button.dataset.videoPanel + '-panel').hidden = !selected;
  }
}
for (const button of tabs) button.addEventListener('click', () => showPanel(button.dataset.videoPanel));
el('download-jump').addEventListener('click', () => {
  showPanel('export');
  if (!el('export-mp4').disabled) el('export-mp4').focus();
  else el('export-panel').scrollIntoView({ block: 'nearest' });
});

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function exportName() {
  return 'mii-cc-' + (selectedLook || 'custom').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
}

el('export-lut').addEventListener('click', () => {
  const lut = layeredLut(currentStages(), lutSize);
  download(new Blob([cubeText(lut, lutSize)], { type: 'text/plain' }), exportName() + '.cube');
  notify('LUT downloaded. Open with Apply Color LUT in After Effects.');
});

el('export-aftereffects').addEventListener('click', () => {
  const stages = currentStages();
  const files = stages.map((stage) => [stage.name + '.cube', cubeText(layeredLut([stage], lutSize), lutSize)]);
  const notes = [
    'MII VIDEO CC — After Effects',
    'Extract the ZIP and add ten adjustment layers above your original clip.',
    'Add Apply Color LUT to each layer and load the matching numbered file.',
    'Place 01 just above the clip and continue in sequence with 10 on top.',
    'These LUTs expect SDR footage. Start at full layer opacity. Each LUT already includes its layer intensity.',
    'For spatial finishing, use the MII MP4 or add sharpening, glow, grain and vignette manually. MII settings:',
    ...Object.entries(activeFinishing).map(([key, value]) => key + ': ' + Math.round(value * 100) + '%'),
  ].join('\n') + '\n';
  files.push(['HOW-TO.txt', notes]);
  download(presetArchive(files), exportName() + '-after-effects.zip');
  notify('Ten-layer LUT pack downloaded. Layer order is in the ZIP.');
});

el('export-alight').addEventListener('click', () => {
  const xml = alightPresetXml(currentStages(), activeFinishing, selectedLook || 'Custom Grade', video.videoWidth, video.videoHeight, video.duration);
  download(new Blob([xml], { type: 'application/xml' }), exportName() + '.xml');
  notify('Preset downloaded. Import the XML into Alight Motion.');
});

function mp4Types(keepAudio, quality = resolution) {
  if (typeof MediaRecorder !== 'function' || typeof canvas.captureStream !== 'function') return [];
  const audioCodec = keepAudio ? ',mp4a.40.2' : '';
  return [...exportQualities[quality].codecs, 'avc1']
    .map((codec) => 'video/mp4;codecs=' + codec + audioCodec)
    .filter((type) => MediaRecorder.isTypeSupported(type));
}

function outputSize(quality) {
  return videoSize(video.videoWidth, video.videoHeight, quality,
    exportQualities[quality].longEdge, quality === 2160);
}

function needsCompatibilityRender(quality) {
  return quality !== 720 && !renderer?.supportsSize?.(...outputSize(quality));
}

function supportsFrameExport(quality) {
  return quality === 2160 && typeof VideoEncoder === 'function' && typeof VideoDecoder === 'function';
}

function canExport(quality, keepAudio) {
  if (supportsFrameExport(quality)) return true;
  if (quality === 2160 && needsCompatibilityRender(quality)) return false;
  return mp4Types(keepAudio, quality).length > 0;
}

let keepOriginalAudio = el('keep-audio').checked;

function updateExportSupport() {
  const canKeepAudio = supportsFrameExport(resolution) ||
    Boolean(mp4Types(true).length && (window.AudioContext || window.webkitAudioContext));
  const checkbox = el('keep-audio');
  checkbox.checked = canKeepAudio && keepOriginalAudio;
  checkbox.disabled = !canKeepAudio;
  for (const button of el('resolution').children) {
    const quality = Number(button.value);
    button.disabled = !canExport(quality, false) && !canExport(quality, true);
    button.setAttribute('aria-pressed', String(quality === resolution));
  }
  const ready = Boolean(source && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA);
  const supported = canExport(resolution, checkbox.checked);
  el('mp4-settings').disabled = !ready || Boolean(exportJob);
  el('export-mp4').disabled = !supported || video.duration > 180;
  const { bitrate } = exportQualities[resolution];
  el('mp4-bitrate').textContent = 'Video bitrate target: ' + bitrate / 1_000_000 + ' Mb/s';
  let note = 'MP4 with color grading and finishing';
  if (!ready) note = 'Open a video to get started.';
  else if (video.duration > 180) note = 'MP4 export supports clips up to three minutes.';
  else if (!supported) note = 'This browser does not support H.264 MP4 export for these settings.';
  else {
    const [width, height] = outputSize(resolution);
    note = width + ' × ' + height + ' PX · ' + (checkbox.checked ? 'MP4 · keep source audio' : 'MP4 without audio');
    if (supportsFrameExport(resolution)) note += ' · Frame-by-frame export';
    if (needsCompatibilityRender(resolution)) note += ' · Compatibility upscale from at most 720p';
  }
  el('mp4-info').textContent = note;
}

function prepareExportCanvas(job, quality) {
  const { longEdge } = exportQualities[quality];
  [job.width, job.height] = outputSize(quality);
  if (!needsCompatibilityRender(quality)) {
    resizeOutput(quality, longEdge, quality === 2160);
    try {
      draw();
      return canvas;
    } catch (error) {
      if (quality === 720) throw error;
    }
  }

  // Smaller grading surface on devices with limited graphics. The recorder still gets the chosen output size.
  const output = document.createElement('canvas');
  output.width = job.width;
  output.height = job.height;
  const context = output.getContext('2d', { alpha: false });
  if (!context) throw Error('The browser could not create the export canvas.');
  context.imageSmoothingQuality = 'medium';
  job.outputContext = context;
  job.compatibility = true;
  resizeOutput(720, exportQualities[720].longEdge);
  draw();
  return output;
}

for (const button of el('resolution').children) {
  button.addEventListener('click', () => {
    resolution = Number(button.value);
    updateExportSupport();
  });
}
el('keep-audio').addEventListener('change', (event) => {
  keepOriginalAudio = event.target.checked;
  updateExportSupport();
});
updateExportSupport();

async function getExportAudio() {
  if (!audio) {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    const context = new AudioEngine();
    const fromVideo = context.createMediaElementSource(video);
    const monitor = context.createGain();
    const recording = context.createMediaStreamDestination();
    fromVideo.connect(monitor);
    monitor.connect(context.destination);
    fromVideo.connect(recording);
    audio = { context, recording, monitor };
  }
  await audio.context.resume();
  return audio;
}

function setExportState(active) {
  el('encode-progress').hidden = !active;
  viewer.classList.toggle('encoding', active);
  for (const control of [
    el('change-video'), el('play'), seek, compare, el('export-lut'), el('export-aftereffects'), el('export-alight'), el('download-jump'), ...tabs,
  ]) control.disabled = active;
  updateExportSupport();
}

function finishExport(problem = '') {
  const job = exportJob;
  if (!job || job.stopping) return;
  job.stopping = true;
  job.error = problem;
  video.pause();
  if (job.offline) {
    if (job.conversion) void job.conversion.cancel().catch(() => {});
    return;
  }
  if (job.recorder && job.recorder.state !== 'inactive') job.recorder.stop();
  else completeExport(job);
}

function completeExport(job) {
  if (exportJob !== job) return;
  exportJob = null;
  for (const track of job.stream?.getTracks() || []) track.stop();
  if (job.outputContext) {
    job.outputContext.canvas.width = 1;
    job.outputContext = null;
  }
  if (audio) {
    audio.monitor.gain.value = 1;
    void audio.context.suspend().catch(() => {});
  }
  video.muted = job.wasMuted;
  setExportState(false);
  if (source && video.readyState >= HTMLMediaElement.HAVE_METADATA) {
    resizePreview();
    video.currentTime = job.time;
    drawSoon();
  }
  if (job.error || !job.chunks.length) {
    notify(job.error || 'The browser could not create the MP4.');
    return;
  }
  download(new Blob(job.chunks, { type: 'video/mp4' }), job.filename);
  const target = (job.recorder?.videoBitsPerSecond || job.bitrate) / 1_000_000;
  notify('Video downloaded · ' + job.width + ' × ' + job.height + ' PX' +
    (target ? ' · ' + Number(target.toFixed(1)) + ' Mb/s encoder target' : '') +
    (job.compatibility ? ' · Compatibility upscale' : ''));
}

function seekToStart() {
  if (video.currentTime === 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const seeked = () => {
      clearTimeout(timeout);
      resolve();
    };
    const timeout = setTimeout(() => {
      video.removeEventListener('seeked', seeked);
      reject(new Error('The clip could not return to the start.'));
    }, 5000);
    video.addEventListener('seeked', seeked, { once: true });
    video.currentTime = 0;
  });
}

async function exportFrames(job, file, keepAudio) {
  let input;
  let workCanvas;
  let outCanvas;
  try {
    const {
      AppendOnlyStreamTarget, BlobSource, Conversion, Input, MATROSKA, MP4, Mp4OutputFormat,
      Output, QTFF, WEBM, canEncodeVideo,
    } = await import('./vendor/mediabunny-1.66.4.mjs');
    if (job.stopping) return;
    const [width, height] = outputSize(2160);
    job.width = width;
    job.height = height;
    for (const bitrate of [exportQualities[2160].bitrate, 45_000_000, 35_000_000]) {
      if (await canEncodeVideo('avc', { width, height, bitrate, frameRate: 30 })) {
        job.bitrate = bitrate;
        break;
      }
    }
    if (job.stopping) return;
    if (!job.bitrate) throw Error('This browser does not support a 4K H.264 encoder.');

    workCanvas = document.createElement('canvas');
    let frameRenderer = null;
    try { frameRenderer = createRenderer(workCanvas); } catch {}
    if (!frameRenderer) {
      // A canvas with a failed WebGL context cannot also provide a 2D context.
      workCanvas = document.createElement('canvas');
      frameRenderer = createSoftwareRenderer(workCanvas);
    }
    job.compatibility = !frameRenderer.supportsSize?.(width, height);
    const [renderWidth, renderHeight] = job.compatibility ? outputSize(720) : [width, height];
    workCanvas.width = renderWidth;
    workCanvas.height = renderHeight;
    frameRenderer.loadLut(new Uint8ClampedArray(layeredLut(currentStages(), lutSize)));
    let outContext = null;
    if (job.compatibility) {
      outCanvas = document.createElement('canvas');
      outCanvas.width = width;
      outCanvas.height = height;
      outContext = outCanvas.getContext('2d', { alpha: false });
      if (!outContext) throw Error('The browser could not create the 4K export canvas.');
      outContext.imageSmoothingQuality = 'medium';
    }

    input = new Input({ formats: [MP4, QTFF, WEBM, MATROSKA], source: new BlobSource(file) });
    const target = new AppendOnlyStreamTarget(new WritableStream({
      write(bytes) { job.chunks.push(new Blob([bytes])); },
    }));
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'fragmented' }), target });
    const conversion = await Conversion.init({
      input, output, tracks: 'primary',
      video: {
        codec: 'avc', bitrate: job.bitrate, width: renderWidth, height: renderHeight, fit: 'fill',
        allowTransformationMetadata: false, frameRate: 30, keyFrameInterval: 2,
        processedWidth: width, processedHeight: height,
        process(sample) {
          frameRenderer.draw(sample.toCanvasImageSource(), 0, activeFinishing, Math.floor(sample.timestamp * 24));
          if (!outContext) return workCanvas;
          outContext.drawImage(workCanvas, 0, 0, width, height);
          return outCanvas;
        },
      },
      audio: keepAudio ? { codec: 'aac' } : { discard: true },
      tags: {},
    });
    job.conversion = conversion;
    if (job.stopping) {
      await conversion.cancel();
      return;
    }
    if (!conversion.isValid || !conversion.utilizedTracks.some(track => track.type === 'video')) {
      throw Error('This browser could not decode or export the source video at 4K.');
    }
    if (keepAudio && await input.getPrimaryAudioTrack() &&
        !conversion.utilizedTracks.some(track => track.type === 'audio')) {
      await conversion.cancel();
      throw Error('This audio format cannot be kept in 4K MP4 on this device.');
    }
    conversion.onProgress = (progress) => { el('progress').value = progress * 100; };
    await conversion.execute();
  } catch (error) {
    if (!job.stopping) job.error = error.message || '4K export failed.';
  } finally {
    input?.dispose();
    if (workCanvas) workCanvas.width = 1;
    if (outCanvas) outCanvas.width = 1;
    if (exportJob === job) completeExport(job);
  }
}

el('export-mp4').addEventListener('click', async () => {
  if (exportJob || !source || !renderer) return;
  const keep = el('keep-audio').checked;
  const quality = resolution;
  const types = mp4Types(keep);
  const offline = supportsFrameExport(quality);
  if (!canExport(quality, keep) || !Number.isFinite(video.duration) || video.duration > 180) return;
  const name = source.name.replace(/\.[^.]+$/, '') || 'mii-video';
  const job = { offline, chunks: [], filename: name + '-mii-cc.mp4', wasMuted: video.muted, time: video.currentTime };
  exportJob = job;
  setExportState(true);
  el('progress').value = 0;
  notify('Exporting on your device. Keep this page open.');
  video.pause();
  if (offline) {
    await exportFrames(job, source.file, keep);
    return;
  }
  try {
    const sound = keep ? await getExportAudio() : audio;
    if (exportJob !== job) return;
    if (sound) sound.monitor.gain.value = 0;
    video.muted = !keep;
    await seekToStart();
    if (exportJob !== job) return;
    const { bitrate } = exportQualities[quality];
    const output = prepareExportCanvas(job, quality);
    job.stream = output.captureStream(30);
    if (keep) job.stream.addTrack(sound.recording.stream.getAudioTracks()[0].clone());

    for (const mimeType of types) {
      try {
        const recorder = new MediaRecorder(job.stream, {
          mimeType,
          videoBitsPerSecond: bitrate,
          audioBitsPerSecond: 192_000,
        });
        recorder.start(1000);
        job.recorder = recorder;
        break;
      } catch {
        // Some devices advertise multiple AVC profiles but accept only one for this size.
      }
    }
    if (!job.recorder) throw Error('The browser could not start the MP4 encoder.');
    job.recorder.ondataavailable = (event) => { if (event.data.size) job.chunks.push(event.data); };
    job.recorder.onstop = () => completeExport(job);
    job.recorder.onerror = () => finishExport(quality === 2160
      ? 'The encoder stopped at 4K. Try 1080p or another browser.'
      : 'The browser could not encode the MP4.');
    job.stream.getVideoTracks()[0]?.requestFrame?.();
    await video.play();
  } catch (error) {
    if (exportJob === job) finishExport(quality === 2160
      ? 'The device could not export 4K. Try 1080p.'
      : error.message || 'Video export failed.');
  }
});

el('cancel-export').addEventListener('click', () => finishExport('Export canceled.'));
document.addEventListener('visibilitychange', () => {
  if (exportJob && !exportJob.offline && document.hidden) {
    finishExport('Export stopped because the page was moved to the background.');
  }
});

canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  failGraphics(new Error('The graphics context was interrupted.'));
});
canvas.addEventListener('webglcontextrestored', () => {
  renderer = null;
  refreshGrade();
});

export function leaveVideoEditor() {
  if (!exportJob) video.pause();
  else if (!exportJob.offline) finishExport('Export stopped when leaving Video CC.');
}
