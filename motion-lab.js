import { catalog, formats, staticText, treatments } from './motion-presets.mjs?v=6';
import { afterEffectsPreset, alightPreset, cssPreset, typeStyles } from './motion-export.mjs?v=6';
import { activeAt, applyTransform, clamp, editLayerTiming, effectFor, frameTime,
  keyframeIndex, newLayer, poseAt, setKey, transformAt } from './motion-project.mjs?v=5';
import { emptyFinish, glowLooks, hexColor, textLooks } from './motion-looks.mjs?v=3';
import { layoutForText } from './motion-kinetic.mjs?v=3';
import { updateTextLayer,paintTextLayer } from './motion-kinetic-view.mjs?v=3';
import { installPickers } from './motion-picker.mjs?v=2';

const editor = document.querySelector('#motion-editor');
const field = (name) => editor.querySelector('#motion-' + name);
const canvas = field('canvas');
const stage = field('stage');
const textMeasure = document.createElement('canvas').getContext('2d');
const ruler = field('ruler');
const tracks = field('tracks');
const timeline = tracks.parentElement;
const grid = field('grid');
const playButton = field('play');
const seek = field('seek');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const history = [];
const future = [];
const resources = new Map();
const displays = new Map();
const finishNames = ['depth','angle','glow','outline','echo'];
let updatePickers = () => {};
const transformNames = ['x','y','scale','rotation','opacity'];
let id = 1;
const exampleLayer = newLayer(1,'text','HALLO WORLD',0,3);
exampleLayer.effect = { kind:'text',id:'caption-gate' };
let scene = { ratio:'16:9',length:3,fps:30,selected:1,layers:[exampleLayer] };
let kind = 'text';
let time = 1.4;
let playing = false;
let preview = null;
let raf = 0;
let started = 0;
let startedAt = 0;
let drag = null;
let renderController = null;
let mediaQueue = Promise.resolve();

const layerById = (layerId) => scene.layers.find(layer => layer.id === layerId);
const selected = () => layerById(scene.selected);
const numeric = (input,fallback) => input.value === '' || !Number.isFinite(Number(input.value))
  ? fallback : clamp(Number(input.value),Number(input.min),Number(input.max));
const shorten = (text) => text.trim().replace(/\s+/g,' ').slice(0,38) || 'Empty text';
const labelOf = (layer) => layer.type === 'text' ? shorten(layer.text) : layer.label;
const fmt = (v) => String(Number(v.toFixed(2)));
const isEditable = (element) => element?.matches('input,select,textarea,[contenteditable]');
const notify = (message = '') => { field('status').textContent = message; };

function setSelect(element, list) {
  element.replaceChildren(...list.map(([value,label]) => new Option(label,value)));
}

function remember() {
  history.push(structuredClone(scene));
  if (history.length > 32) history.shift();
  future.length = 0;
  pruneMedia();
}

function pruneMedia() {
  const refs = new Set([scene,...history,...future].flatMap(project => project.layers.map(layer => layer.asset)));
  for (const [asset,resource] of resources) if (!refs.has(asset)) {
    URL.revokeObjectURL(resource.url);
    resources.delete(asset);
  }
}

function edit(action) {
  stop();
  remember();
  action();
  refresh();
}

function travel(source,destination) {
  if (!source.length) return;
  stop();
  destination.push(structuredClone(scene));
  scene = source.pop();
  chooseCategory();
  notify();
  refresh();
}

function inLayer(layer) {
  return layer && time >= layer.start - .00001 && time <= layer.end + .00001;
}

function updateHistoryButtons() {
  field('undo').disabled = !history.length;
  field('redo').disabled = !future.length;
}

function createDisplay(layer) {
  const wrapper = document.createElement('div');
  wrapper.className = 'composition-layer';
  wrapper.dataset.layer = String(layer.id);
  const element = document.createElement(layer.type === 'text' ? 'span' : resources.get(layer.asset)?.type === 'video' ? 'video' : 'img');
  element.draggable = false;
  if (element.tagName === 'VIDEO') {
    element.muted = true;
    element.playsInline = true;
    element.preload = 'auto';
    element.addEventListener('loadedmetadata',() => syncVideo(layerById(layer.id),element,true));
  }
  if (element.tagName === 'IMG') element.alt = '';
  if (layer.type !== 'text') element.src = resources.get(layer.asset).url;
  wrapper.append(element);
  return { wrapper, element };
}

