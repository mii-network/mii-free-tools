import { kineticFrame,layoutForText } from './motion-kinetic.mjs?v=1';
import { layerOffset,textLayers,textShadows } from './motion-looks.mjs?v=2';

import { formats } from './motion-presets.mjs?v=4';
const round=n=>Number(n.toFixed(5));
const csv=(...numbers)=>numbers.map(round).join(',');
const xml=value=>String(value)
  .replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,'')
  .replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[char]);
const rgb=hex=>hex.slice(1).match(/.{2}/g).map(c=>Number.parseInt(c,16)/255);
const ascii=value=>JSON.stringify(value).replace(/[^\x20-\x7E]/g,char=>'\\u'+char.charCodeAt(0).toString(16).padStart(4,'0'));
const face=color=>({name:'Face',role:'face',color,x:0,y:0,opacity:1});
const title=(profile,options)=>'MII '+profile.name+' ('+options.treatment.name+')';

function tracks(profile,options,style) {
  const [width,height]=formats[options.ratio];
  const layout=options.layout ?? layoutForText(options.text,profile.kinetic,style,options.size,width,height);
  const count=layout.units.length;
  const n=Math.min(Math.ceil(options.duration*options.fps),Math.max(24,Math.floor(11500/Math.max(1,count))));
  return layout.units.map((part,i)=>({
    label:'MII Text '+(i+1), text:part.text,
    frames:Array.from({length:n+1},(_,frame)=>{
      const t=frame/n;
      const p=kineticFrame(profile.kinetic,t,i,count,options.treatment,options.strength);
      return [t,(part.x+p.x),part.y+p.y,p.sx,p.sy,p.rotation,p.opacity,p.blur,p.bloom,p.crop,p.swipe,p.split].map(round);
    }),
  }));
}

function presetLayers(options,includeOutline){
  const passes=textLayers(options.finish).filter(p=>includeOutline || p.role!=='outline');
  passes.unshift(
    {name:'Chromatic Red',role:'split',color:'#ff245e',x:0,y:0,direction:1,opacity:1},
    {name:'Chromatic Cyan',role:'split',color:'#1febff',x:0,y:0,direction:-1,opacity:1},
  );
  return [...passes,face(options.color)];
}

function metadata(profile,options,style) {
  const [width,height]=formats[options.ratio];
  return {title:title(profile,options), width,height,size:Math.min(width,height)*options.size/100,
    duration:options.duration,fps:options.fps,tracks:tracks(profile,options,style)};
}

