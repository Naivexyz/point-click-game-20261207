// Game state: one object holds everything the game remembers — Mara's
// position, the inventory, the flags the gull reads, the dialogue on screen
// and the win. Pure data plus small helpers; no drawing here.
import { HOTSPOTS } from './config.js';

export const INVENTORY_ITEMS = {
  flask: { id: 'flask', name: 'Oil flask', glyph: 'flask' },
  wick: { id: 'wick', name: 'Spare wick', glyph: 'wick' },
  key: { id: 'key', name: 'Brass key', glyph: 'key' },
  lens: { id: 'lens', name: 'Fresnel lens', glyph: 'lens' },
};

export function createGameState() {
  return {
    // Mara starts by the cottage door, facing the scene.
    mara: { x: 300, y: 470, facing: 1, walking: false, step: 0 },
    // Where Mara is walking to, and what to do when she arrives.
    walkTarget: null,
    pendingAction: null,
    // Inventory always shows at least two objects: flask and wick.
    inventory: ['flask', 'wick'],
    selectedItem: null,
    flags: { hasKey: false, chestOpened: false, lampLit: false, metGull: false },
    // Dialogue on screen: { speaker, text, shown } — `shown` grows by typewriter.
    dialogue: null,
    dialogueDone: false,
    hovered: null,
    mouse: { x: -1, y: -1 },
    time: 0,
    won: false,
    // Small juice: click ripples, floating motes.
    ripples: [],
    motes: Array.from({ length: 26 }, (_, i) => ({
      x: (i * 173) % 1280, y: 120 + ((i * 97) % 380),
      r: 1 + (i % 3) * 0.7, speed: 6 + (i % 5) * 3, phase: i * 0.7,
    })),
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
}

export function hotspotAt(state, x, y) {
  for (const spot of HOTSPOTS) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
  }
  return null;
}

export function taskDone(state, id) {
  if (id === 'key') return state.flags.hasKey;
  if (id === 'chest') return state.flags.chestOpened;
  if (id === 'lamp') return state.flags.lampLit;
  return false;
}