function renderLayers() {
  for (const [layerId,display] of displays) if (!layerById(layerId)) {
    if (display.element.tagName === 'VIDEO') { display.element.pause(); display.element.removeAttribute('src'); display.element.load(); }
    display.wrapper.remove();
    displays.delete(layerId);
  }
  for (const layer of scene.layers) {
    if (!displays.has(layer.id)) displays.set(layer.id,createDisplay(layer));
    const display = displays.get(layer.id);
    canvas.append(display.wrapper);
    if (layer.type === 'text') showText(display,layer,layer.text);
  }
}

function showText(display,layer,text) {
  const profile=effectFor(layer);
  updateTextLayer(display,layer,text,profile,typeStyles[layer.style],formats[scene.ratio],textMeasure);
  paintTextLayer(display,layer,time);
}

function syncVideo(layer,video,precise) {
  if (!layer || !Number.isFinite(video.duration) || video.duration <= 0) return;
  const next = Math.min(Math.max(0,time - layer.start),Math.max(0,video.duration - .01));
  const shouldPlay = playing && activeAt(layer,time) && time - layer.start < video.duration - .02;
  if (Math.abs(video.currentTime - next) > (precise ? .015 : .2)) video.currentTime = next;
  if (shouldPlay && video.paused) void video.play().catch(() => {});
  if (!shouldPlay && !video.paused) video.pause();
}

function updateBounds() {
  const active = selected();
  const display = active && displays.get(active.id);
  const bounds = field('bounds');
  bounds.hidden = !display || display.wrapper.hidden || playing || !field('inline-text').hidden;
  if (bounds.hidden) return;
  const a = stage.getBoundingClientRect();
  const b = display.element.getBoundingClientRect();
  const factor = stage.clientWidth / a.width;
  if (!Number.isFinite(factor)) return;
  bounds.style.left = (b.left - a.left) * factor + 'px';
  bounds.style.top = (b.top - a.top) * factor + 'px';
  bounds.style.width = b.width * factor + 'px';
  bounds.style.height = b.height * factor + 'px';
}

function paint(precise = false) {
  const size = Math.min(stage.clientWidth,stage.clientHeight);
  for (const layer of scene.layers) {
    const display = displays.get(layer.id);
    if (!display) continue;
    display.wrapper.hidden = !activeAt(layer,time);
    if (display.element.tagName === 'VIDEO') syncVideo(layer,display.element,precise);
    if (display.wrapper.hidden) continue;
    if (display.kinetic) paintTextLayer(display,layer,time);
    const p = poseAt(layer,time,scene.fps,playing);
    display.wrapper.style.transform = 'translate(' + p.x * size + 'px,' + p.y * size +
      'px) rotate(' + p.rotation + 'deg) scale(' + p.sx + ',' + p.sy + ')';
    display.wrapper.style.opacity = String(p.opacity);
    display.wrapper.style.filter = p.blur > 0 ? 'blur(' + p.blur * size + 'px)' : '';
  }
  updateBounds();
  seek.value = Math.round(time * scene.fps);
  updateRange(seek);
  const frame = Math.floor(time * scene.fps + .0001);
  const clock = [Math.floor(frame / scene.fps / 60),Math.floor(frame / scene.fps) % 60,frame % scene.fps]
    .map(v => String(v).padStart(2,'0')).join(':');
  field('time').value = clock;
  seek.setAttribute('aria-valuetext',time.toFixed(2) + ' seconds');
  timeline.style.setProperty('--playhead',time / scene.length * 100 + '%');
  updateKeyButton();
}

function stop() {
  cancelAnimationFrame(raf);
  playing = false;
  preview = null;
  playButton.textContent = '▶';
  playButton.setAttribute('aria-label','Play');
  paint(true);
  inspectTransform();
}

function tick(now) {
  const finish = preview?.end ?? scene.length;
  time = Math.min(finish, started + (now - startedAt) / 1000);
  if (time >= finish) {
    if (preview) time = preview.start + (preview.end - preview.start) * .5;
    stop();
    return;
  }
  paint();
  raf = requestAnimationFrame(tick);
}

function play(fromEffect = null) {
  cancelAnimationFrame(raf);
  preview = fromEffect;
  if (preview) time = preview.start;
  else if (time >= scene.length) time = 0;
  playing = true;
  playButton.textContent = 'Ⅱ';
  playButton.setAttribute('aria-label','Pause');
  started = time;
  startedAt = performance.now();
  paint(true);
  raf = requestAnimationFrame(tick);
}

function seekTo(at,snap = true) {
  if (playing) stop();
  time = clamp(snap ? frameTime(at,scene.fps) : at,0,scene.length);
  paint(true);
  inspectTransform();
}

