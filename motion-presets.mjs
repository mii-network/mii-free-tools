import { kineticPresets } from './motion-kinetic.mjs?v=3';
import { editShake,editZoom } from './motion-edit-presets.mjs?v=1';

const text = [
  ['rise', 'Velvet Rise', 'A low lift with a long, soft settle.', [[0,0,.15,.93,.96,0,0],[.62,0,-.008,1.012,1.008,0,1],[1,0,0,1,1,0,1]]],
  ['drop', 'Soft Drop', 'Drops into place with a restrained rebound.', [[0,0,-.17,1.03,.95,0,0],[.63,0,.015,1.025,.97,0,1],[1,0,0,1,1,0,1]]],
  ['pull-left', 'Side Pull', 'A left-to-right pull with a sharp release.', [[0,-.27,0,1.15,1,0,0],[.45,-.035,0,1.08,1,0,1],[1,0,0,1,1,0,1]]],
  ['pull-right', 'Reverse Pull', 'A right-to-left pull with a soft landing.', [[0,.27,0,1.13,1,0,0],[.55,.018,0,1.04,1,0,1],[1,0,0,1,1,0,1]]],
  ['iris', 'Iris', 'Scales from a pin to a centered word.', [[0,0,0,.08,.08,0,0],[.57,0,0,1.075,1.075,0,1],[1,0,0,1,1,0,1]]],
  ['press', 'Press Cut', 'A large word snaps into a smaller frame.', [[0,0,0,1.7,1.52,0,0],[.43,0,0,.94,.97,0,1],[.72,0,0,1.022,1.014,0,1],[1,0,0,1,1,0,1]]],
  ['fold', 'Hinge Fold', 'An angled, thin silhouette unfolds upright.', [[0,-.065,.025,.16,1.08,-14,0],[.54,.01,0,1.035,1,1.6,1],[1,0,0,1,1,0,1]]],
  ['blade', 'Blade Wipe', 'A compressed horizontal cut expands into view.', [[0,0,-.06,1.24,.025,0,0],[.58,0,-.006,1.03,1.025,0,1],[1,0,0,1,1,0,1]]],
  ['stamp', 'Heavy Stamp', 'A fast descent hits, compresses, and settles.', [[0,0,-.23,1.27,1.37,-4,0],[.32,0,.016,1.15,.81,1,1],[.53,0,-.012,.98,1.06,-.4,1],[1,0,0,1,1,0,1]]],
  ['spring', 'Tension Spring', 'An elastic entry with two smaller echoes.', [[0,0,.06,.57,.64,0,0],[.4,0,-.028,1.16,.88,0,1],[.63,0,.008,.95,1.052,0,1],[.81,0,-.003,1.02,.98,0,1],[1,0,0,1,1,0,1]]],
  ['whip', 'Diagonal Whip', 'A fast diagonal entry unwinds into alignment.', [[0,-.20,.18,.91,1.14,-24,0],[.49,.016,-.018,1.08,.98,3,1],[1,0,0,1,1,0,1]]],
  ['orbit', 'Arc Entry', 'A shallow curved path with a late settle.', [[0,.21,-.11,.76,.76,18,0],[.38,.072,-.13,.88,.88,8,.8],[.72,-.017,-.035,1.02,1.02,-2,1],[1,0,0,1,1,0,1]]],
  ['jitter', 'Signal Jitter', 'Two sharp registration faults resolve at center.', [[0,-.12,.014,1.19,.92,4,0],[.24,.089,-.012,.94,1.07,-2,1],[.42,-.033,.014,1.09,.97,1,.68],[.58,.019,0,.98,1,0,1],[1,0,0,1,1,0,1]]],
  ['focus', 'Focus In', 'A quiet, almost stationary dissolve with an optical push.', [[0,0,0,1.11,1.11,0,0],[.44,0,0,1.04,1.04,0,.38],[1,0,0,1,1,0,1]]],
  ['glass', 'Glass Drift', 'A slow counter-rotation follows a short diagonal push.', [[0,.08,.10,.94,.94,7,0],[.54,.016,.017,1.008,1.008,1.5,.91],[1,0,0,1,1,0,1]]],
  ['stagger', 'Double Take', 'A short pause splits the entrance into two beats.', [[0,-.19,0,.88,1.08,0,0],[.33,-.075,0,.96,1,0,.83],[.52,-.07,0,.96,1,0,.83],[.77,.018,0,1.034,1,0,1],[1,0,0,1,1,0,1]]],
  ['swivel', 'Spindle', 'Rotates into place with one low-amplitude counter swing.', [[0,-.04,.045,.59,.59,-58,0],[.65,0,-.008,1.053,1.053,7,1],[1,0,0,1,1,0,1]]],
  ['stretch', 'Long Exposure', 'A wide streak tightens while its weight returns.', [[0,-.12,0,2.1,.32,0,0],[.48,-.02,0,1.23,.87,0,.94],[1,0,0,1,1,0,1]]],
  ['float', 'Suspended', 'A light, slightly asymmetric settling motion.', [[0,.054,-.024,.82,.82,-5,0],[.37,-.018,-.047,.97,.97,2,.65],[.78,-.008,.009,1.016,1.016,-.8,1],[1,0,0,1,1,0,1]]],
  ['pulse', 'Double Pulse', 'Two quick scale beats with different weights.', [[0,0,0,.69,.69,0,0],[.24,0,0,1.19,1.19,0,1],[.45,0,0,.92,.92,0,1],[.66,0,0,1.075,1.075,0,1],[1,0,0,1,1,0,1]]],
];

