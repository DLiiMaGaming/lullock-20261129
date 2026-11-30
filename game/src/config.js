// Lullock — tuning and palette. One calm place for every number the game
// uses, so the feel can be retuned without touching the logic.

export const CONFIG = {
  // Canvas the game draws in (letterboxed to the window, screenshots 1280x800).
  width: 1280,
  height: 800,

  // The night dial.
  centreX: 640,
  centreY: 415,
  ringRadius: 250,
  starRadius: 30,
  nestRadius: 34,

  // Eight sleepy stars ride the ring; eight nests wait on the dial.
  // Each star's nest sits at a different turn of the ring, so turning the
  // ring lines up at most one star at a time. Angles in degrees.
  starAngles: [0, 45, 90, 135, 180, 225, 270, 315],
  nestAngles: [10, 105, 200, 290, 30, 125, 220, 310],
  // How close a star must be to its nest (degrees) before it can be tucked in.
  settleWindowDeg: 7,

  // Turning the ring: slow on purpose. Degrees per second at most.
  maxTurnSpeedDeg: 22,
  keyTurnSpeedDeg: 14,
  // The ring drifts on its own, barely, when nobody is touching it.
  idleDriftDeg: 0.8,
  dragDegreesPerPixel: 0.22,

  // The scene dims one eighth per tucked star, eased, never jumping.
  duskEasePerSecond: 0.55,
  // The dimming curve: dusk follows (settled/8) raised to this power, so
  // the room deepens faster mid-session and the opening-to-close contrast
  // reads clearly. 1 would be linear; lower is a deeper mid-session.
  duskCurvePower: 0.72,
  // The hum quiets with the light: gain falls to this fraction by full dusk.
  humQuietFloor: 0.22,

  // The closing breathing cue: three slow breaths, in then out.
  breathInSeconds: 4.5,
  breathOutSeconds: 5.5,
  breathCount: 3,
  breathCircleMin: 70,
  breathCircleMax: 210,
  // A short hush between the last tucked star and the first breath.
  // Long enough to feel the quiet arrive, short enough to stay a hush.
  hushSeconds: 2.6,

  // Palette: low-contrast dusk, readable as it darkens.
  palette: {
    // Opening sky (dusk 0) -> closing sky (dusk 1).
    skyTopStart: '#3a4a7a',
    skyTopEnd: '#0d1026',
    skyBottomStart: '#7d6a9e',
    skyBottomEnd: '#1a1433',
    moon: '#f2e8c9',
    moonGlow: '#e8d9a8',
    star: '#ffe9a8',
    starSettled: '#cfe3ff',
    nest: '#9a8fc0',
    nestReady: '#ffe9a8',
    ring: '#6f6390',
    text: '#efe7d6',
    textDim: '#b9aecf',
    hint: '#a89cc4',
  },
};

// The eight stars, each with a name of its own. Names are part of the
// bedtime feel: the game tucks "Moth", "Pip" and friends in, one by one.
export const STAR_NAMES = [
  'Moth',
  'Pip',
  'Wren',
  'Soot',
  'Luma',
  'Fern',
  'Noct',
  'Ember',
];
