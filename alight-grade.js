'use strict';

function alightColor(hue, saturation, lightness) {
  const rgb = [0, 0, 0];
  hslToRgb((hue + 360) % 360, saturation, lightness, rgb);
  return '#FF' + rgb.map((value) => Math.round(value * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function alightEffects(grade, strength, channels) {
  const weighted = (key) => grade[key] * strength;
  const effects = [['lift', { fill: 0 }, false]];
  const exposure = limit(weighted('exposure') / 10 + weighted('brightness') / 65, -2, 2);
  const offset = limit(weighted('blacks') / 220 + weighted('fade') * .0035, -.9, .9);
  const contrast = weighted('contrast') / 100 - weighted('fade') * .0025;
  const highlights = 1 + (weighted('highlights') + weighted('whites') * .5) / 135;
  const shadows = 1 + weighted('shadows') / 135;
  if (exposure || offset) effects.push(['exposure', { exposure, gamma: 1, offset }]);
  if (contrast) effects.push(['brightcont2', { brightness: 0, contrast }]);
  if (highlights !== 1 || shadows !== 1) effects.push(['highlightshadow', { highlights, shadows }]);
  if (weighted('saturation')) effects.push(['satvib', { saturation: weighted('saturation') / 100, vib: 1 }]);
  if (weighted('temperature')) {
    const temperature = limit(6.5 - weighted('temperature') * .048, 1, 40);
    effects.push(['colortemperature', { temperature, strength: 1 }]);
  }

  // Alight Motion's native RGB Gamma approximates the combined hue pushes.
  // The exact split-tone transform is exported separately as a 3D LUT.
  const shadowTint = weighted('shadowTint');
  const highlightTint = weighted('highlightTint');
  const tint = weighted('tint');
  if (shadowTint || highlightTint || tint) {
    const dark = tintVector(grade.shadowHue, shadowTint);
    const light = tintVector(grade.highlightHue, highlightTint);
    const shift = grade.balance / 200;
    const rgb = dark.map((component, index) => limit(
      1 + (component * (.65 + shift) + light[index] * (.55 - shift) + tint * (index === 1 ? -.3 : .3)) / 127,
      .25, 3,
    ));
    effects.push(['rgb-gamma', { redGamma: rgb[0], greenGamma: rgb[1], blueGamma: rgb[2] }]);
  }
  for (const [id, , hue] of colorChannels) {
    const channel = channels?.[id];
    if (!strength || !channel || !(channel.hue || channel.saturation || channel.lightness)) continue;
    effects.push(['com.alightcreative.replacecolor', {
      oldcolor: alightColor(hue, .72, .5),
      newcolor: alightColor(
        hue + channel.hue * strength,
        limit(.72 * (1 + channel.saturation * strength / 100), 0, 1),
        limit(.5 + channel.lightness * strength / 225, .05, .95),
      ),
      threshold: .17,
      feather: .22,
      alpha: 1,
      lockLuminance: channel.lightness === 0,
    }]);
  }
  return effects;
}

function alightMasterEffects(stage) {
  const { id, settings: g, strength: s, active } = stage;
  const copy = ['lift', { fill: 0 }];
  if (!active || !s) return [copy];
  const effects = [];
  switch (id) {
    case 'curve':
      effects.push(['exposure', { exposure: 0, gamma: limit(1 + g.curveMid * s / 180, .25, 3), offset: g.toe * s / 430 }]);
      effects.push(['highlightshadow', { highlights: 1 + g.shoulder * s / 130, shadows: 1 + g.toe * s / 160 }]);
      break;
    case 'zones':
      effects.push(['highlightshadow', { highlights: 1 + g.zoneLight * s / 100, shadows: 1 + g.zoneDeep * s / 100 }]);
      effects.push(['exposure', { exposure: 0, gamma: limit(1 + g.zoneMid * s / 110, .25, 3), offset: 0 }]);
      break;
    case 'midtone': {
      const shift = tintVector(g.midHue, g.midTint * s);
      const [redGamma, greenGamma, blueGamma] = shift.map((value) => limit(1 + value / 180, .25, 3));
      effects.push(['rgb-gamma', { redGamma, greenGamma, blueGamma }]);
      break;
    }
    case 'qualifier':
      effects.push(['com.alightcreative.replacecolor', {
        oldcolor: alightColor(g.skinHue, .62, .53),
        newcolor: alightColor(g.skinHue + g.skinTurn * s, limit(.62 * (1 + g.skinSat * s / 100), 0, 1),
          limit(.53 + g.skinLift * s / 170, .05, .95)),
        threshold: limit(g.skinWidth / 210, .08, .38),
        feather: .22, alpha: 1, lockLuminance: g.skinLift === 0,
      }]);
      break;
    case 'lumasat':
      effects.push(['satvib', { saturation: (g.darkSat + 2 * g.midSat + g.lightSat) * s / 400, vib: 1 }]);
      break;
    case 'print':
      if (g.density) effects.push(['brightcont2', { brightness: 0, contrast: g.density * s / 180 }]);
      if (g.gamut) effects.push(['satvib', { saturation: -g.gamut * s / 420, vib: 1 }]);
      if (g.crosstalk) effects.push(['rgb-gamma', { redGamma: 1 + g.crosstalk * s / 360,
        greenGamma: 1 - g.crosstalk * s / 730, blueGamma: 1 - g.crosstalk * s / 410 }]);
      break;
  }
  return [copy, ...effects];
}

function escapeXml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
  return String(value).replace(/[&<>"']/g, (char) => entities[char]);
}

function alightFinishing(effects) {
  const { detail, bloom, halation, filmGrain, lensShade } = effects;
  const stack = [['lift', { fill: 0 }]];
  if (detail) stack.push(['sharpen', { strength: detail * .8, radius: 1 }]);
  if (bloom) stack.push(['softglow', {
    strength: .12, brightness: 1, contrast: .55, highlights: .35,
    color: '#FFFFE9CF', blend: .12, alpha: bloom * .58, outsideAlpha: 0,
  }]);
  if (halation) stack.push(['softglow', {
    strength: .09, brightness: .9, contrast: .74, highlights: .07,
    color: '#FFFF4827', blend: .34, alpha: halation * .43, outsideAlpha: 0,
  }]);
  if (filmGrain) stack.push(['noise', { amount: filmGrain * .25, mono: true, freeze: false }]);
  if (lensShade) stack.push(['vignette', {
    scale: .92, roundness: 1.5, feather: .62, strength: lensShade * .66, tint: .28,
    overlaycolor: '#FF000000', punchout: false,
  }]);
  return stack;
}

function alightEffectXml([id, settings, local = false]) {
  const fields = Object.entries(settings).map(([key, val]) => {
    const type = typeof val === 'boolean' ? 'bool' : typeof val === 'number' ? 'float' : 'color';
    const value = type === 'float' ? val.toFixed(6) : type === 'bool' ? Number(val) : val;
    return '      <property name="' + key + '" type="' + type + '" value="' + value + '" />';
  });
  const effectId = id.includes('.') ? id : 'com.alightcreative.effects.' + id;
  return ['    <effect id="' + effectId + '" locallyApplied="' + local + '">', ...fields, '    </effect>'].join('\n');
}

function alightPresetXml(stages, finishing, name, sourceWidth, sourceHeight, duration) {
  const portrait = sourceWidth < sourceHeight;
  const width = portrait ? 1080 : 1920;
  const height = portrait ? 1920 : 1080;
  const length = Number.isFinite(duration) && duration > 0 ? Math.max(1, Math.round(duration * 1000)) : 10000;
  const title = escapeXml('MII CC · ' + name);
  const stack = [
    ...stages.map((stage) => [stage.label, stage.master ? alightMasterEffects(stage) :
      alightEffects(stage.settings, stage.strength, stage.hues)]),
    ...finishingLayers.map(({ label, spatial }) => [
      label, alightFinishing(Object.fromEntries(spatial.map((key) => [key, finishing[key]]))),
    ]),
  ];
  const layers = stack.flatMap(([name, effects], index) => [
    '  <shape id="' + (index + 1) + '" label="MII ' + (index + 1) + ' ' + escapeXml(name) +
      '" startTime="0" endTime="' + length + '" fillType="color" s=".rect">',
    '    <transform><location value="' + width / 2 + ',' + height / 2 + '" /></transform>',
    '    <fillColor value="#FFFFFFFF" />',
    '    <property name="size" type="vec2" value="' + width + ',' + height + '" />',
    ...effects.map(alightEffectXml),
    '  </shape>',
  ]);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<scene title="' + title + '" width="' + width + '" height="' + height +
      '" exportWidth="' + width + '" exportHeight="' + height + '" bgcolor="#FF000000" totalTime="' + length +
      '" fps="30" modifiedTime="' + Date.now() + '" amver="106" ffver="101" am="com.alightcreative.motion/5.0.0" amplatform="android">',
    ...layers,
    '</scene>',
    '',
  ].join('\n');
}