const zoom = [
  ['dolly-in','Dolly In','Smooth forward zoom with a slow finish.', [[0,0,0,1],[.26,0,0,1.018],[1,0,0,1.31]]],
  ['dolly-out','Dolly Out','A controlled pullback that starts close.', [[0,0,0,1.38],[.46,0,0,1.16],[1,0,0,1]]],
  ['punch-in','Punch In','Sharp acceleration just before the midpoint.', [[0,0,0,1],[.37,0,0,1.024],[.57,0,0,1.49],[.72,0,0,1.39],[1,0,0,1.41]]],
  ['snap-back','Snap Back','A tight start followed by a quick reverse.', [[0,0,0,1.48],[.37,0,0,1.46],[.55,0,0,1.06],[.72,0,0,1.13],[1,0,0,1.08]]],
  ['push-hold','Push & Hold','Pushes in early and holds the new crop.', [[0,0,0,1],[.42,0,0,1.35],[1,0,0,1.35]]],
  ['pulse-zoom','Zoom Pulse','Push and pull on a single accent.', [[0,0,0,1],[.28,0,0,1.05],[.49,0,0,1.42],[.77,0,0,1.08],[1,0,0,1]]],
  ['double-push','Double Push','Two forward accents with a brief release between.', [[0,0,0,1],[.28,0,0,1.2],[.46,0,0,1.12],[.72,0,0,1.42],[1,0,0,1.35]]],
  ['corner-push','Corner Push','Tracks toward a point off-center while moving in.', [[0,0,0,1],[.45,-.028,.025,1.135],[1,-.096,.064,1.39]]],
  ['drift-out','Drift Out','A pullback with a restrained horizontal drift.', [[0,-.09,-.04,1.43],[.5,-.035,-.022,1.22],[1,0,0,1]]],
  ['orbit-zoom','Roll Push','A slight camera roll eases out as the crop tightens.', [[0,0,0,1.06,1.8],[.39,-.039,.023,1.22,-2.6],[.76,-.024,.013,1.39,.9],[1,-.012,0,1.43,0]]],
];

const shake = [
  ['handheld','Handheld','Low-amplitude motion with a natural second axis.', 2.8,.034,.023,1.1,.3,0],
  ['horizontal','Horizontal Hit','Fast side-to-side movement with minimal lift.', 5,.075,.006,1.3,2.9,0],
  ['vertical','Vertical Hit','A compact vertical impact with little roll.', 5.8,.009,.074,1.0,3.2,0],
  ['diagonal','Diagonal Hit','A strong diagonal impact that settles quickly.', 4.4,.064,.054,2.2,3,0],
  ['roll','Roll Shock','Leads with camera rotation and a small offset.', 4.8,.024,.018,6,2.6,0],
  ['rumble','Rumble','Fast, short movement held across the main beat.', 9.1,.031,.043,2,.6,0],
  ['double','Double Impact','Two separated shakes with a quiet gap.', 5.2,.071,.057,3.1,2,1],
  ['stutter','Stutter','Three abrupt bursts with different strengths.', 7.1,.062,.039,2.7,2,2],
  ['recoil','Recoil','One strong jump followed by a longer decay.', 3.3,.045,.068,3.6,5.2,0],
  ['micro','Micro Shake','Fine vibration while holding a tight crop.', 11.4,.012,.014,.6,.7,0],
];

export const treatments = [
  ['Balanced',1,1,1], ['Fine',.48,.78,1.25], ['Soft',.70,.68,.72],
  ['Long',.85,1.45,.78], ['Snap',1.12,.66,1.22], ['Heavy',1.55,.84,.86],
  ['Tight',.72,.55,1.35], ['Elastic',1.27,1.15,1.38],
  ['Slow',1.06,1.7,.57], ['Extreme',1.75,.72,1.48],
].map(([name, gain, timing, frequency]) => ({ name, gain, timing, frequency }));

export const catalog = Object.fromEntries(Object.entries({ text, zoom, shake }).map(([kind, rows]) => [
  kind, rows.map(([id, name, description, ...source]) => ({ id, name, description, kind, source })),
]));

