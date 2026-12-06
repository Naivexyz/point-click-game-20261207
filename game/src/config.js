// The Last Light of Gull Rock — configuration: palette, scene geometry,
// hotspot layout, dialogue script and the three tasks. One clear job: data,
// no drawing and no game logic here.
export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  skyTop: '#1c2450',
  skyMid: '#4a3a6e',
  skyLow: '#c96f3f',
  horizon: '#e8a558',
  seaDeep: '#16283e',
  seaLight: '#2e5a72',
  rockDark: '#2b2622',
  rockLight: '#5d4a38',
  towerWhite: '#e9e0c8',
  towerShade: '#b8a888',
  lampGlass: '#3a2f22',
  cottageWall: '#8a6a4a',
  cottageRoof: '#5e3a2e',
  wood: '#6b4a2f',
  woodLight: '#8a6540',
  maraCoat: '#b03a2e',
  maraSkin: '#e8c39a',
  maraHair: '#2e2018',
  gold: '#e8b84a',
  goldBright: '#ffd97a',
  ink: '#241a12',
  parchment: '#f2e7c9',
  dialogueBg: 'rgba(24, 16, 10, 0.88)',
};

// Hotspots are circles in scene space. `verb` is the cursor label,
// `walkTo` is where Mara stops before the action fires.
export const HOTSPOTS = [
  {
    id: 'key',
    label: 'Brass key',
    verb: 'Take the brass key',
    x: 236, y: 300, r: 34,
    walkTo: { x: 268, y: 470 },
  },
  {
    id: 'gull',
    label: 'Barnacle the gull',
    verb: 'Talk to Barnacle',
    x: 596, y: 372, r: 44,
    walkTo: { x: 560, y: 470 },
  },
  {
    id: 'chest',
    label: 'Old sea chest',
    verb: 'Open the sea chest',
    x: 872, y: 486, r: 46,
    walkTo: { x: 830, y: 500 },
  },
  {
    id: 'lamp',
    label: 'The great lamp',
    verb: 'Light the great lamp',
    x: 1062, y: 128, r: 52,
    walkTo: { x: 1000, y: 500 },
  },
];

// The three tasks, shown as a small checklist in the corner.
export const TASKS = [
  { id: 'key', text: 'Find the brass key' },
  { id: 'chest', text: 'Open the sea chest' },
  { id: 'lamp', text: 'Relight the great lamp' },
];

// Dialogue script. The gull remembers what Mara has done: each line picks
// the first branch whose `when` state holds, so the bird never repeats
// itself and never forgets a deed.
export const DIALOGUE = {
  intro: {
    speaker: 'Mara',
    text: 'The lamp is dark, the ferry rounds the point at dawn, and the lens is gone. One night to put Gull Rock right.',
  },
  keyTaken: {
    speaker: 'Mara',
    text: 'The brass key — still warm from the sun. It fits the sea chest, if the chest still remembers its lock.',
  },
  keyAgain: {
    speaker: 'Mara',
    text: 'Nothing left on the hook but a nail and the smell of salt.',
  },
  chestLocked: {
    speaker: 'Mara',
    text: 'Locked tight. The keyhole is shaped like a gull — someone had a sense of humour.',
  },
  chestOpened: {
    speaker: 'Mara',
    text: 'There it is — the Fresnel lens, wrapped in oilcloth. Heavy as a promise.',
  },
  chestEmpty: {
    speaker: 'Mara',
    text: 'Empty now, save for a smell of tar and a postcard from 1911.',
  },
  lampNoLens: {
    speaker: 'Mara',
    text: 'The lamp is dark and its cradle is empty. No lens, no light — the sea chest must hold it.',
  },
  lampLit: {
    speaker: 'Mara',
    text: 'Light! The beam is out over the water — the ferry will see Gull Rock tonight.',
  },
  lampDone: {
    speaker: 'Mara',
    text: 'The beam turns, steady as a heartbeat. Gull Rock is lit again.',
  },
  gull: [
    {
      when: (s) => s.flags.lampLit,
      speaker: 'Barnacle',
      text: 'CAW! The light is back, keeper! Even the fish are applauding. Mostly.',
    },
    {
      when: (s) => s.flags.chestOpened && !s.flags.lampLit,
      speaker: 'Barnacle',
      text: 'You found the lens! The lamp cradle is up the tower, keeper. Mind the third step — it minds everyone.',
    },
    {
      when: (s) => s.flags.hasKey && !s.flags.chestOpened,
      speaker: 'Barnacle',
      text: 'That key opens the sea chest, keeper. I watched the old keeper hide the lens in it, forty winters ago. I remember everything. I am a gull.',
    },
    {
      when: (s) => !s.flags.hasKey,
      speaker: 'Barnacle',
      text: 'The key? On the hook by the cottage door, where it has hung since the old keeper\'s time. I never forget a shiny thing.',
    },
  ],
  winTitle: 'GULL ROCK IS LIT AGAIN',
  winText: 'The beam sweeps the black water and the night ferry turns toward home. Mara hangs the key back on its hook — some things are worth keeping. THE END — click to play again.',
};