export function kineticJSX(profile,options,style) {
  const finish=options.finish;
  const d={...metadata(profile,options,style),
    font:/[^\u0000-\u024f]/u.test(options.text) ? style.jp : style.ae,
    motionBlur:Boolean(options.blur), tint:rgb(finish?.tint ?? options.color), outline:(finish?.outline ?? 0)/100,
    glow:finish?.glow ?? 0, layers:presetLayers(options,false).map(l=>({...l,color:rgb(l.color)})),
  };
  return [
    '// Run with File > Scripts > Run Script File.',
    '// Edit each named MII Text layer. The effect passes for that unit follow its text.',
    '(function(){',
    '  var d='+ascii(d)+';',
    '  app.beginUndoGroup("MII Kinetic Preset");',
    '  try {',
    '    var project=app.project||app.newProject();',
    '    var comp=project.items.addComp(d.title,d.width,d.height,1,d.duration,d.fps);',
    '    function key(prop,times,values) {',
    '      if (!prop) return;',
    '      prop.setValuesAtTimes(times,values);',
    '      if (prop.setInterpolationTypeAtKey) for(var k=1;k<=prop.numKeys;k++)',
    '        prop.setInterpolationTypeAtKey(k,KeyframeInterpolationType.LINEAR);',
    '    }',
    '    function effects(layer,pass,track,times) {',
    '      var group=layer.property("ADBE Effect Parade"), f=track.frames;',
    '      if(pass.role==="glow" && group && group.canAddProperty("ADBE Glo2")) {',
    '        var g=group.addProperty("ADBE Glo2"); g.name="MII Bloom";',
    '        var threshold=g.property("ADBE Glo2-0002"); if(threshold)threshold.setValue(0);',
    '        key(g.property("ADBE Glo2-0003"),times,f.map(function(k){return Math.min(1000,d.size*(pass.blur+k[8]*.22));}));',
    '        key(g.property("ADBE Glo2-0004"),times,f.map(function(k){return .55+d.glow/58+k[8]*1.8;}));',
    '      }',
    '      if(pass.role==="face" && group && group.canAddProperty("ADBE Gaussian Blur 2")) {',
    '        var blur=group.addProperty("ADBE Gaussian Blur 2"); blur.name="MII Defocus";',
    '        key(blur.property(1),times,f.map(function(k){return k[7]*d.size;}));',
    '      }',
    '      if(pass.role==="face" && f.some(function(k){return k[9]>.005;})) {',
    '        var groupMask=layer.property("ADBE Mask Parade");',
    '        if(!groupMask || !groupMask.canAddProperty("ADBE Mask Atom")) return;',
    '        var r=layer.sourceRectAtTime(0,false), pad=d.size*.65;',
    '        var mask=groupMask.addProperty("ADBE Mask Atom"); mask.name="Reveal matte";',
    '        key(mask.property("ADBE Mask Shape"),times,f.map(function(k){',
    '          var s=new Shape(), l=r.left-pad, right=r.left+r.width+pad;',
    '          var top=k[9]>.002 && k[10]>0 ? r.top+r.height*k[9] : r.top-pad;',
    '          var bot=k[9]>.002 && k[10]<0 ? r.top+r.height*(1-k[9]) : r.top+r.height+pad;',
    '          s.vertices=[[l,top],[right,top],[right,bot],[l,bot]];',
    '          s.inTangents=[[0,0],[0,0],[0,0],[0,0]];s.outTangents=s.inTangents;s.closed=true;return s;',
    '        }));',
    '      }',
    '    }',
    '    for(var i=0;i<d.tracks.length;i++) {',
    '      var track=d.tracks[i],f=track.frames,times=f.map(function(k){return k[0]*d.duration;});',
    '      for(var j=0;j<d.layers.length;j++) {',
    '        var pass=d.layers[j], layer=comp.layers.addText(track.text);',
    '        layer.name=pass.role==="face" ? track.label : track.label+" / "+pass.name;',
    '        var s=layer.property("ADBE Text Properties").property("ADBE Text Document"), doc=s.value;',
    '        try{doc.font=d.font;}catch(fontError){}',
    '        doc.fontSize=d.size;doc.applyFill=true;doc.fillColor=pass.color;',
    '        doc.justification=ParagraphJustification.CENTER_JUSTIFY;',
    '        if(pass.role==="face" && d.outline){doc.applyStroke=true;doc.strokeColor=d.tint;doc.strokeWidth=d.outline*d.size;doc.strokeOverFill=false;}',
    '        s.setValue(doc);',
    '        if(pass.role!=="face" && s.canSetExpression) s.expression="text.sourceText.style.setText(thisComp.layer("+JSON.stringify(track.label)+").text.sourceText.toString())";',
    '        var tr=layer.property("ADBE Transform Group");',
    '        tr.property("ADBE Anchor Point").expression="var r=sourceRectAtTime(time,false);[r.left+r.width/2,r.top+r.height/2]";',
    '        key(tr.property("ADBE Position"),times,f.map(function(k){',
    '          var x=(pass.x+(pass.direction||0)*k[11])*k[3],y=pass.y*k[4],r=k[5]*Math.PI/180;',
    '          return [d.width/2+d.size*(k[1]+x*Math.cos(r)-y*Math.sin(r)),d.height/2+d.size*(k[2]+x*Math.sin(r)+y*Math.cos(r))];',
    '        }));',
    '        key(tr.property("ADBE Scale"),times,f.map(function(k){return [k[3]*100,k[4]*100];}));',
    '        key(tr.property("ADBE Rotate Z"),times,f.map(function(k){return k[5];}));',
    '        key(tr.property("ADBE Opacity"),times,f.map(function(k){return 100*k[6]*pass.opacity*(pass.role==="split"?k[8]*.8:1);}));',
    '        effects(layer,pass,track,times);layer.motionBlur=d.motionBlur;',
    '      }',
    '    }',
    '    comp.motionBlur=d.motionBlur;comp.openInViewer();',
    '  } finally { app.endUndoGroup(); }',
    '}());','',
  ].join('\n');
}

