import { formats, sampleMotion } from './motion-presets.mjs?v=2';

const num = (value) => String(Number(value.toFixed(5)));
const csv = (...values) => values.map(num).join(',');
const safeAsciiJson = (value) => JSON.stringify(value).replace(/[^\x20-\x7E]/g, (code) =>
  '\\u' + code.charCodeAt(0).toString(16).padStart(4, '0'),
);
const escapeXml = (value) => String(value)
  .replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
  .replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;' })[char]);

export const typeStyles = {
  sans: { name: 'Gothic Bold', css: '"Noto Sans CJK JP","Yu Gothic",system-ui,sans-serif', weight: 800, ae: 'Arial-BoldMT', jp: 'YuGothic-Bold', alight: 'Noto Sans JP' },
  serif: { name: 'Mincho', css: '"Noto Serif CJK JP","Yu Mincho",Georgia,serif', weight: 700, ae: 'Georgia-Bold', jp: 'YuMincho-Demibold', alight: 'Noto Serif JP' },
  mono: { name: 'Mono', css: '"MII Mono","Noto Sans CJK JP",monospace', weight: 700, ae: 'CourierNewPS-BoldMT', jp: 'YuGothic-Bold', alight: 'Noto Sans Mono' },
};

export function afterEffectsPreset(profile, options) {
  const [width,height] = formats[options.ratio];
  const style = typeStyles[options.style];
  const font = /[^\u0000-\u024f]/u.test(options.text) ? style.jp : style.ae;
  const data = {
    title: 'MII Motion Lab - ' + profile.name + ' (' + options.treatment.name + ')',
    label: profile.name,
    kind: profile.kind,
    text: options.text.replace(/\r?\n/g, '\r'),
    font,
    width, height, duration: options.duration, fps: options.fps,
    size: Math.min(width,height) * options.size / 100,
    color: options.color.slice(1).match(/.{2}/g).map(hex => Number.parseInt(hex,16) / 255),
    blur: options.blur,
    frames: sampleMotion(profile,options).map(row => row.map(value => Number(num(value)))),
  };

  return [
    '// Run in After Effects with File > Scripts > Run Script File.',
    '// For Zoom or Shake, parent centered footage to the MII Motion null.',
    '(function () {',
    '  var d = ' + safeAsciiJson(data) + ';',
    '  app.beginUndoGroup("MII Motion Lab");',
    '  try {',
    '    var project = app.project || app.newProject();',
    '    var comp = project.items.addComp(d.title,d.width,d.height,1,d.duration,d.fps);',
    '    var isText = d.kind === "text";',
    '    var layer = isText ? comp.layers.addText(d.text) : comp.layers.addNull(d.duration);',
    '    layer.name = isText ? d.label : "MII Motion - parent footage here";',
    '    if (isText) {',
    '      var source = layer.property("ADBE Text Properties").property("ADBE Text Document");',
    '      var doc = source.value;',
    '      try { doc.font = d.font; } catch (fontError) {}',
    '      doc.fontSize = d.size;',
    '      doc.applyFill = true;',
    '      doc.fillColor = d.color;',
    '      doc.justification = ParagraphJustification.CENTER_JUSTIFY;',
    '      source.setValue(doc);',
    '      layer.property("ADBE Transform Group").property("ADBE Anchor Point").expression =',
    '        "var r = sourceRectAtTime(time, false); [r.left + r.width / 2, r.top + r.height / 2]";',
    '    }',
    '    var times = [], position = [], scale = [], rotation = [], opacity = [];',
    '    var base = Math.min(d.width,d.height);',
    '    for (var i = 0; i < d.frames.length; i++) {',
    '      var f = d.frames[i];',
    '      times.push(f[0]);',
    '      position.push([d.width / 2 + base * f[1],d.height / 2 + base * f[2]]);',
    '      scale.push([f[3] * 100,f[4] * 100]);',
    '      rotation.push(f[5]);',
    '      opacity.push(f[6] * 100);',
    '    }',
    '    var transform = layer.property("ADBE Transform Group");',
    '    function keys(name, values) {',
    '      var prop = transform.property(name);',
    '      prop.setValuesAtTimes(times, values);',
    '      for (var k = 1; k <= prop.numKeys; k++) {',
    '        prop.setInterpolationTypeAtKey(k,KeyframeInterpolationType.LINEAR);',
    '      }',
    '    }',
    '    keys("ADBE Position",position);',
    '    keys("ADBE Scale",scale);',
    '    keys("ADBE Rotate Z",rotation);',
    '    if (isText) keys("ADBE Opacity",opacity);',
    '    comp.motionBlur = d.blur;',
    '    layer.motionBlur = isText && d.blur;',
    '    comp.openInViewer();',
    '  } finally { app.endUndoGroup(); }',
    '}());',
    '',
  ].join('\n');
}

