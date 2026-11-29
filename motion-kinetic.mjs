const entries = [
  ['laser-gate','Laser Gate','grapheme','forward','#fff6fa','#ff0757',66,0,0,
    [.07,.48,.78,.19,.06,0,.38,.24,.17,.11,0,1,1],
    'A hard vertical matte scans across letters with a hot edge and a delayed cyan trail.'],
  ['blackglass-shutter','Blackglass Shutter','grapheme','center','#f1fcff','#37b9ff',32,0,4,
    [.15,.48,.80,.18,0,.51,.14,-.24,.11,.05,0,1,-1],
    'Center-first shutter with squeezed letter faces and a reverse matte on exit.'],
  ['lens-rack','Lens Rack','word','forward','#f7ecff','#a14cff',52,0,0,
    [.17,.49,.76,.22,-.09,.14,0,.08,.49,.04,0,0,1],
    'Rack focus across words, tightening the optical bloom before separating again.'],
  ['tungsten-burn','Tungsten Burn','grapheme','reverse','#fff5d2','#ff8613',60,12,2,
    [.11,.43,.76,.21,0,.31,.20,.16,.29,.08,3,1,1],
    'A tungsten flare hits the type face, then cools to a warm beveled edge.'],
  ['chromatic-tear','Chromatic Tear','grapheme','alternating','#f4fbff','#ff30a9',49,0,0,
    [.05,.30,.74,.24,.67,.12,-.28,.13,.11,.40,-4,0,-1],
    'Alternating horizontal tears, brief color-channel separation, then a clean snap into focus.'],
  ['silver-press','Silver Press','grapheme','edges','#effbff','#62cbff',39,21,4,
    [.10,.45,.82,.18,.11,-.58,.28,-.27,.12,.08,8,1,-1],
    'Embossed letters compress on impact, settle edge-first and close with a brief shutter.'],
  ['magenta-orbit','Magenta Orbit','grapheme','center','#fff1f7','#ff1598',64,8,0,
    [.15,.52,.74,.25,.33,.28,-.18,.18,.21,.24,17,0,1],
    'Center-first curved approach, light falloff and an opposing rotation on exit.'],
  ['optic-cascade','Optic Cascade','grapheme','alternating','#effff9','#16ffbf',57,0,0,
    [.20,.51,.75,.24,.06,.69,.04,-.35,.26,.09,-5,1,1],
    'Alternating vertical kicks, clipped rises and a bright mint light pass.'],
  ['spectrum-type','Spectrum Type','grapheme','forward','#fff5ff','#8e58ff',55,0,3,
    [.12,.46,.73,.26,.27,.04,.36,.07,.16,.38,5,0,-1],
    'Elastic character tracking with prism offsets that collapse into a sharp face.'],
  ['whiteout-cut','Whiteout Cut','word','reverse','#fffdfa','#ffc89f',48,0,0,
    [.08,.37,.77,.22,-.42,-.07,.33,.21,.39,.12,0,1,-1],
    'Reverse word cut with a brief white-hot edge and a fast defocus exit.'],
];

export const kineticPresets = entries.map(([id,name,unit,order,face,tint,glow,depth,outline,values,description])=>({
  id,name,kind:'text',description, source:[],
  look:{id,face,finish:{tint,glow,depth,outline,angle:43,echo:0}},
  kinetic:{
    unit,order,matte:values[11]===1,swipe:values[12],
    stagger:values[0],entryEnd:values[1],exitStart:values[2],exitLength:values[3],
    x:values[4],y:values[5],stretch:values[6],flatten:values[7],
    blur:values[8],split:values[9],rotation:values[10],
  },
}));

const clamp = (value,min=0,max=1) => Math.min(max,Math.max(min,value));
const smooth = t => t*t*(3-2*t);
const easeOut = t => 1-Math.pow(1-t,4);
const pulse = (time,peak,width) => Math.max(0,1-Math.abs(time-peak)/width);
const LEADING = 1.12;

function orderAt(order,index,count) {
  const u = count<=1 ? 0 : index/(count-1);
  switch (order) {
    case 'reverse': return 1-u;
    case 'center': return Math.abs(u-.5)*2;
    case 'edges': return 1-Math.abs(u-.5)*2;
    case 'alternating': return index%2===0 ? u*.63 : .25+u*.75;
    default: return u;
  }
}

