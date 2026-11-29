import { catalog, motionFrame, treatments } from './motion-presets.mjs?v=6';

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const defaultTransform = () => ({ x: 0, y: 0, scale: 100, rotation: 0, opacity: 100 });

export function newLayer(id, type, label, start, end) {
  return {
    id, type, label, start, end,
    text: type === 'text' ? label : '',
    style: 'sans', size: 18, color: '#fff4f1',
    transform: defaultTransform(), keys: [], easing: 'smooth',
    effect: null, finish: null, treatment: 0, strength: 1, blur: true, visible: true,
  };
}

export function effectFor(layer) {
  if (!layer.effect) return null;
  return catalog[layer.effect.kind]?.find((effect) => effect.id === layer.effect.id) ?? null;
}

export function editLayerTiming(layer, start, end, length, frame) {
  start = clamp(start, 0, length - frame);
  end = clamp(end, start + frame, length);
  layer.start = start;
  layer.end = end;
  layer.keys = layer.keys.filter((key) => key.time >= start && key.time <= end);
}

export const frameTime = (at, fps) => Math.round(at * fps) / fps;
const mix = (a, b, t) => a + (b - a) * t;

export function transformAt(layer, at) {
  if (!layer.keys.length) return { ...layer.transform };
  const index = layer.keys.findIndex((key) => key.time >= at);
  if (index === 0) return { ...layer.keys[0].transform };
  if (index === -1) return { ...layer.keys.at(-1).transform };
  const from = layer.keys[index - 1];
  const to = layer.keys[index];
  const progress = (at - from.time) / (to.time - from.time);
  const weight = layer.easing === 'smooth' ? progress * progress * (3 - 2 * progress) : progress;
  return Object.fromEntries(Object.entries(from.transform).map(([name,value]) => [name,mix(value,to.transform[name],weight)]));
}

export function keyframeIndex(layer, at, fps) {
  return layer.keys.findIndex((key) => Math.abs(key.time - at) < .25 / fps);
}

export function setKey(layer, at, fps, values) {
  const time = clamp(frameTime(at, fps), layer.start, layer.end);
  const index = keyframeIndex(layer,time,fps);
  const key = { time, transform: { ...transformAt(layer,time), ...values } };
  if (index >= 0) layer.keys.splice(index,1,key);
  else layer.keys.push(key);
  layer.keys.sort((a,b) => a.time - b.time);
}

export function applyTransform(layer, at, fps, changes) {
  if (layer.keys.length) setKey(layer,at,fps,changes);
  else Object.assign(layer.transform,changes);
}

export function poseAt(layer, at, fps, motionBlur = false) {
  const transform = transformAt(layer,at);
  const profile = effectFor(layer);
  const length = layer.end - layer.start;
  const progress = clamp((at - layer.start) / length,0,1);
  const motion = profile ? motionFrame(profile,progress,treatments[layer.treatment],layer.strength) : [0,0,1,1,0,1];
  let blur = 0;
  if (motionBlur && layer.blur) {
    const previous = transformAt(layer,at - 1 / fps);
    const prior = profile ? motionFrame(profile,progress - 1 / (fps * length),treatments[layer.treatment],layer.strength) : motion;
    const speed = Math.hypot((transform.x - previous.x) / 100 + motion[0] - prior[0],
      (transform.y - previous.y) / 100 + motion[1] - prior[1]) +
      Math.abs((transform.scale - previous.scale) / 100 + motion[2] - prior[2]) * .12 +
      Math.abs(transform.rotation - previous.rotation + motion[4] - prior[4]) * .003;
    blur = speed > .005 ? Math.min(.012,speed * .26) : 0;
  }
  return {
    x: transform.x / 100 + motion[0],
    y: transform.y / 100 + motion[1],
    sx: transform.scale / 100 * motion[2],
    sy: transform.scale / 100 * motion[3],
    rotation: transform.rotation + motion[4],
    opacity: transform.opacity / 100 * motion[5],
    blur,
  };
}

export function activeAt(layer, time) {
  return layer.visible && time >= layer.start - .00001 && time <= layer.end + .00001;
}