export function kineticXML(profile,options,style) {
  const d=metadata(profile,options,style);
  const length=Math.round(d.duration*1000);
  const font=xml('googlefonts?name='+style.alight+'&weight=700');
  const passes=presetLayers(options,true);
  const animated=(track,name,get,property=false)=>{
    const tag=property ? 'property' : name;
    const attr=property ? ' name="'+name+'" type="float"' : '';
    return '<'+tag+attr+'>'+track.frames.map(k=>'<kf t="'+k[0]+'" v="'+get(k)+'"/>').join('')+'</'+tag+'>';
  };
  const values = p => p.role==='glow' ?
    '<property name="strength" type="float" value="'+round(p.blur)+'"/>'+
    '<property name="color" type="color" value="#FF'+p.color.slice(1).toUpperCase()+'"/>'+
    '<property name="alpha" type="float" value="1"/><property name="outsideAlpha" type="float" value="1"/>' : '';
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<scene title="'+xml(d.title)+'" width="'+d.width+'" height="'+d.height+'" exportWidth="'+d.width+
      '" exportHeight="'+d.height+'" bgcolor="#00000000" totalTime="'+length+'" fps="'+d.fps+
      '" amver="106" ffver="101" am="com.alightcreative.motion/5.0.0" amplatform="android">',
    ...d.tracks.flatMap((track,i)=>passes.flatMap((p,j)=>[
      '<text id="'+(i*passes.length+j+1)+'" label="'+xml(p.role==='face'?track.label:track.label+' / '+p.name)+
        '" startTime="0" endTime="'+length+'" fillType="color" size="'+round(d.size)+
        '" font="'+font+'" wrapWidth="'+Math.round(d.width*.92)+'" align="center">',
      '<transform>',
      animated(track,'location',k=>{
        const [x,y]=layerOffset(p.direction?{...p,x:p.direction*k[11]}:p,{sx:k[3],sy:k[4],rotation:k[5]},d.size);
        return csv(d.width/2+k[1]*d.size+x,d.height/2+k[2]*d.size+y);
      }),
      animated(track,'scale',k=>csv(k[3],k[4])),
      animated(track,'rotation',k=>round(k[5])),
      animated(track,'opacity',k=>round(k[6]*p.opacity*(p.role==='split'?k[8]*.8:1)*Math.min(1,(1-k[9])*1.65))),
      '</transform>',
      '<fillColor value="#FF'+p.color.slice(1).toUpperCase()+'"/>',
      '<content>'+xml(track.text)+'</content>',
      ...(p.role==='face' ? ['<effect id="com.alightcreative.effects.gaussianblur" locallyApplied="true">',
        animated(track,'strength',k=>round(Math.min(1,k[7]*1.4)),true),'</effect>'] : []),
      ...(p.role==='glow' ? ['<effect id="com.alightcreative.effects.softglow" locallyApplied="true">',
        values(p),animated(track,'brightness',k=>round(.8+k[8]*1.09),true),'</effect>'] : []),
      '</text>',
    ])),
    '</scene>','',
  ].join('\n');
}

export function kineticStyles(profile,options,style) {
  const parts=tracks(profile,options,style);
  const name='mii-motion-'+profile.id;
  const shadows=textShadows(options.finish);
  const safeComment=ascii(parts.map(p=>p.text)).replace(/\*\//g,'* /');
  return [
    '/* Use one span per text unit, in this order: '+safeComment+' */',
    '.'+name+' { position:relative; color:'+options.color+'; }',
    '.'+name+' > span { position:absolute; left:50%; top:50%; white-space:pre;'+(shadows?' text-shadow:'+shadows+';':'')+' }',
    ...parts.flatMap((p,i)=>{
      const k=name+'-'+(i+1);
      return [
        '.'+name+' > span:nth-child('+(i+1)+') { animation:'+k+' '+round(options.duration)+'s linear both; }',
        '@keyframes '+k+'{',
        ...p.frames.map(f=>{
          const clip=f[9]>.002 ? (f[10]>0 ? 'inset('+round(f[9]*100)+'% -52% -25% -52%)' :
            'inset(-25% -52% '+round(f[9]*100)+'% -52%)') : 'none';
          return round(f[0]*100)+'% {transform:translate(-50%,-50%) translate('+f[1]+'em,'+f[2]+'em) rotate('+f[5]+
            'deg) scale('+f[3]+','+f[4]+');opacity:'+f[6]+';filter:blur('+f[7]+'em);clip-path:'+clip+';}';
        }),'}',
      ];
    }),'',
  ].join('\n');
}