function updateKeyButton() {
  const layer = selected();
  const key = field('key');
  const hasKey = layer && keyframeIndex(layer,time,scene.fps) >= 0;
  key.disabled = !inLayer(layer);
  key.setAttribute('aria-label',hasKey ? 'Remove transform keyframe' : 'Add transform keyframe');
  key.setAttribute('aria-pressed',String(Boolean(hasKey)));
  key.textContent = hasKey ? '◆ Key' : '◇ Key';
}

function addOrRemoveKey() {
  const layer = selected();
  if (!inLayer(layer)) return;
  edit(() => {
    const index = keyframeIndex(layer,time,scene.fps);
    if (index >= 0) {
      layer.transform = transformAt(layer,time);
      layer.keys.splice(index,1);
    } else setKey(layer,time,scene.fps,transformAt(layer,time));
  });
}

function node(name, className, text) {
  const result = document.createElement(name);
  if (className) result.className = className;
  if (text !== undefined) result.textContent = text;
  return result;
}

function updateClip(clip,layer) {
  clip.style.left = layer.start / scene.length * 100 + '%';
  clip.style.width = (layer.end - layer.start) / scene.length * 100 + '%';
}

function selectionRows() {
  for (const row of tracks.children) row.toggleAttribute('data-selected',Number(row.dataset.layer) === scene.selected);
}

function renderTimeline() {
  const intervals = scene.length > 20 ? 6 : scene.length > 6 ? 5 : 4;
  ruler.replaceChildren(...Array.from({length:intervals+1},(_,i) => node('span','',fmt(scene.length*i/intervals) + 's')));
  tracks.replaceChildren();
  for (const layer of [...scene.layers].reverse()) {
    const row = node('div','timeline-row');
    row.dataset.layer = String(layer.id);
    row.toggleAttribute('data-muted',!layer.visible);
    const box = node('div','timeline-label');
    const visibility = node('button','',layer.visible ? '◉' : '○');
    visibility.type = 'button';
    visibility.title = layer.visible ? 'Hide layer' : 'Show layer';
    visibility.setAttribute('aria-label',visibility.title + ' ' + labelOf(layer));
    visibility.addEventListener('click',() => edit(() => { layer.visible = !layer.visible; }));
    const name = node('button','',labelOf(layer));
    name.type = 'button';
    name.title = labelOf(layer);
    name.addEventListener('click',() => selectLayer(layer.id,true));
    box.append(visibility,name);
    const lane = node('div','timeline-lane');
    const clip = node('div','timeline-item');
    clip.dataset.type = layer.type;
    clip.title = labelOf(layer) + ' · ' + fmt(layer.start) + 's to ' + fmt(layer.end) + 's';
    updateClip(clip,layer);
    for (const part of ['left','move','right']) {
      const handle = node('span');
      handle.dataset.drag = part;
      clip.append(handle);
    }
    clip.addEventListener('pointerdown',(event) => startClipDrag(event,layer,lane,clip));
    for (const key of layer.keys) {
      const marker = node('button','timeline-marker');
      marker.type = 'button';
      marker.setAttribute('aria-label','Go to keyframe at ' + fmt(key.time) + ' seconds');
      marker.style.left = key.time / scene.length * 100 + '%';
      marker.title = fmt(key.time) + 's';
      marker.addEventListener('click',() => { selectLayer(layer.id); seekTo(key.time,false); });
      lane.append(marker);
    }
    lane.addEventListener('pointerdown',(event) => {
      if (event.target !== lane) return;
      selectLayer(layer.id);
      seekTo(pointerTime(event,lane));
    });
    lane.append(clip);
    row.append(box,lane);
    tracks.append(row);
  }
  if (!scene.layers.length) tracks.append(node('p','timeline-empty','Add a text or media layer.'));
  selectionRows();
}

function pointerTime(event,element) {
  const rect = element.getBoundingClientRect();
  return (event.clientX - rect.left) / rect.width * scene.length;
}

