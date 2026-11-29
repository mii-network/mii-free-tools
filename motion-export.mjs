import { formats, sampleMotion } from './motion-presets.mjs?v=4';
import { emptyFinish, layerOffset, textLayers, textShadows } from './motion-looks.mjs?v=2';

import { kineticJSX,kineticXML,kineticStyles } from './motion-kinetic-export.mjs?v=1';

const num = value => String(Number(value.toFixed(5)));
const csv = (...values) => values.map(num).join(',');
const safeAsciiJson = value => JSON.stringify(value).replace(/[^\x20-\x7E]/g, code =>
  '\\u' + code.charCodeAt(0).toString(16).padStart(4,'0'));
const escapeXml = value => String(value)
  .replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,'')
  .replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[char]);
const rgb = hex => hex.slice(1).match(/.{2}/g).map(part=>Number.parseInt(part,16)/255);
const textMode = (profile,options) => options.isText ?? profile.kind === 'text';
const titleOf = (profile,options) => 'MII Motion Lab - ' + profile.name + ' (' + options.treatment.name + ')';
const face = color => ({name:'MII Text',role:'face',color,x:0,y:0,opacity:1});

export const typeStyles = {
  sans: {name:'Gothic Bold',css:'"Noto Sans CJK JP","Yu Gothic",system-ui,sans-serif',weight:800,ae:'Arial-BoldMT',jp:'YuGothic-Bold',alight:'Noto Sans JP'},
  serif: {name:'Mincho',css:'"Noto Serif CJK JP","Yu Mincho",Georgia,serif',weight:700,ae:'Georgia-Bold',jp:'YuMincho-Demibold',alight:'Noto Serif JP'},
  mono: {name:'Mono',css:'"MII Mono","Noto Sans CJK JP",monospace',weight:700,ae:'CourierNewPS-BoldMT',jp:'YuGothic-Bold',alight:'Noto Sans Mono'},
};