export function kineticFrame(spec,progress,index,count,treatment,strength) {
  const order=count<=1 ? 0 : orderAt(spec.order,index,count);
  const lane=count<=1 ? 0 : index/(count-1)-.5;
  const timing=clamp(treatment.timing,.55,1.65);
  const gain=clamp(treatment.gain*strength,.08,2.6);
  const entryStart=order*spec.stagger*timing;
  const entryDuration=Math.max(.075,(spec.entryEnd-spec.stagger)*timing);
  const inPhase=clamp((progress-entryStart)/entryDuration);
  const outStart=spec.exitStart + (1-order)*Math.min(.11,(1-spec.exitStart)*.36);
  const outPhase=clamp((progress-outStart)/Math.min(1-outStart,spec.exitLength/timing));
  const entry=1-easeOut(inPhase);
  const exit=smooth(outPhase);
  const turn=spec.order==='alternating' && index%2===1 ? -1 : 1;
  const settle=Math.sin(2*Math.PI*inPhase)*inPhase*entry;
  const bloom=Math.max(smooth(pulse(inPhase,.40,.44)),smooth(pulse(outPhase,.46,.45))*.74);
  const x=(turn*spec.x*(entry-exit*.73)+lane*(entry+exit)*.23+settle*.23)*gain;
  const y=(turn*spec.y*(entry-exit*.68)+settle*.24)*gain;
  const alpha=smooth(clamp(inPhase*2.1))*(1-smooth(outPhase));
  return {
    x,y, sx:clamp(1+spec.stretch*(entry+exit*.55)*gain+settle*.2,.14,3.2),
    sy:clamp(1-spec.flatten*(entry+.75*exit)*gain+settle*.3,.14,3.2),
    rotation:turn*spec.rotation*(entry-exit*.67)*gain,
    opacity:alpha, blur:Math.min(.65,spec.blur*gain*(entry+exit*.82)),
    bloom, split:spec.split*gain*bloom*.42,
    crop:spec.matte ? Math.max(1-smooth(clamp(inPhase*1.06)),smooth(outPhase)) : 0,
    swipe:outPhase>0 ? -spec.swipe : spec.swipe,
  };
}

const segmenter = typeof Intl.Segmenter==='function' ? new Intl.Segmenter(undefined,{granularity:'grapheme'}) : null;
const complexScripts = /[\u0590-\u08ff\u0900-\u0dff\u1780-\u17ff]/u;
const charUnits = value => segmenter ? [...segmenter.segment(value)].map(unit=>unit.segment) : Array.from(value);
function splitUnits(line,mode) {
  if (mode==='word' || complexScripts.test(line)) return line.match(/\s+|[^\s]+/gu) ?? [];
  return charUnits(line);
}

export function kineticLayout(text,mode,width,measure) {
  const rows=[];
  for(const textLine of String(text).replace(/\r\n?/g,'\n').split('\n')) {
    let row={units:[],width:0};
    const parts=splitUnits(textLine,mode).flatMap(part=>part.trim() && measure(part)>width ? charUnits(part) : [part]);
    for(const part of parts) {
      if(!part.trim()&&!row.units.length) continue;
      const w=Math.max(.05,measure(part));
      if(row.width+w>width && row.units.length && part.trim()) {
        rows.push(row);
        row={units:[],width:0};
      }
      if(part.trim()) row.units.push({text:part,x:row.width+w/2,width:w});
      row.width+=w;
    }
    rows.push(row);
  }
  return {
    width:Math.max(.2,...rows.map(row=>row.width)),
    height:Math.max(1,rows.length)*LEADING,
    units:rows.flatMap((row,index)=>row.units.map(unit=>({
      ...unit,x:unit.x-row.width/2,y:(index-(rows.length-1)/2)*LEADING,
    }))),
  };
}

export function layoutForText(text,spec,style,size,width,height,context) {
  const em=Math.min(width,height)*size/100;
  const max=width*.92/em;
  if(!context) return kineticLayout(text,spec.unit,max,part=>charUnits(part).reduce((sum,unit)=>
    sum+(/[\u2e80-\uffff]/u.test(unit)?1:unit===' '?.33:.62),0));
  context.save();
  context.font=style.weight+' 100px '+style.css;
  const result=kineticLayout(text,spec.unit,max,part=>context.measureText(part).width/100);
  context.restore();
  return result;
}