function startClipDrag(event,layer,lane,clip) {
  if (event.button !== 0 || !event.target.dataset.drag) return;
  event.preventDefault();
  stop();
  selectLayer(layer.id);
  const { start, end } = layer;
  const initial = { start, end, keys:structuredClone(layer.keys) };
  const x = event.clientX;
  const width = lane.getBoundingClientRect().width;
  const action = event.target.dataset.drag;
  const handle = event.target;
  handle.setPointerCapture(event.pointerId);
  let saved = false;
  function move(e) {
    if (!saved && Math.abs(e.clientX - x) < 3) return;
    if (!saved) { remember(); saved = true; }
    const delta = frameTime((e.clientX - x) * scene.length / width,scene.fps);
    const frame = Math.min(1 / scene.fps,(end-start)/2);
    if (action === 'move') {
      const offset = clamp(delta,-start,scene.length-end);
      layer.start = start+offset;
      layer.end = end+offset;
      layer.keys = initial.keys.map(key => ({ ...key,time:key.time+offset }));
    } else {
      layer.keys = initial.keys;
      if (action === 'left') editLayerTiming(layer,clamp(start+delta,0,end-frame),end,scene.length,frame);
      else editLayerTiming(layer,start,clamp(end+delta,start+frame,scene.length),scene.length,frame);
    }
    updateClip(clip,layer);
    paint();
    inspectTransform();
  }
  function endDrag() {
    handle.removeEventListener('pointermove',move);
    handle.removeEventListener('pointerup',endDrag);
    handle.removeEventListener('pointercancel',endDrag);
    if (saved) refresh();
    else seekTo(clamp(pointerTime(event,lane),layer.start,layer.end));
  }
  handle.addEventListener('pointermove',move);
  handle.addEventListener('pointerup',endDrag);
  handle.addEventListener('pointercancel',endDrag);
}

function inspectTransform() {
  const layer = selected();
  if (!layer) return;
  const transform = transformAt(layer,time);
  for (const name of transformNames) {
    const control = field(name);
    if (document.activeElement !== control) control.value = fmt(transform[name]);
  }
  field('in').value = fmt(layer.start);
  field('out').value = fmt(layer.end);
}

function updateRange(input) {
  const fraction = (Number(input.value)-Number(input.min)) / (Number(input.max)-Number(input.min));
  input.style.setProperty('--range-fill',Math.max(0,Math.min(100,fraction*100))+'%');
}
function fillFinish(name,finish) {
  const control = field(name);
  control.value = finish[name];
  field(name+'-value').value = control.value + (name === 'angle' ? '°' : '%');
  updateRange(control);
}

function renderInspector() {
  const layer = selected();
  const effect = layer && effectFor(layer);
  field('inspector-name').textContent = layer ? labelOf(layer) : 'No layer selected';
  field('type-controls').hidden = layer?.type !== 'text';
  field('finish-controls').hidden = layer?.type !== 'text';
  field('glow-controls').hidden = layer?.type !== 'text';
  field('transform-controls').hidden = !layer;
  field('trim-controls').hidden = !layer;
  field('edit-canvas').disabled = layer?.type !== 'text';
  const hasPreset = Boolean(effect || layer?.finish);
  for (const name of ['duplicate','delete']) field(name).disabled = !layer;
  for (const name of ['export-ae','export-am','copy']) field(name).disabled = !hasPreset;
  field('clear-effect').disabled = !effect;
  for (const name of ['treatment','strength']) field(name).disabled = !effect;
  const index = scene.layers.indexOf(layer);
  field('forward').disabled = !layer || index === scene.layers.length - 1;
  field('backward').disabled = index < 1;
  field('treatment').value = String(layer?.treatment ?? 0);
  field('strength').value = Math.round((layer?.strength ?? 1)*100);
  field('strength-value').value = field('strength').value + '%';
  updateRange(field('strength'));
  if (!layer) { updatePickers(); return; }
  field('word').value = layer.text;
  field('font').value = layer.style;
  field('color').value = layer.color;
  const finish = layer.finish ?? emptyFinish;
  field('tint').value = finish.tint;
  field('glowTint').value = finish.glowTint ?? finish.tint;
  for (const name of finishNames) fillFinish(name,finish);
  field('size').value = layer.size;
  field('easing').value = layer.easing;
  field('blur').checked = layer.blur;
  updatePickers();
  inspectTransform();
}

function chooseCategory() {
  const layer = selected();
  if (layer?.effect) kind = layer.effect.kind;
  else if (layer?.type === 'media' && kind !== 'shake') kind = 'zoom';
  else if (layer?.type === 'text') kind = 'text';
}

