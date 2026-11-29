import { editorialText } from './motion-edit-presets.mjs?v=1';
import { signatureEntries } from './motion-signature-presets.mjs?v=2';

const entries = [
  ['laser-gate','Laser Gate','grapheme','forward',
    [.07,.48,.78,.19,.06,0,.38,.24,.17,.11,0,1,1],
    'A vertical matte scans the line with a short color-channel split.'],
  ['blackglass-shutter','Blackglass Shutter','grapheme','center',
    [.15,.48,.80,.18,0,.51,.14,-.24,.11,.05,0,1,-1],
    'The center opens first with squeezed letter faces and a reverse matte.'],
  ['lens-rack','Lens Rack','word','forward',
    [.17,.49,.76,.22,-.09,.14,0,.08,.49,.04,0,0,1],
    'Focus shifts through each word before the line settles.'],
  ['tungsten-burn','Tungsten Burn','grapheme','reverse',
    [.11,.43,.76,.21,0,.31,.20,.16,.29,.08,3,1,1],
    'A brisk stagger, quick focus recovery and a vertical wipe.'],
  ['chromatic-tear','Chromatic Tear','grapheme','alternating',
    [.05,.30,.74,.24,.67,.12,-.28,.13,.11,.40,-4,0,-1],
    'Alternating horizontal tears, brief color-channel separation, then a clean snap into focus.'],
  ['silver-press','Silver Press','grapheme','edges',
    [.10,.45,.82,.18,.11,-.58,.28,-.27,.12,.08,8,1,-1],
    'Letters compress on entry, settle edge-first, and close with a shutter.'],
  ['magenta-orbit','Magenta Orbit','grapheme','center',
    [.15,.52,.74,.25,.33,.28,-.18,.18,.21,.24,17,0,1],
    'A center-first arc with an opposing rotation on exit.'],
  ['optic-cascade','Optic Cascade','grapheme','alternating',
    [.20,.51,.75,.24,.06,.69,.04,-.35,.26,.09,-5,1,1],
    'Alternating vertical kicks and clipped rises.'],
  ['spectrum-type','Spectrum Type','grapheme','forward',
    [.12,.46,.73,.26,.27,.04,.36,.07,.16,.38,5,0,-1],
    'Elastic character tracking with prism offsets that collapse into a sharp face.'],
  ['whiteout-cut','Whiteout Cut','word','reverse',
    [.08,.37,.77,.22,-.42,-.07,.33,.21,.39,.12,0,1,-1],
    'Reverse word cut and fast defocus exit.'],
];

export const kineticPresets = [...editorialText,...signatureEntries,...entries].map(
  ([id,name,unit,order,values,description,signature])=>({
  id,name,kind:'text',description, source:[],
  kinetic:{
    unit,order,matte:values[11]===1,swipe:values[12],
    stagger:values[0],entryEnd:values[1],exitStart:values[2],exitLength:values[3],
    x:values[4],y:values[5],stretch:values[6],flatten:values[7],
    blur:values[8],split:values[9],rotation:values[10],
    ...signature,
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

export function matteInsets(spec,frame) {
  if(frame.crop<=.002) return null;
  const crop=frame.crop;
  const side=-.52, edge=-.25;
  switch(spec.axis) {
    case 'horizontal': return frame.swipe>0 ? [edge,edge,edge,crop] : [edge,crop,edge,edge];
    case 'horizontal-iris': return [edge,crop*.5,edge,crop*.5];
    case 'vertical-iris': return [crop*.5,side,crop*.5,side];
    default: return frame.swipe>0 ? [crop,side,edge,side] : [edge,side,crop,side];
  }
}

export function matteCSS(insets) {
  return insets ? 'inset('+insets.map(value=>(value*100).toFixed(2)+'%').join(' ')+')' : '';
}

function entranceRemaining(curve,t) {
  switch(curve) {
    case 'smooth': return 1-smooth(t);
    case 'accelerate': return 1-t*t*t;
    case 'strike': return Math.pow(1-t,5.5);
    case 'fold': return (1+Math.cos(t*Math.PI))*.5;
    default: return 1-easeOut(t);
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
  const entry=entranceRemaining(spec.curve,inPhase);
  const exit=smooth(outPhase);
  const turn=spec.order==='alternating' && index%2===1 ? -1 : 1;
  const settle=Math.sin(2*Math.PI*inPhase)*inPhase*entry;
  const impact=(spec.impact ?? 0)*gain*smooth(pulse(inPhase,.66,.24));
  const sweep=spec.sweep ? smooth(pulse(progress,.53+order*.16,.058))*spec.sweep : 0;
  const bloom=clamp(Math.max(smooth(pulse(inPhase,.40,.44)),
    smooth(pulse(outPhase,.46,.45))*.74,sweep));
  const x=(turn*spec.x*(entry-exit*.73)+lane*(entry+exit)*.23+settle*.23)*gain;
  const y=(turn*spec.y*(entry-exit*.68)+settle*.24)*gain + impact*.04;
  const alpha=smooth(clamp(inPhase*2.1))*(1-smooth(outPhase));
  return {
    x,y, sx:clamp(1+spec.stretch*(entry+exit*.55)*gain+settle*.2+impact*.11,.14,3.2),
    sy:clamp(1-spec.flatten*(entry+.75*exit)*gain+settle*.3-impact*.19,.14,3.2),
    rotation:turn*spec.rotation*(entry-exit*.67)*gain,
    opacity:alpha, blur:Math.min(.65,spec.blur*gain*(entry+exit*.82)),
    bloom, split:spec.split*gain*bloom*.42,
    crop:spec.matte ? Math.max(1-smooth(clamp(inPhase*1.06)),smooth(outPhase)) : 0,
    swipe:(outPhase>0 ? -spec.swipe : spec.swipe)*(spec.alternateMask ? turn : 1),
  };
}

const segmenter = typeof Intl.Segmenter==='function' ? new Intl.Segmenter(undefined,{granularity:'grapheme'}) : null;
const complexScripts = /[\u0590-\u08ff\u0900-\u0dff\u1780-\u17ff]/u;
const charUnits = value => segmenter ? [...segmenter.segment(value)].map(unit=>unit.segment) : Array.from(value);
function splitUnits(line,mode) {
  if (mode==='line') return [line];
  if (mode==='word' || complexScripts.test(line)) return line.match(/\s+|[^\s]+/gu) ?? [];
  return charUnits(line);
}

export function kineticLayout(text,mode,width,measure) {
  const rows=[];
  for(const textLine of String(text).replace(/\r\n?/g,'\n').split('\n')) {
    let row={units:[],width:0};
    const modeForLine = mode==='line' && measure(textLine)>width ? 'word' : mode;
    const parts=splitUnits(textLine,modeForLine).flatMap(part=>part.trim() && measure(part)>width ? charUnits(part) : [part]);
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

