const rows = [
  ['acid-halo','Acid Halo','#f5ffd9','#91ed18',0,0,0,14],
  ['ember-core','Ember Core','#fbdda4','#ff5d19',10,42,0,0],
  ['molten-gold','Molten Gold 3D','#ffe6a0','#c2730e',22,39,3,0],
  ['chrome-ice','Chrome Ice 3D','#f1fbff','#6f9caf',16,51,5,0],
  ['crimson-block','Crimson Block 3D','#ffe6eb','#cf1747',25,43,3,0],
  ['cobalt-block','Cobalt Block 3D','#ebf3ff','#405bce',24,58,2,0],
  ['plum-glass','Plum Glass 3D','#fee9ff','#76389e',17,41,4,0],
  ['copper-plaque','Copper Plaque 3D','#ffd6bf','#b55732',19,32,4,0],
  ['graphite-emboss','Graphite Emboss','#d5dce2','#617687',13,127,4,0],
  ['rose-emboss','Rose Emboss','#ffdbe5','#b44767',12,139,6,0],
  ['noir-outline','Noir Outline','#10131a','#f3e6d9',0,0,13,0],
  ['ivory-keyline','Ivory Keyline','#fff4e4','#b43e50',0,0,11,0],
  ['magenta-keyline','Magenta Keyline','#fff1f6','#ed248c',4,45,10,0],
  ['prism-offset','Prism Offset','#fff3fa','#47dcff',0,0,0,31],
  ['vhs-trails','VHS Trails','#fff1fa','#72ffaa',0,0,0,44],
  ['split-plate','Split Plate','#f8fcff','#9dd4ff',11,51,0,36],
  ['neon-extrude','Neon Extrude','#f8efff','#884dff',18,38,2,18],
  ['blue-flare','Blue Flare','#f4fcff','#428dff',3,51,0,10],
  ['paper-shadow','Paper Shadow','#fff4df','#b18564',23,57,2,0],
  ['mint-glass','Mint Glass 3D','#effff7','#3ebd8e',14,36,2,0],
  ['afterglow','Afterglow','#ffeaf8','#f34ca9',7,44,2,19],
];

export const emptyFinish = { tint:'#ff1757', glowTint:'#ff1757', depth:0, angle:45, glow:0, outline:0, echo:0 };
export const textLooks = rows.map(([id,name,face,tint,depth,angle,outline,echo]) => ({
  id,name,face,
  finish:{tint,depth,angle,outline,echo},
  description: [
    depth ? 'layered depth' : '',
    outline ? 'outline' : '',
    echo ? 'color split' : '',
  ].filter(Boolean).join(' · '),
}));

export const glowLooks = [
  ['clear-glow','No Glow','#ff1757',0],
  ['crimson-tube','Crimson Tube','#ff1857',48],
  ['ultraviolet-tube','Ultraviolet Tube','#a345ff',64],
  ['ice-tube','Ice Tube','#1fd4ff',52],
  ['acid-halo','Acid Halo','#91ed18',58],
  ['ember-core','Ember Core','#ff5d19',52],
  ['pearl-bloom','Pearl Bloom','#f3e3dc',34],
  ['amber-halation','Amber Halation','#ffaf5c',38],
  ['mint-flare','Mint Flare','#25ffd3',62],
  ['midnight-blue','Midnight Blue','#507cff',60],
  ['rose-afterglow','Rose Afterglow','#f34ca9',43],
  ['white-hot','White Hot','#ffffff',72],
].map(([id,name,glowTint,glow])=>({
  id,name,face:glowTint,finish:{glowTint,glow},description:glow ? 'Glow strength '+glow+'%' : 'Turn glow off',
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
  if (glow) layers.push({ name:'Glow', role:'glow', color:finish.glowTint ?? tint,x:0,y:0, blur:.045+glow/260, opacity:Math.min(.96,.56+glow/160) });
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

export function glowShadows(tint,glow) {
  if (!glow) return '';
  const power=Math.min(1,glow/80);
  const inner=.018+power*.046;
  const middle=.05+power*.15;
  const outer=.09+power*.42;
  return [
    '0 0 '+inner.toFixed(3)+'em '+tintAlpha(tint,.75+power*.25),
    '0 0 '+middle.toFixed(3)+'em '+tintAlpha(tint,.35+power*.55),
    '0 0 '+outer.toFixed(3)+'em '+tintAlpha(tint,.18+power*.45),
  ].join(', ');
}

export function textShadows(finish) {
  const shadows = textLayers(finish).filter(pass=>!['outline','glow'].includes(pass.role)).reverse().map(pass=>
    pass.x.toFixed(4)+'em '+pass.y.toFixed(4)+'em 0 '+tintAlpha(pass.color,pass.opacity));
  if (finish?.glow) shadows.push(glowShadows(finish.glowTint ?? finish.tint,finish.glow));
  return shadows.join(', ');
}