function renderEffects() {
  const layer = selected();
  const query = field('search').value.toLowerCase().trim();
  const list = field('presets');
  list.replaceChildren();
  const styling = kind === 'style' || kind === 'glow';
  const effects = kind === 'style' ? textLooks : kind === 'glow' ? glowLooks : catalog[kind];
  field('variation').hidden = styling;
  field('count').textContent = effects.length + ' presets';
  for (const option of editor.querySelectorAll('[data-motion-kind]')) {
    const category = option.dataset.motionKind;
    option.setAttribute('aria-pressed',String(category === kind));
    option.disabled = layer?.type === 'media' && !['zoom','shake'].includes(category);
  }
  for (const effect of effects) {
    if (query && ![effect.name,effect.description].some(s=>s.toLowerCase().includes(query))) continue;
    const button = node('button');
    button.type = 'button';
    button.title = effect.description;
    button.disabled = !layer;
    const finish = layer?.finish ?? emptyFinish;
    const matchesFinish = styling && Object.entries(effect.finish).every(([key,value])=>
      (finish[key] ?? finish.tint) === value);
    const active = kind === 'glow' && effect.finish.glow === 0 ? !finish.glow :
      kind === 'style' ? matchesFinish && effect.face === layer?.color :
      kind === 'glow' ? matchesFinish : layer?.effect?.id === effect.id;
    button.setAttribute('aria-pressed',String(active));
    const icon = node('span','effect-icon',kind === 'style' && effect.finish.depth ? '3D' :
      kind === 'glow' ? '✦' : kind === 'zoom' ? '↗' : kind === 'shake' ? '≋' : 'Aa');
    if (styling) {
      button.dataset.textLook = '';
      icon.style.color = effect.face;
      icon.style.backgroundColor = effect.face + '32';
    }
    icon.setAttribute('aria-hidden','true');
    button.append(icon,node('span','effect-label',effect.name));
    button.addEventListener('click',() => {
      edit(() => {
        if (styling) {
          const previous = layer.finish ?? emptyFinish;
          layer.finish = { ...previous,glowTint:previous.glowTint ?? previous.tint,...effect.finish };
          if (kind === 'style') layer.color = effect.face;
        } else {
          layer.effect = { kind:effect.kind,id:effect.id };
        }
      });
      if (styling) {
        if (!playing && layer.effect?.kind === 'text') seekTo(layer.start + (layer.end-layer.start)*.59);
      } else if (!reduced.matches) play(layer);
      else seekTo(layer.start + (layer.end-layer.start)*.5);
    });
    list.append(button);
  }
  if (!list.children.length) list.append(node('p','','No matching presets.'));
}

function refresh() {
  stage.dataset.ratio = scene.ratio;
  field('ratio').value = scene.ratio;
  field('duration').value = scene.length;
  field('fps').value = scene.fps;
  seek.max = Math.round(scene.length * scene.fps);
  time = Math.min(time,scene.length);
  renderLayers();
  renderTimeline();
  renderEffects();
  renderInspector();
  updateHistoryButtons();
  paint(true);
}

function selectLayer(layerId,reveal = false) {
  if (!layerById(layerId)) return;
  finishInline();
  if (scene.selected !== layerId) {
    scene.selected = layerId;
    chooseCategory();
    renderEffects();
    renderInspector();
    selectionRows();
  }
  const layer = selected();
  if (reveal && !inLayer(layer)) seekTo(layer.start + (layer.end-layer.start)/2);
  else paint();
}

function newId() { return ++id; }

function addText() {
  const layer = newLayer(newId(),'text','New text',0,scene.length);
  edit(() => { scene.layers.push(layer); scene.selected = layer.id; kind = 'text'; });
  if (!inLayer(layer)) seekTo(layer.start);
  beginInline();
}

function beginInline() {
  const layer = selected();
  if (layer?.type !== 'text') return;
  stop();
  if (!inLayer(layer)) seekTo(layer.start+(layer.end-layer.start)/2);
  const input = field('inline-text');
  input.value = layer.text;
  input.dataset.layer = String(layer.id);
  input.hidden = false;
  updateBounds();
  input.focus();
  input.select();
}

function finishInline(save = true) {
  const input = field('inline-text');
  if (input.hidden) return;
  const layer = layerById(Number(input.dataset.layer));
  input.hidden = true;
  if (save && layer && layer.text !== input.value) edit(() => { layer.text = input.value; });
  else updateBounds();
}

function bindInline() {
  const input = field('inline-text');
  input.addEventListener('blur',() => finishInline());
  input.addEventListener('keydown',(event) => {
    if (event.key === 'Escape' || (event.key === 'Enter' && (event.ctrlKey || event.metaKey))) {
      event.preventDefault();
      finishInline(event.key !== 'Escape');
      field('edit-canvas').focus();
    }
  });
  canvas.addEventListener('dblclick',(event) => {
    const element = event.target.closest('[data-layer]');
    if (!element) return;
    selectLayer(Number(element.dataset.layer));
    beginInline();
  });
}

