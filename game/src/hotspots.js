// Hotspots: pointer tracking, hover state and click dispatch. A click on a
// hotspot sends Mara walking to it; the action fires when she arrives, so
// walking and using answer at once. A click elsewhere just walks her there.
import { HOTSPOTS } from './config.js';
import { hotspotAt } from './state.js';
import { clickDialogue } from './dialogue.js';
import { resolveHotspot, useItemOnHotspot } from './puzzles.js';

export function updateHover(state, x, y) {
  state.mouse.x = x;
  state.mouse.y = y;
  const spot = hotspotAt(state, x, y);
  state.hovered = spot ? spot.id : null;
}

export function canvasCursor(state) {
  return state.hovered ? 'pointer' : 'default';
}

// Returns true when the click was handled here (so main.js skips its default).
export function handleClick(state, x, y) {
  if (state.won) return false; // the win overlay handles its own click.
  if (clickDialogue(state)) return true;
  state.ripples.push({ x, y, age: 0 });
  const spot = hotspotAt(state, x, y);
  if (spot) {
    if (state.selectedItem) {
      useItemOnHotspot(state, state.selectedItem, spot.id);
      state.selectedItem = null;
      return true;
    }
    walkToHotspot(state, spot);
    return true;
  }
  // Plain ground: walk there, no action.
  state.pendingAction = null;
  state.walkTarget = { x: clampWalk(x), y: 560 };
  return true;
}

export function walkToHotspot(state, spot) {
  state.pendingAction = spot.id;
  state.walkTarget = { x: spot.walkTo.x, y: 560 };
}

// Called every frame: move Mara toward her target, then fire the action.
export function updateWalking(state, dt) {
  const m = state.mara;
  if (!state.walkTarget) {
    m.walking = false;
    return;
  }
  const dx = state.walkTarget.x - m.x;
  const speed = 260;
  if (Math.abs(dx) <= speed * dt) {
    m.x = state.walkTarget.x;
    m.walking = false;
    state.walkTarget = null;
    const action = state.pendingAction;
    state.pendingAction = null;
    if (action) resolveHotspot(state, action);
    return;
  }
  m.facing = dx > 0 ? 1 : -1;
  m.x += Math.sign(dx) * speed * dt;
  m.step += dt;
  m.walking = true;
}

export function clampWalk(x) {
  return Math.max(60, Math.min(1220, x));
}

// The inventory strip: which slot, if any, sits under this point.
export function inventorySlotAt(state, x, y) {
  if (y < 656 || y > 720) return -1;
  const index = Math.floor((x - 122) / 74);
  if (index < 0 || index >= state.inventory.length) return -1;
  return index;
}

export function handleInventoryClick(state, index) {
  const id = state.inventory[index];
  if (!id) return;
  state.selectedItem = state.selectedItem === id ? null : id;
}