export function afterEffectsPreset(profile,options) {
  if(profile.kinetic && textMode(profile,options)) return kineticJSX(profile,options,typeStyles[options.style]);
  const [width,height] = formats[options.ratio];
  const style = typeStyles[options.style];
  const font = /[^\u0000-\u024f]/u.test(options.text) ? style.jp : style.ae;
  const finish = options.finish ?? emptyFinish;
  const isText = textMode(profile,options);
  const size = Math.min(width,height)*options.size/100;
  const passes = isText ? [...textLayers(finish).filter(layer=>layer.role!=='outline'),face(options.color)] : [];
  const data = {
    title:titleOf(profile,options), isText,
    text:options.text.replace(/\r?\n/g,'\r'), font, width,height, duration:options.duration,fps:options.fps,
    size, outline:finish.outline*size/100, stroke:rgb(finish.tint), glow:finish.glow,
    blur:options.blur, passes:passes.map(pass=>({...pass,color:rgb(pass.color)})),
    frames:sampleMotion(profile,options).map(row=>row.map(value=>Number(num(value)))),
  };
  return [
    '// Open with File > Scripts > Run Script File. Edit the MII Text layer to change the title.',
    '// Depth and color-split are separate text layers. The Glow layer uses the built-in Glow effect.',
    '// For a camera preset, parent centered footage to the MII Motion null.',
    '(function () {',
    '  var d = '+safeAsciiJson(data)+';',
    '  app.beginUndoGroup("MII Motion Lab");',
    '  try {',
    '    var project = app.project || app.newProject();',
    '    var comp = project.items.addComp(d.title,d.width,d.height,1,d.duration,d.fps);',
    '    var base = Math.min(d.width,d.height);',
    '    function keys(transform,name,times,values) {',
    '      var prop = transform.property(name);',
    '      prop.setValuesAtTimes(times,values);',
    '      for (var i=1; i<=prop.numKeys; i++) prop.setInterpolationTypeAtKey(i,KeyframeInterpolationType.LINEAR);',
    '    }',
    '    function motion(layer,pass) {',
    '      var times = [], pos = [], scale = [], rotation = [], opacity = [];',
    '      for (var i=0; i<d.frames.length; i++) {',
    '        var f=d.frames[i], rad=f[5]*Math.PI/180;',
    '        var x=pass.x*d.size*f[3], y=pass.y*d.size*f[4];',
    '        times.push(f[0]);',
    '        pos.push([d.width/2+base*f[1]+x*Math.cos(rad)-y*Math.sin(rad),d.height/2+base*f[2]+x*Math.sin(rad)+y*Math.cos(rad)]);',
    '        scale.push([f[3]*100,f[4]*100]);',
    '        rotation.push(f[5]);',
    '        opacity.push(f[6]*100*pass.opacity);',
    '      }',
    '      var transform=layer.property("ADBE Transform Group");',
    '      keys(transform,"ADBE Position",times,pos);',
    '      keys(transform,"ADBE Scale",times,scale);',
    '      keys(transform,"ADBE Rotate Z",times,rotation);',
    '      if(d.isText) keys(transform,"ADBE Opacity",times,opacity);',
    '    }',
    '    function glow(layer,pass) {',
    '      var group=layer.property("ADBE Effect Parade");',
    '      if(!group || !group.canAddProperty("ADBE Glo2")) return;',
    '      var fx=group.addProperty("ADBE Glo2");',
    '      fx.name="MII Editable Glow";',
    '      var threshold=fx.property("ADBE Glo2-0002"), radius=fx.property("ADBE Glo2-0003"), intensity=fx.property("ADBE Glo2-0004");',
    '      if(threshold) threshold.setValue(0);',
    '      if(radius) radius.setValue(Math.min(1000,pass.blur*d.size));',
    '      if(intensity) intensity.setValue(0.35+d.glow/65);',
    '    }',
    '    function textLayer(pass) {',
    '      var layer=comp.layers.addText(d.text);',
    '      layer.name=pass.name;',
    '      var source=layer.property("ADBE Text Properties").property("ADBE Text Document");',
    '      var doc=source.value;',
    '      try { doc.font=d.font; } catch (fontError) {}',
    '      doc.fontSize=d.size;',
    '      doc.applyFill=true;',
    '      doc.fillColor=pass.color;',
    '      doc.justification=ParagraphJustification.CENTER_JUSTIFY;',
    '      if(pass.role==="face" && d.outline>0) {',
    '        doc.applyStroke=true; doc.strokeColor=d.stroke; doc.strokeWidth=d.outline; doc.strokeOverFill=false;',
    '      }',
    '      source.setValue(doc);',
    '      if(pass.role!=="face" && source.canSetExpression) source.expression=',
    '        \'text.sourceText.style.setText(thisComp.layer("MII Text").text.sourceText.toString())\';',
    '      layer.property("ADBE Transform Group").property("ADBE Anchor Point").expression=',
    '        "var r=sourceRectAtTime(time,false); [r.left+r.width/2,r.top+r.height/2]";',
    '      if(pass.role==="glow") glow(layer,pass);',
    '      motion(layer,pass);',
    '      layer.motionBlur=d.blur;',
    '    }',
    '    if (d.isText) { for(var i=0; i<d.passes.length; i++) textLayer(d.passes[i]); }',
    '    else { var guide=comp.layers.addNull(d.duration); guide.name="MII Motion - parent footage here"; motion(guide,{x:0,y:0,opacity:1}); }',
    '    comp.motionBlur=d.blur;',
    '    comp.openInViewer();',
    '  } finally { app.endUndoGroup(); }',
    '}());',
    '',
  ].join('\n');
}

function softGlow(pass) {
  const values = {strength:Math.min(.8,pass.blur),brightness:1,contrast:.1,highlights:.25,
    color:'#FF'+pass.color.slice(1).toUpperCase(),blend:.35,alpha:.95,outsideAlpha:.85};
  return [
    '    <effect id="com.alightcreative.effects.softglow" locallyApplied="true">',
    ...Object.entries(values).map(([key,value])=>'      <property name="'+key+'" type="'+
      (typeof value === 'number' ? 'float' : 'color')+'" value="'+value+'" />'),
    '    </effect>',
  ];
}