canvas.addEventListener('pointerdown',(event) => {
  const element = event.target.closest('[data-layer]');
  if (!element || event.button !== 0 || renderController) return;
  stop();
  selectLayer(Number(element.dataset.layer));
  const layer = selected();
  const rect = stage.getBoundingClientRect();
  drag = { layer, x:event.clientX, y:event.clientY, pointer:event.pointerId,
    size:Math.min(rect.width,rect.height), from:transformAt(layer,time), saved:false };
  event.target.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove',(event) => {
  if (!drag || event.pointerId !== drag.pointer) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.saved && Math.hypot(dx,dy) < 3) return;
  if (!drag.saved) { remember(); drag.saved = true; }
  applyTransform(drag.layer,time,scene.fps,{
    x:clamp(drag.from.x+dx/drag.size*100,-200,200),
    y:clamp(drag.from.y+dy/drag.size*100,-200,200),
  });
  paint();
  inspectTransform();
});
function finishDrag() {
  const saved = drag?.saved;
  drag = null;
  if (saved) refresh();
}
canvas.addEventListener('pointerup',finishDrag);
canvas.addEventListener('pointercancel',finishDrag);

ruler.addEventListener('pointerdown',(event) => {
  if (event.button !== 0) return;
  ruler.setPointerCapture(event.pointerId);
  seekTo(pointerTime(event,ruler));
});
ruler.addEventListener('pointermove',(event) => {
  if (ruler.hasPointerCapture(event.pointerId)) seekTo(pointerTime(event,ruler));
});
playButton.addEventListener('click',() => playing ? stop() : play());
seek.addEventListener('input',() => seekTo(Number(seek.value) / scene.fps));
field('key').addEventListener('click',addOrRemoveKey);
field('add-text').addEventListener('click',addText);
field('edit-canvas').addEventListener('click',beginInline);
field('undo').addEventListener('click',() => travel(history,future));
field('redo').addEventListener('click',() => travel(future,history));
field('search').addEventListener('input',renderEffects);
field('clear-effect').addEventListener('click',() => { const layer = selected(); if (layer) edit(() => { layer.effect = null; }); });

for (const button of editor.querySelectorAll('[data-motion-kind]')) {
  button.addEventListener('click',() => { kind = button.dataset.motionKind; field('search').value = ''; renderEffects(); });
}
for (const button of editor.querySelectorAll('[data-motion-panel]')) {
  button.addEventListener('click',() => {
    grid.dataset.panel = button.dataset.motionPanel;
    for (const item of editor.querySelectorAll('[data-motion-panel]')) item.setAttribute('aria-pressed',String(item === button));
  });
}

for (const [id, delta] of [['forward',1],['backward',-1]]) {
  field(id).addEventListener('click',() => edit(() => {
    const layer = selected();
    const from = scene.layers.indexOf(layer);
    scene.layers.splice(from,1);
    scene.layers.splice(from+delta,0,layer);
  }));
}
field('duplicate').addEventListener('click',() => {
  if (!selected()) return;
  edit(() => {
    const copy = structuredClone(selected());
    copy.id = newId();
    const index = scene.layers.indexOf(selected());
    scene.layers.splice(index + 1,0,copy);
    scene.selected = copy.id;
  });
});
function deleteLayer() {
  if (!selected()) return;
  edit(() => {
    scene.layers = scene.layers.filter(layer => layer.id !== scene.selected);
    scene.selected = scene.layers.at(-1)?.id ?? null;
    chooseCategory();
  });
}
field('delete').addEventListener('click',deleteLayer);

for (const prop of transformNames) {
  const input = field(prop);
  input.addEventListener('change',() => {
    const layer = selected();
    if (!layer) return;
    const value = numeric(input,transformAt(layer,time)[prop]);
    edit(() => applyTransform(layer,time,scene.fps,{ [prop]:value }));
  });
}

