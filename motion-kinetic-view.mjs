import { kineticFrame,layoutForText } from './motion-kinetic.mjs?v=1';
import { textShadows,glowShadows } from './motion-looks.mjs?v=2';
import { treatments } from './motion-presets.mjs?v=4';

function makeSpan(className,text) {
  const span=document.createElement('span');
  span.className=className;
  if(text!==undefined) span.textContent=text;
  return span;
}

export function updateTextLayer(display,layer,text,profile,style,dimensions,measure) {
  const element=display.element;
  element.style.fontFamily=style.css;
  element.style.fontWeight=style.weight;
  element.style.color=layer.color;
  element.style.fontSize=layer.size+'cqmin';
  const spec=profile?.kinetic;
  if(!spec) {
    display.kinetic=null;
    element.classList.remove('kinetic-text');
    element.removeAttribute('aria-label');
    element.style.width='';
    element.style.height='';
    element.textContent=text;
    element.style.textShadow=textShadows(layer.finish);
    element.style.webkitTextStroke=layer.finish?.outline ? layer.finish.outline/100+'em '+layer.finish.tint : '';
    return;
  }

  const layout=layoutForText(text,spec,style,layer.size,...dimensions,measure);
  const units=layout.units.map(info=>{
    const unit=makeSpan('kinetic-unit');
    const letter=makeSpan('kinetic-letter',info.text);
    const warm=makeSpan('kinetic-ghost kinetic-warm',info.text);
    const cool=makeSpan('kinetic-ghost kinetic-cool',info.text);
    warm.setAttribute('aria-hidden','true');
    cool.setAttribute('aria-hidden','true');
    letter.style.webkitTextStroke=layer.finish?.outline ? layer.finish.outline/100+'em '+layer.finish.tint : '';
    unit.style.left=(layout.width/2+info.x)+'em';
    unit.style.top=(layout.height/2+info.y)+'em';
    unit.append(warm,cool,letter);
    return {unit,letter,warm,cool};
  });
  element.classList.add('kinetic-text');
  element.setAttribute('aria-label',text);
  element.style.width=layout.width+'em';
  element.style.height=layout.height+'em';
  element.style.textShadow='';
  element.style.webkitTextStroke='';
  element.replaceChildren(...units.map(part=>part.unit));

  display.kinetic={
    units,spec,
    shadow:layer.finish ? textShadows({...layer.finish,glow:0}) : '',
    glow:layer.finish?.glow ?? 0,tint:layer.finish?.tint,
  };
}

export function paintTextLayer(display,layer,time) {
  if(!display.kinetic) return;
  const {units,spec,shadow,glow,tint}=display.kinetic;
  const t=(time-layer.start)/(layer.end-layer.start);
  const count=units.length;
  for(let i=0;i<count;i++) {
    const {unit,letter,warm,cool}=units[i];
    const p=kineticFrame(spec,t,i,count,treatments[layer.treatment],layer.strength);
    unit.style.transform='translate(-50%,-50%) translate('+p.x.toFixed(4)+'em,'+p.y.toFixed(4)+
      'em) rotate('+p.rotation.toFixed(3)+'deg) scale('+p.sx.toFixed(4)+','+p.sy.toFixed(4)+')';
    unit.style.opacity=p.opacity.toFixed(4);
    const crop=(p.crop*100).toFixed(2)+'%';
    unit.style.clipPath=p.crop>.002 ? (p.swipe>0 ? 'inset('+crop+' -52% -25% -52%)' : 'inset(-25% -52% '+crop+' -52%)') : '';
    letter.style.filter=p.blur>.004 ? 'blur('+p.blur.toFixed(4)+'em)' : '';
    const bloom=glow && glowShadows(tint,glow,p.bloom);
    letter.style.textShadow=bloom ? (shadow ? shadow+','+bloom : bloom) : shadow;
    warm.style.opacity=cool.style.opacity=(p.split>.002 ? p.bloom*.81 : 0).toFixed(3);
    warm.style.transform='translateX('+p.split.toFixed(3)+'em)';
    cool.style.transform='translateX('+(-p.split).toFixed(3)+'em)';
  }
}

