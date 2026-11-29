'use strict';

function masterLook({
  primary, curve, zones, mid, key, luma, print, split, optics, hues,
}) {
  const [toe, curveMid, shoulder] = curve;
  const [zoneDeep, zoneMid, zoneLight] = zones;
  const [midHue, midTint] = mid;
  const [skinHue, skinWidth, skinTurn, skinSat, skinLift] = key;
  const [darkSat, midSat, lightSat] = luma;
  const [density, crosstalk, gamut] = print;
  const [shadowHue, shadowTint, highlightHue, highlightTint] = split;
  const [detail, bloom, halation, filmGrain, lensShade, grainSize = 25, grainResponse = 65] = optics;
  return {
    ...primary,
    toe, curveMid, shoulder, zoneDeep, zoneMid, zoneLight, midHue, midTint, skinHue, skinWidth, skinTurn,
    skinSat, skinLift, darkSat, midSat, lightSat, density, crosstalk, gamut, shadowHue, shadowTint,
    highlightHue, highlightTint, finishing: { detail, bloom, halation, filmGrain, lensShade, grainSize, grainResponse },
    hues: Object.fromEntries(hues.map(([id, hue, saturation, lightness]) => [id, { hue, saturation, lightness }])),
  };
}

const masterCollections = {
  'Anime Master': {
    'R Ruby Separation': masterLook({
      curve: [-19, 6, -19], zones: [-7, 6, -4], mid: [23, 9], key: [11, 26, -6, 29, -3],
      luma: [-17, 11, -30], print: [17, 8, 28], split: [231, 30, 28, 16], optics: [30, 11, 23, 12, 12],
      hues: [['R', -9, 20, -4], ['Y', 0, -17, 3], ['B', 6, 14, -6]],
    }),
    'M Ice Porcelain': masterLook({
      curve: [12, 10, -32], zones: [8, 4, -6], mid: [208, 9], key: [211, 42, 9, 23, 7],
      luma: [-22, 4, -43], print: [-6, -13, 34], split: [223, 32, 57, 7], optics: [18, 24, 5, 9, 5],
      hues: [['B', -14, 28, 7], ['Y', -6, -30, 3], ['M', 6, -18, -4]],
    }),
    'Arcamisse Gouache': masterLook({
      curve: [14, 18, -11], zones: [3, 5, -4], mid: [40, 15], key: [182, 45, 11, 19, 6],
      luma: [-27, 25, -24], print: [-12, 13, 32], split: [205, 16, 48, 27], optics: [10, 29, 9, 18, 6],
      hues: [['C', 13, 13, 6], ['G', -12, -13, -5], ['Y', -8, 20, 4]],
    }),
    'Veyracta Signal': masterLook({
      curve: [-25, -9, -25], zones: [-5, -4, 4], mid: [185, 24], key: [34, 30, -6, 32, 3],
      luma: [-29, -4, 10], print: [27, -17, 33], split: [246, 34, 27, 39], optics: [33, 14, 35, 14, 30],
      hues: [['C', -18, 23, -4], ['R', -4, 12, 7], ['G', 13, -41, -7]],
    }),
    'Chronos Gilded Cel': masterLook({
      curve: [-17, 2, -37], zones: [-6, 7, -9], mid: [49, 23], key: [48, 37, -12, 12, 7],
      luma: [-24, 18, -33], print: [14, 18, 39], split: [219, 21, 41, 31], optics: [19, 29, 30, 11, 16],
      hues: [['Y', -16, 19, 5], ['G', -12, -37, -4], ['B', -13, 10, 4]],
    }),
    'Moonlit Ink Cel': masterLook({
      curve: [-20, -18, 13], zones: [2, -12, 7], mid: [237, 23], key: [241, 53, -17, 21, 3],
      luma: [-38, 4, 16], print: [23, -19, 17], split: [253, 39, 187, 16], optics: [24, 18, 7, 18, 24],
      hues: [['B', 6, 26, -1], ['M', 17, -16, -4], ['R', 4, -24, -5]],
    }),
    'After School Peach': masterLook({
      curve: [21, 12, -24], zones: [11, 2, -3], mid: [20, 18], key: [26, 33, -4, -16, 6],
      luma: [-35, -4, -25], print: [-21, 9, 36], split: [290, 16, 40, 24], optics: [9, 37, 16, 8, 7],
      hues: [['Y', -8, 11, 6], ['R', 5, 12, 3], ['B', 14, -21, 7]],
    }),
    'Electric Speed Lines': masterLook({
      curve: [-36, -3, 4], zones: [-8, 8, 3], mid: [220, 13], key: [174, 51, 16, 23, 6],
      luma: [-21, 17, 10], print: [24, 15, 31], split: [261, 28, 196, 27], optics: [45, 25, 17, 10, 12],
      hues: [['B', -15, 24, 7], ['C', -9, 27, 5], ['R', -10, -8, -3]],
    }),
    'Paper Wash Cel': masterLook({
      curve: [25, 5, -27], zones: [8, 6, -7], mid: [312, 6], key: [340, 43, 9, -22, 9],
      luma: [-47, -19, -39], print: [-28, -10, 32], split: [255, 12, 57, 10], optics: [7, 21, 3, 27, 5],
      hues: [['R', -14, -15, 9], ['C', 11, -29, 9], ['G', 19, -20, 4]],
    }),
    'Glacial Rim Cel': masterLook({
      curve: [-14, 3, 8], zones: [-5, 3, -4], mid: [196, 20], key: [195, 32, -8, 27, 8],
      luma: [-34, 9, -13], print: [15, -11, 43], split: [227, 31, 192, 34], optics: [30, 32, 9, 17, 13],
      hues: [['C', 8, 24, 4], ['B', -10, 17, -3], ['Y', 11, -34, -4]],
    }),
  },
  'Cinema Master': {
    'Neutral Skin Contrast': masterLook({
      curve: [-25, 2, -22], zones: [-4, 3, -5], mid: [37, 8], key: [34, 28, -3, -12, 8],
      luma: [-31, -5, -24], print: [16, 11, 42], split: [209, 15, 48, 11], optics: [13, 12, 7, 9, 14],
      hues: [['G', 12, -17, -4], ['R', 7, -9, 3], ['B', -5, 8, -6]],
    }),
    'Mercury Night Exterior': masterLook({
      curve: [-18, -22, -20], zones: [-8, -15, 7], mid: [183, 17], key: [40, 29, -6, 19, 3],
      luma: [-48, -10, -19], print: [24, -18, 32], split: [215, 39, 63, 12], optics: [20, 18, 21, 24, 28],
      hues: [['C', -15, 14, -6], ['B', -8, -8, -3], ['G', 23, -22, -5]],
    }),
    'Clean Commercial': masterLook({
      curve: [-12, 11, -16], zones: [3, 5, -3], mid: [43, 4], key: [32, 26, -4, -8, 5],
      luma: [-22, 12, -21], print: [10, 4, 46], split: [211, 8, 43, 9], optics: [19, 10, 3, 0, 5],
      hues: [['R', 4, 8, 3], ['G', -5, 11, 6], ['B', 3, 15, 4]],
    }),
    'Soft Window Portrait': masterLook({
      curve: [13, 10, -37], zones: [7, 7, -8], mid: [27, 16], key: [33, 35, -7, -16, 9],
      luma: [-36, -12, -31], print: [-14, 8, 33], split: [236, 17, 45, 20], optics: [4, 35, 14, 12, 8],
      hues: [['Y', -6, -23, 6], ['G', 13, -30, -6], ['B', -8, -13, 6]],
    }),
    'Arid Noon': masterLook({
      curve: [-21, 4, -25], zones: [-1, 6, -8], mid: [42, 20], key: [58, 35, -13, 7, 8],
      luma: [-33, -4, -24], print: [16, 22, 32], split: [175, 15, 51, 31], optics: [22, 14, 19, 20, 8],
      hues: [['Y', -14, 8, 2], ['G', -22, -43, -8], ['C', 12, -7, 3]],
    }),
    'Indigo Tungsten': masterLook({
      curve: [-25, -12, -13], zones: [-12, -4, -3], mid: [258, 20], key: [28, 30, -7, 27, 8],
      luma: [-45, 11, -17], print: [25, -16, 35], split: [235, 37, 29, 36], optics: [17, 23, 29, 16, 23],
      hues: [['B', 14, 13, -3], ['R', 5, 17, 4], ['G', 10, -29, -5]],
    }),
    'Winter Concrete': masterLook({
      curve: [-16, 3, -30], zones: [5, 1, -5], mid: [183, 8], key: [30, 24, -6, 6, 4],
      luma: [-40, -22, -40], print: [16, -8, 40], split: [215, 22, 42, 6], optics: [15, 12, 3, 13, 11],
      hues: [['C', 13, -11, 7], ['G', 5, -38, -4], ['R', 4, 13, 3]],
    }),
    'Verdant Documentary': masterLook({
      curve: [-9, 8, -31], zones: [2, 3, -4], mid: [55, 8], key: [119, 45, -11, 15, 5],
      luma: [-25, 8, -30], print: [8, 12, 37], split: [184, 14, 62, 17], optics: [12, 10, 7, 12, 6],
      hues: [['G', -13, 18, 5], ['Y', -4, -11, 4], ['B', 4, -7, -3]],
    }),
    'Backlit Gold Skin': masterLook({
      curve: [5, 7, -37], zones: [8, 6, -11], mid: [37, 14], key: [27, 25, -8, -9, 8],
      luma: [-32, 9, -39], print: [7, 16, 47], split: [212, 18, 49, 37], optics: [9, 43, 27, 15, 13],
      hues: [['R', 7, -8, 4], ['Y', -14, 16, 4], ['C', 14, -8, 2]],
    }),
    'Surveillance Noir': masterLook({
      curve: [-36, -11, 11], zones: [-12, 3, 4], mid: [138, 6], key: [63, 52, -11, -16, 10],
      luma: [-86, -74, -85], print: [36, -9, 21], split: [188, 16, 65, 5], optics: [39, 14, 7, 31, 37, 52, 27],
      hues: [['R', 0, -29, 11], ['B', 0, -38, -9], ['G', 0, 10, 4]],
    }),
  },
  'Film Print': {
    'Amber Archive 16': masterLook({
      curve: [24, 7, -33], zones: [5, -2, -7], mid: [44, 21], key: [36, 32, -7, 21, 6],
      luma: [-47, -15, -53], print: [11, 27, 46], split: [191, 19, 42, 28], optics: [5, 28, 41, 53, 27, 66, 83],
      hues: [['R', 14, -18, 0], ['Y', -11, 12, 4], ['B', 8, -37, 0]],
    }),
    'Silver Retention': masterLook({
      curve: [-27, -10, -13], zones: [-9, 2, -1], mid: [205, 5], key: [31, 30, -5, 11, 10],
      luma: [-85, -55, -69], print: [45, 9, 16], split: [213, 17, 37, 13], optics: [23, 13, 14, 35, 18, 38, 76],
      hues: [['Y', -6, -18, 5], ['G', -8, -23, -7], ['B', -9, 18, -3]],
    }),
    'Ruby Print 35': masterLook({
      curve: [-24, 4, -25], zones: [-9, 7, -3], mid: [18, 19], key: [14, 35, -11, 26, -4],
      luma: [-34, 11, -23], print: [29, 16, 42], split: [219, 24, 37, 24], optics: [12, 26, 46, 30, 19],
      hues: [['R', -10, 24, -4], ['Y', -8, -19, 3], ['C', -8, 14, -8]],
    }),
    'Faded Family Reel': masterLook({
      curve: [29, 13, -39], zones: [15, 4, -10], mid: [58, 19], key: [47, 42, -10, 12, 9],
      luma: [-39, -18, -52], print: [-26, 19, 47], split: [174, 19, 48, 23], optics: [5, 35, 27, 47, 19, 57, 67],
      hues: [['G', -16, -34, -1], ['B', 11, -35, 6], ['R', 10, 7, 3]],
    }),
    'Blue Dye Print': masterLook({
      curve: [-11, 5, -22], zones: [-2, 3, -6], mid: [211, 19], key: [212, 42, 13, 22, 4],
      luma: [-36, 7, -27], print: [14, -24, 38], split: [228, 32, 38, 12], optics: [12, 16, 19, 25, 15],
      hues: [['B', -14, 29, 4], ['C', 13, 14, -4], ['Y', -8, -35, 0]],
    }),
    'Matte Gallery Print': masterLook({
      curve: [13, -3, -27], zones: [4, 4, -5], mid: [41, 8], key: [39, 38, -9, -9, 8],
      luma: [-52, -22, -42], print: [-17, 10, 54], split: [242, 14, 39, 14], optics: [9, 16, 8, 18, 12],
      hues: [['G', -12, -25, 3], ['B', -10, -18, 3], ['R', 4, -10, 0]],
    }),
    'Olive Reversal': masterLook({
      curve: [-14, 6, -18], zones: [-1, 3, -6], mid: [93, 24], key: [109, 50, -21, 12, 2],
      luma: [-22, 25, -35], print: [25, 23, 39], split: [167, 23, 57, 31], optics: [16, 29, 21, 27, 15],
      hues: [['G', -19, 25, 6], ['Y', 8, 18, -4], ['B', -11, -32, 0]],
    }),
    'High Key Pearl Print': masterLook({
      curve: [14, 20, -34], zones: [6, 6, -10], mid: [304, 7], key: [31, 25, 4, -17, 8],
      luma: [-29, -9, -59], print: [-19, -6, 52], split: [214, 21, 47, 12], optics: [6, 42, 10, 14, 4],
      hues: [['M', -10, -7, 6], ['R', 2, -17, 4], ['Y', -12, -14, 4]],
    }),
    'Burnt Copper Print': masterLook({
      curve: [-33, -9, -26], zones: [-9, -5, -6], mid: [28, 26], key: [24, 43, -10, 19, -5],
      luma: [-43, 5, -23], print: [39, 28, 37], split: [185, 23, 27, 35], optics: [19, 15, 39, 24, 27],
      hues: [['Y', -19, 8, -6], ['B', -10, -20, 0], ['R', 4, 15, 3]],
    }),
    'Panchromatic 35': masterLook({
      curve: [-35, 9, -22], zones: [-8, 3, 2], mid: [40, 6], key: [33, 55, 0, 0, 13],
      luma: [-100, -100, -100], print: [34, 0, 0], split: [213, 3, 45, 6], optics: [22, 21, 0, 44, 25, 47, 69],
      hues: [['R', 0, 0, 9], ['Y', 0, 0, 13], ['B', 0, 0, -12], ['C', 0, 0, -8]],
    }),
  },
  'Night Master': {
    'Violet Neon Broadcast': masterLook({
      curve: [-13, -15, -26], zones: [-4, -8, 8], mid: [266, 22], key: [310, 53, -18, 26, 6],
      luma: [-31, 10, 15], print: [23, -21, 42], split: [228, 36, 315, 36], optics: [22, 38, 25, 13, 24],
      hues: [['M', -16, 28, 7], ['C', 14, 18, 1], ['G', 14, -33, -6]],
    }),
    'Rain Sodium': masterLook({
      curve: [-16, -11, -32], zones: [-7, -8, -4], mid: [34, 24], key: [48, 42, -16, 37, 7],
      luma: [-42, -13, -20], print: [24, 13, 35], split: [211, 20, 39, 34], optics: [18, 36, 32, 24, 25],
      hues: [['Y', -17, 24, 7], ['B', -10, -17, 4], ['R', 10, 13, -4]],
    }),
    'Green Monitor': masterLook({
      curve: [-19, -9, -17], zones: [-9, 2, 3], mid: [140, 33], key: [140, 58, -7, 30, 9],
      luma: [-39, 20, -31], print: [28, -9, 46], split: [199, 25, 102, 24], optics: [31, 24, 8, 24, 28],
      hues: [['G', 16, 23, 10], ['C', -20, 11, 6], ['R', 9, -34, -6]],
    }),
    'Crimson Black Room': masterLook({
      curve: [-30, -17, -15], zones: [-11, -5, 5], mid: [353, 24], key: [354, 29, -8, 33, 8],
      luma: [-45, 1, -20], print: [31, 17, 37], split: [258, 27, 12, 34], optics: [23, 25, 42, 19, 31],
      hues: [['R', -11, 29, 5], ['M', 11, 10, -4], ['G', 8, -44, -7]],
    }),
    'Blue Hour Glass': masterLook({
      curve: [9, -12, -19], zones: [3, -7, 2], mid: [206, 20], key: [220, 45, -13, 22, 6],
      luma: [-33, 4, -28], print: [11, -12, 48], split: [228, 36, 183, 23], optics: [13, 29, 12, 13, 20],
      hues: [['B', -14, 26, 3], ['C', 8, 14, 4], ['Y', 9, -30, 3]],
    }),
    'Night Market Skin': masterLook({
      curve: [-14, 1, -28], zones: [4, 1, -4], mid: [322, 11], key: [29, 24, -5, -17, 12],
      luma: [-21, 7, -31], print: [17, 5, 46], split: [227, 24, 335, 19], optics: [16, 37, 24, 18, 18, 20, 80],
      hues: [['M', 11, 27, -5], ['C', 9, 17, 3], ['R', 4, -17, 8]],
    }),
    'Polar Searchlight': masterLook({
      curve: [-30, -12, -33], zones: [-3, -7, 11], mid: [190, 11], key: [183, 42, 11, 16, 7],
      luma: [-51, -13, -55], print: [27, -17, 43], split: [214, 38, 135, 9], optics: [39, 33, 17, 17, 36],
      hues: [['C', 10, 19, 7], ['B', -9, 17, -6], ['R', -8, -20, -5]],
    }),
    'Magenta Noir': masterLook({
      curve: [-30, -5, -22], zones: [-7, -3, 2], mid: [327, 14], key: [328, 46, -13, 15, 4],
      luma: [-61, -45, -42], print: [32, -8, 36], split: [244, 31, 333, 25], optics: [27, 36, 29, 29, 26],
      hues: [['M', 10, 31, 7], ['G', -9, -49, -9], ['Y', -10, -28, -3]],
    }),
    'Streetlight Wax': masterLook({
      curve: [16, -13, -37], zones: [9, -8, -4], mid: [40, 16], key: [35, 37, -6, 21, 5],
      luma: [-38, 5, -37], print: [-16, 22, 46], split: [208, 22, 47, 28], optics: [6, 46, 34, 22, 19],
      hues: [['Y', -6, 22, 5], ['G', 13, -28, -4], ['R', 9, 17, 6]],
    }),
    'Obsidian LED': masterLook({
      curve: [-38, -10, -30], zones: [-7, -3, 4], mid: [205, 9], key: [266, 43, 12, 23, 3],
      luma: [-55, 10, -12], print: [31, -19, 52], split: [226, 19, 256, 22], optics: [28, 29, 15, 11, 29],
      hues: [['B', 14, 23, 4], ['M', -19, 29, 9], ['Y', -4, -25, 3]],
    }),
  },
};