const layerControls = [
  ['word','text',input => input.value],['size','size',(input,layer) => numeric(input,layer.size)],
  ['font','style',input => input.value],['color','color',input => input.value],
  ['blur','blur',input => input.checked],['easing','easing',input => input.value],
  ['treatment','treatment',input => Number(input.value)],['strength','strength',input => Number(input.value)/100],
];
for (const [name,prop,parse] of layerControls) {
  const input = field(name);
  input.addEventListener('change',() => {
    const layer = selected();
    if (!layer) return;
    const value = parse(input,layer);
    if (layer[prop] === value) return;
    edit(() => { layer[prop] = value; });
    if (['treatment','strength'].includes(name) && !reduced.matches) play(layer);
  });
}
field('strength').addEventListener('input',() => {
  field('strength-value').value = field('strength').value + '%';
  updateRange(field('strength'));
});
for (const name of ['tint','glowTint',...finishNames]) {
  const control = field(name);
  const isTint = name === 'tint' || name === 'glowTint';
  control.addEventListener('change',()=>{
    const layer = selected();
    if (layer?.type !== 'text') return;
    const previous = layer.finish ?? emptyFinish;
    const value = isTint ? hexColor(control.value,previous[name] ?? previous.tint) : Number(control.value);
    if (previous[name] === value) return;
    edit(()=>{ layer.finish = { ...previous,[name]:value }; });
  });
  if (!isTint) control.addEventListener('input',()=>{
    field(name+'-value').value = control.value+(name === 'angle' ? '°' : '%');
    updateRange(control);
  });
}
field('word').addEventListener('input',() => {
  const display = displays.get(scene.selected);
  const layer=selected();
  if (display && layer?.type==='text') { showText(display,layer,field('word').value); updateBounds(); }
});

for (const part of ['in','out']) {
  const input = field(part);
  input.addEventListener('change',() => {
    const layer = selected();
    if (!layer) return;
    const minimum = Math.min(1 / scene.fps,(layer.end-layer.start)/2);
    const next = numeric(input,part === 'in' ? layer.start : layer.end);
    const start = part === 'in' ? Math.min(next,layer.end-minimum) : layer.start;
    const end = part === 'out' ? next : layer.end;
    edit(() => editLayerTiming(layer,start,end,scene.length,minimum));
  });
}
field('ratio').addEventListener('change',() => {
  const next = field('ratio').value;
  if (formats[next]) edit(() => { scene.ratio = next; });
});
field('fps').addEventListener('change',() => {
  const next = Number(field('fps').value);
  if ([24,30,60].includes(next)) edit(() => { scene.fps = next; });
});
field('duration').addEventListener('change',() => {
  const next = numeric(field('duration'),scene.length);
  const prev = scene.length;
  if (prev === next) return;
  edit(() => {
    scene.length = next;
    for (const layer of scene.layers) {
      if (layer.end === prev && next > prev && layer.type === 'text') layer.end = next;
      if (layer.end > next) editLayerTiming(layer,layer.start,layer.end,next,1/scene.fps);
    }
  });
});

function mediaType(file) {
  if (/^image\/(png|jpeg|webp)$/.test(file.type) || (!file.type && /\.(png|jpe?g|webp)$/i.test(file.name))) return 'image';
  if (/^video\/(mp4|webm|quicktime)$/.test(file.type) || (!file.type && /\.(mp4|mov|webm)$/i.test(file.name))) return 'video';
  return null;
}
function decodeMedia(file,type) {
  const url = URL.createObjectURL(file);
  const element = document.createElement(type === 'image' ? 'img' : 'video');
  return new Promise((resolve,reject) => {
    const timer = setTimeout(() => fail(),12000);
    const clean = () => {
      clearTimeout(timer);
      element.removeEventListener('error',fail);
      element.removeEventListener(type === 'image' ? 'load' : 'loadedmetadata',done);
    };
    const done = () => {
      clean();
      const duration = element.duration;
      element.removeAttribute('src');
      if (type === 'video') element.load();
      resolve({ url,type,duration });
    };
    function fail() {
      clean();
      element.removeAttribute('src');
      if (type === 'video') element.load();
      URL.revokeObjectURL(url);
      reject(new Error('Unsupported media.'));
    }
    element.addEventListener('error',fail,{once:true});
    element.addEventListener(type === 'image' ? 'load' : 'loadedmetadata',done,{once:true});
    if (type === 'video') element.preload = 'metadata';
    element.src = url;
  });
}
async function importMedia(files) {
  const added = [];
  let skipped = 0;
  for (const file of files) {
    const type = mediaType(file);
    if (!type) { skipped++; continue; }
    try { added.push([file,await decodeMedia(file,type)]); } catch { skipped++; }
  }
  if (added.length) edit(() => {
    for (const [file,resource] of added) {
      const asset = newId();
      resources.set(asset,resource);
      const exact = Number.isFinite(resource.duration) ? clamp(resource.duration,1/scene.fps,scene.length) : scene.length;
      const layer = newLayer(newId(),'media',file.name,0,exact);
      layer.asset = asset;
      scene.layers.unshift(layer);
      scene.selected = layer.id;
    }
    chooseCategory();
  });
  notify(skipped ? skipped + ' file(s) could not be opened.' : '');
}
field('use-media').addEventListener('click',() => field('media-file').click());
field('media-file').addEventListener('change',() => {
  const files = [...field('media-file').files];
  field('media-file').value = '';
  mediaQueue = mediaQueue.then(() => importMedia(files)).catch(() => notify('Media could not be imported.'));
});