export const formats = { '9:16': [1080,1920], '16:9': [1920,1080], '1:1': [1080,1080] };
catalog.text.unshift(...kineticPresets);
for (const [kind,rows] of [['zoom',editZoom],['shake',editShake]]) {
  catalog[kind].unshift(...rows.map(([id,name,description,keys])=>({id,name,kind,description,keys})));
}
export const staticText = { id:'custom-fx', name:'Custom Text FX', kind:'text', source:[] };
const still = [0,0,1,1,0,1];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const ease = (u) => u * u * (3 - 2 * u);
const lerp = (a,b,t) => a + (b - a) * t;

function readKeys(rows, progress, interpolate) {
  const index = rows.findIndex(([time]) => time >= progress);
  if (index <= 0) return rows[index === 0 ? 0 : rows.length - 1].slice(1);
  const [start, ...a] = rows[index - 1];
  const [end, ...b] = rows[index];
  const t = interpolate(clamp((progress - start) / (end - start), 0, 1));
  return a.map((value, i) => lerp(value, b[i] ?? value, t));
}

export function motionFrame(profile, t, treatment, strength) {
  if (profile.id === staticText.id || profile.kinetic) return still;
  t = clamp(t, 0, 1);
  const amount = treatment.gain * strength;
  if (profile.kind === 'text') {
    const entry = .28 * treatment.timing;
    const exit = .20 * treatment.timing;
    let values = still;
    if (t < entry) values = readKeys(profile.source[0], t / entry, ease);
    else if (t > 1 - exit) {
      const u = ease((t - 1 + exit) / exit);
      const [, x, y, , , r] = profile.source[0][0];
      values = [x * -.33 * u, (y ? -y * .42 : -.045) * u, 1 - .045 * u, 1 - .045 * u, r * -.19 * u, 1 - u];
    }
    const [x,y,sx,sy,r,alpha] = values;
    return [x * amount,y * amount,Math.max(.01,1 + (sx - 1) * amount),Math.max(.01,1 + (sy - 1) * amount),r * amount,alpha];
  }
  if (profile.kind === 'zoom') {
    const exponent = 1 / treatment.timing;
    const phase = t < .5 ? .5 * Math.pow(t * 2, exponent) : 1 - .5 * Math.pow((1 - t) * 2, exponent);
    const rows = (profile.keys ?? profile.source[0]).map(([time,x,y,scale,roll = 0]) => [time,x,y,scale,roll]);
    const interpolation = u => lerp(u,ease(u),clamp(1.48 - treatment.frequency,.14,.9));
    const [x,y,scale,roll] = readKeys(rows,phase,interpolation);
    const zoomFactor = 1 + (scale - 1) * amount;
    return [x * amount,y * amount,zoomFactor,zoomFactor,roll * amount,1];
  }

  if (profile.keys) {
    const exponent = 1 / treatment.timing;
    const phase = t < .5 ? .5 * Math.pow(t * 2, exponent) : 1 - .5 * Math.pow((1 - t) * 2, exponent);
    const [x,y,roll] = readKeys(profile.keys,phase,u=>lerp(u,ease(u),clamp(1.55-treatment.frequency,.22,.92)));
    const dx=x*amount, dy=y*amount, rotation=roll*amount;
    const scale=1+2.2*Math.max(Math.abs(dx),Math.abs(dy))+.032*Math.abs(rotation);
    return [dx,dy,scale,scale,rotation,1];
  }

  const [frequency,x,y,roll,decay,pattern] = profile.source;
  const pulses = pattern === 1 ? [[.12,.44,1],[.57,.38,.72]] : pattern === 2
    ? [[.10,.21,.68],[.37,.21,1],[.66,.25,.54]] : [[.04,.96,1]];
  let envelope = 0;
  for (const [start, span, peak] of pulses) {
    const u = (t - start) / Math.min(1 - start, span * treatment.timing);
    if (u > 0 && u < 1) envelope += peak * ease(Math.min(1,u * 13)) * Math.pow(1 - u,decay);
  }
  const phase = t * frequency * treatment.frequency * Math.PI * 2;
  const dx = x * (Math.sin(phase) + .23 * Math.sin(phase * 1.71)) * envelope * amount;
  const dy = y * Math.sin(phase * 1.24 + .7) * envelope * amount;
  const rotation = roll * Math.sin(phase * .87 - .4) * envelope * amount;
  const scale = 1 + (2.2 * Math.max(Math.abs(dx),Math.abs(dy)) + .016 * Math.abs(rotation));
  return [dx,dy,scale,scale,rotation,1];
}

export function sampleMotion(profile, options, fps = options.fps) {
  const frameCount = Math.ceil(options.duration * fps);
  return Array.from({ length: frameCount + 1 }, (_, frame) => {
    const time = options.duration * frame / frameCount;
    return [time, ...motionFrame(profile, time / options.duration, options.treatment, options.strength)];
  });
}

