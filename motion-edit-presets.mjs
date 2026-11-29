// Text profiles use the same staggered selectors and matte engine as the title presets.
const captions = [
  ['caption-gate','Caption Gate','word','forward',[.075,.29,.86,.13,0,.44,0,.11,.06,0,0,1,-1],{curve:'strike'},'Short baseline matte, sharp word stagger and a long reading hold.'],
  ['quiet-focus','Quiet Focus','word','forward',[.095,.35,.86,.13,.045,.12,.025,0,.32,0,0,0,1],{curve:'smooth'},'Focus travels through one word at a time, then holds the whole subtitle.'],
  ['baseline-cascade','Baseline Cascade','grapheme','forward',[.16,.42,.85,.14,0,.66,.12,.14,.09,0,0,1,-1],{curve:'smooth'},'Letters pass a fixed baseline with slight compression on entry.'],
  ['line-splice','Line Splice','line','alternating',[.12,.37,.83,.16,.35,.52,-.14,.19,.13,0,3,1,-1],{axis:'horizontal',curve:'fold',alternateMask:true},'Each line uses an opposing horizontal matte and a modest counter-rotation.'],
  ['center-underline','Center Aperture','word','center',[.10,.36,.86,.13,0,.12,-.20,.19,.06,0,0,1,1],{axis:'vertical-iris',curve:'smooth'},'A centered slit opens toward the top and bottom with fixed tracking.'],
  ['beat-lockup','Beat Lockup','word','edges',[.065,.31,.84,.15,.08,-.51,.19,.28,.13,0,-3,1,1],{curve:'strike',impact:.62},'Two word blocks hit the grid, compress, and settle quickly.'],
  ['reverse-registration','Reverse Registration','grapheme','reverse',[.14,.38,.82,.16,-.42,.05,.04,0,.09,0,0,1,1],{axis:'horizontal',curve:'accelerate'},'A reverse character order with a lateral cut and a clean hold.'],
  ['split-beat','Split Beat','word','alternating',[.14,.39,.80,.18,-.48,.26,-.10,.26,.18,0,4,1,-1],{axis:'horizontal',curve:'strike',alternateMask:true,impact:.31},'Alternating words punch in from opposite directions and return on exit.'],
  ['frame-lift','Frame Lift','line','forward',[.075,.33,.86,.13,0,.64,.03,.12,.21,0,0,1,-1],{curve:'smooth'},'Full lines rise into a baseline reveal with a short directional defocus.'],
  ['hinge-credit','Hinge Credit','grapheme','edges',[.13,.42,.83,.16,.035,.20,-.53,.19,.09,0,9,1,-1],{axis:'horizontal-iris',curve:'fold'},'Inward tracking and thin glyph hinges for title cards and credits.'],
  ['track-spring','Track Spring','grapheme','center',[.12,.39,.83,.16,.54,.21,.22,.28,.09,0,0,0,1],{curve:'strike',impact:.55},'Staggered glyphs overshoot into slightly compressed tracking, then relax.'],
  ['match-caption','Match Caption','word','reverse',[.075,.23,.88,.11,.16,0,.03,0,.06,0,0,1,-1],{axis:'horizontal',curve:'strike'},'Fast reverse word reveal and a long read window for cuts with dialogue.'],
];

export const editorialText = captions.map(([id,name,unit,order,values,signature,description])=>[
  id,name,unit,order,values,description,signature,
]);