function saveBlob(blob,name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}

function presetContext() {
  const layer = selected();
  const profile = layer && (effectFor(layer) ?? (layer.finish ? staticText : null));
  if (!profile) return null;
  return [profile,{
    treatment:treatments[layer.treatment], duration:layer.end-layer.start,
    strength:layer.strength, blur:layer.blur, text:layer.text, style:layer.style, size:layer.size, color:layer.color,
    ratio:scene.ratio,fps:scene.fps,isText:layer.type === 'text',finish:layer.finish,
    layout:profile.kinetic ? layoutForText(layer.text,profile.kinetic,typeStyles[layer.style],
      layer.size,...formats[scene.ratio],textMeasure) : null,
  }];
}

function closeExport() { field('export-menu').open = false; }
for (const [action,format,generate] of [['export-ae','jsx',afterEffectsPreset],['export-am','xml',alightPreset]]) {
  field(action).addEventListener('click',() => {
    const args = presetContext();
    if (!args) return;
    saveBlob(new Blob([generate(...args)],{type:format === 'xml' ? 'application/xml' : 'text/plain'}),
      'mii-' + args[0].id + '-' + args[1].treatment.name.toLowerCase() + '.' + format);
    closeExport();
    notify('Selected preset exported.');
  });
}
field('copy').addEventListener('click',async () => {
  const args = presetContext();
  if (!args) return;
  const css = cssPreset(...args);
  closeExport();
  try { await navigator.clipboard.writeText(css); notify('Preset CSS copied.'); }
  catch {
    const buffer = field('copy-buffer');
    buffer.value = css;
    buffer.hidden = false;
    buffer.focus();
    buffer.select();
    notify('Select and copy the generated CSS.');
  }
});
for (const [name,format] of [['export-png','png'],['export-video','video']]) {
  field(name).addEventListener('click',() => void exportComposition(format));
}
field('render-cancel').addEventListener('click',() => renderController?.abort());

async function exportComposition(format) {
  if (renderController) return;
  if (!scene.layers.some(layer => layer.visible)) { notify('Add a visible layer before exporting.'); return; }
  closeExport();
  stop();
  finishInline();
  notify();
  const controller = new AbortController();
  renderController = controller;
  const project = structuredClone(scene);
  const assets = new Map(resources);
  const bar = field('render-progress');
  field('render-label').textContent = format === 'png' ? 'Saving frame' : 'Rendering video';
  field('render-meter').value = 0;
  bar.hidden = false;
  grid.inert = true;
  editor.querySelector('.composition-tools').inert = true;
  try {
    const rendering = await import('./motion-render.mjs?v=5');
    const result = await rendering.renderComposition(project,assets,format,time,controller.signal,
      fraction => { field('render-meter').value = fraction; });
    saveBlob(result.blob,'mii-composition.' + result.extension);
    notify('Composition exported.');
  } catch (error) {
    notify(controller.signal.aborted ? 'Export cancelled.' : error.message || 'Export failed.');
  } finally {
    renderController = null;
    bar.hidden = true;
    grid.inert = false;
    editor.querySelector('.composition-tools').inert = false;
  }
}

document.addEventListener('keydown',(event) => {
  if (editor.hidden || isEditable(event.target) || renderController || !editor.contains(document.activeElement) && document.activeElement !== document.body) return;
  if (event.code === 'Space' && !event.target?.closest('button,summary,a')) { event.preventDefault(); playing ? stop() : play(); }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    if (event.shiftKey) travel(future,history);
    else travel(history,future);
  }
  if (event.key === 'Delete' && selected()) { event.preventDefault(); deleteLayer(); }
});

setSelect(field('treatment'),treatments.map((option,i) => [i,option.name]));
setSelect(field('font'),Object.entries(typeStyles).map(([value,style]) => [value,style.name]));
updatePickers = installPickers(editor);
bindInline();
new ResizeObserver(() => { if (!editor.hidden) paint(); }).observe(stage);
document.addEventListener('visibilitychange',() => {
  if (document.hidden) { if (playing) stop(); renderController?.abort(); }
});
window.addEventListener('pagehide',() => { if (playing) stop(); renderController?.abort(); });
refresh();

export function enterEditor() { paint(true); }
export function leaveEditor() { stop(); finishInline(); field('picker').close(); renderController?.abort(); }