export function alightPreset(profile,options) {
  if(profile.kinetic && textMode(profile,options)) return kineticXML(profile,options,typeStyles[options.style]);
  const [width,height] = formats[options.ratio];
  const base = Math.min(width,height);
  const duration = Math.max(1,Math.round(options.duration*1000));
  const isText = textMode(profile,options);
  const frames = sampleMotion(profile,options);
  const size = base*options.size/100;
  const font = escapeXml('googlefonts?name='+typeStyles[options.style].alight+'&weight=700');
  const layerKind = isText ? 'text' : 'shape';
  const attributes = isText ? ' size="'+num(size)+'" font="'+font+'" wrapWidth="'+Math.round(width*.92)+'" align="center"' : ' s=".rect"';
  const text = escapeXml(options.text);
  const passes = isText ? [...textLayers(options.finish),face(options.color)] :
    [{name:'MII Motion Guide',role:'guide',color:'#ffffff',x:0,y:0,opacity:1}];
  const keys = (tag,value) => [
    '      <'+tag+'>',
    ...frames.map(frame=>'        <kf t="'+num(frame[0]/options.duration)+'" v="'+value(frame)+'" />'),
    '      </'+tag+'>',
  ];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<scene title="'+escapeXml(titleOf(profile,options))+'" width="'+width+'" height="'+height+
      '" exportWidth="'+width+'" exportHeight="'+height+'" bgcolor="#00000000" totalTime="'+duration+
      '" fps="'+options.fps+'" amver="106" ffver="101" am="com.alightcreative.motion/5.0.0" amplatform="android">',
    ...passes.flatMap((pass,index)=>[
      '  <'+layerKind+' id="'+(index+1)+'" label="'+escapeXml(pass.name)+'" startTime="0" endTime="'+duration+'" fillType="color"'+attributes+'>',
      '    <transform>',
      ...keys('location',f=>{
        const [x,y] = layerOffset(pass,{sx:f[3],sy:f[4],rotation:f[5]},size);
        return csv(width/2+base*f[1]+x,height/2+base*f[2]+y);
      }),
      ...keys('scale',f=>csv(f[3],f[4])),
      ...keys('rotation',f=>num(f[5])),
      ...(isText ? keys('opacity',f=>num(f[6]*pass.opacity)) : []),
      '    </transform>',
      '    <fillColor value="'+(isText ? '#FF'+pass.color.slice(1).toUpperCase() : '#00FFFFFF')+'" />',
      isText ? '    <content>'+text+'</content>' : '    <property name="size" type="vec2" value="100,100" />',
      ...(pass.role === 'glow' ? softGlow(pass) : []),
      '  </'+layerKind+'>',
    ]),
    '</scene>',
    '',
  ].join('\n');
}

export function cssPreset(profile,options) {
  if(profile.kinetic && textMode(profile,options)) return kineticStyles(profile,options,typeStyles[options.style]);
  const name = 'mii-motion-'+profile.id;
  const frames = sampleMotion(profile,options);
  const finish = options.finish;
  const declarations = ['animation: '+name+' '+num(options.duration)+'s linear both;'];
  if (textMode(profile,options)) {
    declarations.push('color: '+options.color+';');
    const shadows = textShadows(finish);
    if (shadows) declarations.push('text-shadow: '+shadows+';');
    if (finish?.outline) declarations.push('-webkit-text-stroke: '+num(finish.outline/100)+'em '+finish.tint+';');
  }
  return [
    '/* Apply to the layer. Set --mii-short-side to the canvas short side. */',
    '.'+name+' { '+declarations.join(' ')+' }',
    '@keyframes '+name+' {',
    ...frames.map(([time,x,y,sx,sy,rotation,opacity])=>
      '  '+num(time/options.duration*100)+
      '% { transform: translate(calc(var(--mii-short-side, 100vmin) * '+num(x)+
      '),calc(var(--mii-short-side, 100vmin) * '+num(y)+')) rotate('+num(rotation)+
      'deg) scale('+csv(sx,sy)+'); opacity: '+num(opacity)+'; }'),
    '}',
    '',
  ].join('\n');
}