// Time, horizontal and vertical offset in short sides, scale, and roll in degrees.
export const editZoom = [
  ['beat-overshoot','Beat Overshoot','Short push with a strong overshoot and a restrained rest.',[[0,0,0,1],[.32,0,0,1.03],[.42,.035,-.029,1.58,-2.2],[.56,.021,-.024,1.33,.9],[.72,.024,-.024,1.39,0],[1,.024,-.024,1.39,0]]],
  ['breathing-lens','Breathing Lens','Slow asymmetric lens breathing with a stable baseline.',[[0,0,0,1.09],[.23,.007,-.008,1.13],[.54,.015,-.018,1.27],[.8,.004,-.006,1.18],[1,0,0,1.12]]],
  ['match-exit','Match Cut Exit','Build speed near the cut and end in a tight crop.',[[0,0,0,1],[.51,0,0,1.035],[.75,-.014,.012,1.14],[.89,-.034,.032,1.38],[1,-.052,.05,1.84]]],
  ['match-enter','Match Cut Entry','Start tight, pull through the cut and then rest on the full frame.',[[0,-.052,.05,1.84],[.11,-.034,.032,1.38],[.25,-.014,.012,1.14],[.49,0,0,1.035],[1,0,0,1]]],
  ['diagonal-catch','Diagonal Catch','Push toward a diagonal point, overshoot it and return.',[[0,0,0,1],[.33,-.02,.022,1.12],[.51,-.124,.09,1.55,-2.4],[.69,-.078,.058,1.42,1],[1,-.087,.065,1.43,0]]],
  ['reframe-lock','Reframe Lock','Tight crop with a short lateral correction after the push.',[[0,0,0,1],[.32,.01,-.012,1.32],[.51,-.064,.027,1.42,-1.5],[.66,-.047,.025,1.42,.55],[1,-.05,.025,1.42]]],
  ['rolling-pull','Rolling Pullback','Reverse roll fades during a lens pull.',[[0,-.065,.032,1.58,6],[.24,-.052,.025,1.46,4],[.53,-.021,.014,1.27,-1.8],[.77,-.006,.006,1.09,.65],[1,0,0,1,0]]],
  ['three-hit-lens','Three-Hit Lens','Three short accents, each stronger than the last.',[[0,0,0,1],[.17,0,0,1.20],[.28,0,0,1.06],[.44,0,0,1.32],[.57,0,0,1.11],[.72,0,0,1.50],[.87,0,0,1.24],[1,0,0,1.24]]],
  ['rack-and-return','Rack and Return','A long hold at the closer focal length with a soft return.',[[0,0,0,1],[.21,.02,-.02,1.23],[.38,.024,-.025,1.37],[.64,.024,-.025,1.37],[.85,.013,-.008,1.16],[1,0,0,1]]],
  ['track-arcline','Track Arc','Changes direction through a shallow arc while holding crop.',[[0,-.08,.05,1.30,-1],[.30,-.048,-.05,1.42,1.3],[.63,.057,-.028,1.45,1.7],[1,.08,.039,1.30,0]]],
  ['hand-off-push','Hand-Off Push','A medium jump and then an opposing second move.',[[0,0,0,1],[.27,.02,.036,1.29,1.5],[.45,.017,.028,1.23,.6],[.69,-.065,-.025,1.56,-2.1],[1,-.05,-.02,1.46]]],
  ['impact-slingshot','Impact Slingshot','Pullback anticipates a fast, short impact zoom.',[[0,0,0,1.15],[.30,0,0,1.15],[.44,.005,.01,1.035],[.52,-.038,-.04,1.59,-1.4],[.65,-.014,-.018,1.28,.6],[1,-.018,-.018,1.33]]],
  ['float-in','Float In','Late lift and gentle close for slow motion graphics.',[[0,0,0,1],[.25,.003,.005,1.025],[.51,.015,.013,1.11],[.77,.025,-.012,1.25],[1,.029,-.031,1.33]]],
  ['vertical-punch','Vertical Punch','A vertical punch on the beat with minimal pan.',[[0,0,0,1],[.35,0,.011,1.08],[.45,.005,-.077,1.42,-.45],[.61,0,-.033,1.28,.32],[1,0,-.04,1.31]]],
  ['crash-rollback','Crash Rollback','A hard zoom into a rotating frame followed by a fast rollback.',[[0,0,0,1],[.29,0,0,1],[.41,.03,.045,1.67,5.2],[.56,.019,.018,1.37,-2.6],[.76,.006,.01,1.12,.85],[1,0,0,1,0]]],
  ['parallax-settle','Parallax Settle','Long off-center move with separated pan and scale easing.',[[0,0,0,1],[.27,-.023,.011,1.13],[.54,-.066,.027,1.27],[.87,-.07,.034,1.47],[1,-.07,.034,1.49]]],
];