export function alightPreset(profile, options) {
  const [width,height] = formats[options.ratio];
  const base = Math.min(width,height);
  const duration = Math.round(options.duration * 1000);
  const isText = profile.kind === 'text';
  const label = escapeXml(isText ? profile.name : 'MII Motion Guide');
  const title = escapeXml('MII Motion Lab - ' + profile.name + ' (' + options.treatment.name + ')');
  const frames = sampleMotion(profile,options);
  const font = escapeXml('googlefonts?name=' + typeStyles[options.style].alight + '&weight=700');
  const color = '#FF' + options.color.slice(1).toUpperCase();
  const fontSize = num(base * options.size / 100);
  const keys = (tag, value) => [
    '      <' + tag + '>',
    ...frames.map((frame) => '        <kf t="' + num(frame[0] / options.duration) + '" v="' + value(frame) + '" />'),
    '      </' + tag + '>',
  ].join('\n');
  const kind = isText ? 'text' : 'shape';
  const attributes = isText
    ? ' size="' + fontSize + '" font="' + font + '" wrapWidth="' + Math.round(width * .92) + '" align="center"'
    : ' s=".rect"';
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<scene title="' + title + '" width="' + width + '" height="' + height +
      '" exportWidth="' + width + '" exportHeight="' + height + '" bgcolor="#00000000" totalTime="' + duration +
      '" fps="' + options.fps + '" amver="106" ffver="101" am="com.alightcreative.motion/5.0.0" amplatform="android">',
    '  <' + kind + ' id="1" label="' + label + '" startTime="0" endTime="' + duration + '" fillType="color"' + attributes + '>',
    '    <transform>',
    ...[
      keys('location', f => csv(width / 2 + base * f[1],height / 2 + base * f[2])),
      keys('scale', f => csv(f[3],f[4])),
      keys('rotation', f => num(f[5])),
    ],
    ...(isText ? [keys('opacity', f => num(f[6]))] : []),
    '    </transform>',
    '    <fillColor value="' + (isText ? color : '#00FFFFFF') + '" />',
    isText ? '    <content>' + escapeXml(options.text) + '</content>' :
      '    <property name="size" type="vec2" value="100,100" />',
    '  </' + kind + '>',
    '</scene>',
    '',
  ].join('\n');
}

export function cssPreset(profile, options) {
  const name = 'mii-motion-' + profile.id;
  const frames = sampleMotion(profile,options);
  return [
    '/* Apply to the text or video layer. Set --mii-short-side to the canvas short side. */',
    '.' + name + ' { animation: ' + name + ' ' + num(options.duration) + 's linear both; }',
    '@keyframes ' + name + ' {',
    ...frames.map(([time,x,y,sx,sy,rotation,opacity]) =>
      '  ' + num(time / options.duration * 100) +
      '% { transform: translate(calc(var(--mii-short-side, 100vmin) * ' + num(x) +
      '),calc(var(--mii-short-side, 100vmin) * ' + num(y) + ')) rotate(' + num(rotation) +
      'deg) scale(' + csv(sx,sy) + '); opacity: ' + num(opacity) + '; }',
    ),
    '}',
    '',
  ].join('\n');
}

