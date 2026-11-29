const rows = [
  ['crimson-tube','Crimson Tube','focus','#fff0f3','#ff1857',0,0,38,0,0],
  ['ultraviolet-tube','Ultraviolet Tube','rise','#f7eaff','#a345ff',0,0,45,0,0],
  ['ice-tube','Ice Tube','glass','#edffff','#1fd4ff',0,0,36,0,0],
  ['acid-halo','Acid Halo','iris','#f5ffd9','#91ed18',0,0,44,0,14],
  ['ember-core','Ember Core','pulse','#fbdda4','#ff5d19',10,42,31,0,0],
  ['molten-gold','Molten Gold 3D','stamp','#ffe6a0','#c2730e',22,39,14,3,0],
  ['chrome-ice','Chrome Ice 3D','fold','#f1fbff','#6f9caf',16,51,7,5,0],
  ['crimson-block','Crimson Block 3D','press','#ffe6eb','#cf1747',25,43,11,3,0],
  ['cobalt-block','Cobalt Block 3D','drop','#ebf3ff','#405bce',24,58,7,2,0],
  ['plum-glass','Plum Glass 3D','glass','#fee9ff','#76389e',17,41,24,4,0],
  ['copper-plaque','Copper Plaque 3D','stagger','#ffd6bf','#b55732',19,32,7,4,0],
  ['graphite-emboss','Graphite Emboss','float','#d5dce2','#617687',13,127,0,4,0],
  ['rose-emboss','Rose Emboss','rise','#ffdbe5','#b44767',12,139,10,6,0],
  ['noir-outline','Noir Outline','blade','#10131a','#f3e6d9',0,0,0,13,0],
  ['ivory-keyline','Ivory Keyline','pull-left','#fff4e4','#b43e50',0,0,0,11,0],
  ['magenta-keyline','Magenta Keyline','pull-right','#fff1f6','#ed248c',4,45,14,10,0],
  ['prism-offset','Prism Offset','jitter','#fff3fa','#47dcff',0,0,12,0,31],
  ['vhs-trails','VHS Trails','stretch','#fff1fa','#72ffaa',0,0,8,0,44],
  ['split-plate','Split Plate','whip','#f8fcff','#9dd4ff',11,51,0,0,36],
  ['neon-extrude','Neon Extrude','swivel','#f8efff','#884dff',18,38,41,2,18],
  ['blue-flare','Blue Flare','arc-entry','#f4fcff','#428dff',3,51,45,0,10],
  ['paper-shadow','Paper Shadow','spring','#fff4df','#b18564',23,57,0,2,0],
  ['mint-glass','Mint Glass 3D','focus','#effff7','#3ebd8e',14,36,27,2,0],
  ['afterglow','Afterglow','pulse','#ffeaf8','#f34ca9',7,44,43,2,19],
];

export const emptyFinish = { tint:'#ff1757', depth:0, angle:45, glow:0, outline:0, echo:0 };
export const textLooks = rows.map(([id,name,motion,face,tint,depth,angle,glow,outline,echo]) => ({
  id, name, motion: motion === 'arc-entry' ? 'orbit' : motion, face,
  finish:{tint,depth,angle,glow,outline,echo},
  description: [
    depth ? 'layered depth' : '',
    glow ? 'glow' : '',
    outline ? 'outline' : '',
    echo ? 'color split' : '',
  ].filter(Boolean).join(' · '),
}));

export const colorSwatches = [
  '#fff4f1','#fff','#17111c','#ff1857','#ff5d19','#ffe6a0',
  '#91ed18','#3ebd8e','#1fd4ff','#405bce','#a345ff','#f34ca9',
].map(color => color === '#fff' ? '#ffffff' : color);

export const hexColor = (value, fallback) => /^#[\da-f]{6}$/i.test(value) ? value.toLowerCase() : fallback;

function blendHex(a,b,ratio) {
  const channels = n => [1,3,5].map(i => Number.parseInt(n.slice(i,i+2),16));
  const ac = channels(a), bc = channels(b);
  return '#' + ac.map((x,i) => Math.round(x + (bc[i] - x) * ratio).toString(16).padStart(2,'0')).join('');
}

export function textLayers(finish) {
  if (!finish) return [];
  const { tint,depth,angle,glow,outline,echo } = finish;
  const layers = [];
  if (glow) layers.push({ name:'Glow', role:'glow', color:tint,x:0,y:0, blur:.045+glow/260, opacity:Math.min(.96,.56+glow/160) });
  if (echo) {
    const offset = echo / 180;
    layers.push({ name:'Prism warm',role:'echo',color:blendHex(tint,'#ff1957',.74),x:-offset,y:offset*.15,opacity:.69 });
    layers.push({ name:'Prism cool',role:'echo',color:blendHex(tint,'#23dcff',.74),x:offset,y:-offset*.15,opacity:.69 });
  }
  if (depth) {
    const count = Math.min(8, Math.max(3,Math.ceil(depth/2.6)));
    const rad = angle * Math.PI / 180;
    for (let step = count; step > 0; step--) {
      const ratio = step / count;
      const delta = depth / 100 * ratio;
      layers.push({
        name:'Depth ' + step, role:'depth',
        color:blendHex(tint,'#0b0710',.26+.59*ratio),
        x:Math.cos(rad)*delta, y:Math.sin(rad)*delta, opacity:1,
      });
    }
  }
  if (outline) {
    const distance = outline / 200;
    // Editable offset copies approximate the outline in Alight Motion.
    for (let step = 0; step < 8; step++) {
      const angle = Math.PI * step / 4;
      layers.push({ name:'Outline ' + (step+1), role:'outline', color:tint,
        x:Math.cos(angle)*distance,y:Math.sin(angle)*distance,opacity:1 });
    }
  }
  return layers;
}

export function layerOffset(pass, pose, size) {
  const angle = pose.rotation * Math.PI / 180;
  const x = pass.x * size * pose.sx;
  const y = pass.y * size * pose.sy;
  return [x * Math.cos(angle) - y * Math.sin(angle),x * Math.sin(angle) + y * Math.cos(angle)];
}

function tintAlpha(color,opacity) {
  return color + Math.round(Math.min(1,opacity)*255).toString(16).padStart(2,'0');
}

export function glowShadows(tint,glow,energy=0) {
  if (!glow) return '';
  const power=Math.min(1,glow/80);
  const inner=.018+power*.046;
  const middle=.05+power*.15;
  const outer=.09+power*.42+energy*.20;
  return [
    '0 0 '+inner.toFixed(3)+'em '+tintAlpha(tint,.75+power*.25),
    '0 0 '+middle.toFixed(3)+'em '+tintAlpha(tint,.35+power*.55+energy*.25),
    '0 0 '+outer.toFixed(3)+'em '+tintAlpha(tint,.18+power*.45+energy*.25),
  ].join(', ');
}

export function textShadows(finish,energy = 0) {
  const shadows = textLayers(finish).filter(pass=>!['outline','glow'].includes(pass.role)).reverse().map(pass=>
    pass.x.toFixed(4)+'em '+pass.y.toFixed(4)+'em 0 '+tintAlpha(pass.color,pass.opacity));
  if (finish?.glow) shadows.push(glowShadows(finish.tint,finish.glow,energy));
  return shadows.join(', ');
}