// Time, horizontal and vertical offset in short sides, and roll in degrees.
export const editShake = [
  ['impact-rebound','Impact Rebound','Opposing translation and roll with a damped rebound.',[[.19,0,0,0],[.25,.064,-.076,4.6],[.33,-.048,.043,-3.2],[.43,.031,-.022,1.6],[.55,-.013,.009,-.7],[.71,0,0,0]]],
  ['bass-kick','Bass Kick','Downward jump with a tight higher-frequency recovery.',[[.30,0,0,0],[.36,.006,.089,-1.8],[.41,-.005,-.043,1.35],[.47,.003,.022,-.8],[.55,0,-.008,.28],[.67,0,0,0]]],
  ['whip-transfer','Whip Transfer','Left anticipation, hard right hit, then a smaller return.',[[.17,0,0,0],[.30,-.038,.007,-.8],[.39,.097,-.015,2.8],[.49,-.04,.017,-1.7],[.62,.014,-.004,.5],[.76,0,0,0]]],
  ['three-point-hit','Three-Point Hit','Three independent accents on changing axes.',[[.12,0,0,0],[.18,.042,-.026,1.7],[.27,0,0,0],[.41,0,0,0],[.47,-.067,.027,-3.1],[.56,0,0,0],[.67,0,0,0],[.73,.037,.063,2.8],[.87,0,0,0]]],
  ['shoulder-reframe','Shoulder Reframe','Uneven camera corrections with the weight of a handheld rig.',[[.06,0,0,0],[.21,.025,-.014,1.1],[.32,-.018,.009,-.7],[.50,-.027,.019,-1.4],[.64,.018,.011,.8],[.76,-.006,-.009,-.36],[.94,0,0,0]]],
  ['roll-counter','Roll Counter','Fast angular hit with opposite translation.',[[.25,0,0,0],[.34,.028,-.006,-6.3],[.43,-.03,.01,4.0],[.55,.012,.002,-1.75],[.67,-.008,0,.65],[.80,0,0,0]]],
  ['footfall','Footfall','Two downward steps with unequal weight and a natural lift.',[[.10,0,0,0],[.22,-.009,-.025,-.7],[.29,.012,.047,.85],[.42,0,0,0],[.57,.013,-.019,.5],[.63,-.013,.064,-1.1],[.81,0,0,0]]],
  ['plate-rattle','Plate Rattle','Tight, irregular vibration following a single strong impulse.',[[.27,0,0,0],[.32,.038,-.027,2.1],[.37,-.039,.014,-1.4],[.404,.029,.022,.85],[.46,-.028,-.011,-.6],[.495,.016,.005,.45],[.54,-.009,-.008,-.35],[.70,0,0,0]]],
  ['switchback','Switchback','Camera reverses across a diagonal with a brief neutral gap.',[[.14,0,0,0],[.25,.069,.046,2.7],[.35,-.03,-.019,-.95],[.47,0,0,0],[.59,0,0,0],[.67,-.062,-.052,-2.4],[.82,.017,.015,.75],[.92,0,0,0]]],
  ['shutter-jolt','Shutter Jolt','An almost frame-length hit, quick correction and abrupt rest.',[[.40,0,0,0],[.44,.067,.016,3],[.47,-.045,-.013,-1.5],[.52,.012,.004,.52],[.59,0,0,0]]],
  ['cinema-bump','Cinema Bump','Broad low-frequency bump with a subtle rollback.',[[.16,0,0,0],[.30,-.014,.018,-.8],[.43,.027,-.051,2.65],[.61,-.014,.024,-1.2],[.83,0,0,0]]],
  ['suspended-rig','Suspended Rig','Soft pendulum roll with asymmetric travel and release.',[[.06,0,0,0],[.25,-.041,.016,-2.7],[.52,.054,-.018,3.1],[.75,-.025,.011,-1.5],[.95,0,0,0]]],
  ['cut-kick-in','Cut Kick In','Impact at the opening frame with staggered recovery.',[[0,-.060,.054,-3.8],[.11,.048,-.034,2.7],[.24,-.029,.022,-1.5],[.41,.014,-.009,.6],[.61,0,0,0]]],
  ['cut-kick-out','Cut Kick Out','A quiet lead-in followed by increasing shake into the cut.',[[.39,0,0,0],[.59,.014,-.009,.6],[.76,-.029,.022,-1.5],[.89,.048,-.034,2.7],[1,-.060,.054,-3.8]]],
  ['aftershock','Aftershock','Heavy primary hit with two small late aftershocks.',[[.16,0,0,0],[.23,.070,-.053,3.1],[.34,-.037,.024,-1.7],[.48,0,0,0],[.57,.021,.02,.95],[.65,0,0,0],[.72,-.012,-.012,-.55],[.86,0,0,0]]],
  ['axis-swap','Axis Swap','Starts on X, then transfers the energy to Y and roll.',[[.17,0,0,0],[.26,.071,.004,-1.5],[.36,-.046,-.011,1.9],[.48,.008,.054,3.0],[.60,-.002,-.031,-1.1],[.78,0,0,0]]],
];
