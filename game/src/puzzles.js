// Puzzles: what happens when Mara arrives at a hotspot. Each action is
// decided by the story state, not by combining items at random: the key
// opens the chest, the lens lights the lamp, and the gull remembers what
// Mara has already done. One clear job: the rules of the three tasks.
import { DIALOGUE } from './config.js';
import { addItem, hasItem } from './state.js';
import { showDialogue } from './dialogue.js';

export function resolveHotspot(state, spotId) {
  if (spotId === 'key') return resolveKey(state);
  if (spotId === 'chest') return resolveChest(state);
  if (spotId === 'lamp') return resolveLamp(state);
  if (spotId === 'gull') return resolveGull(state);
}

function resolveKey(state) {
  if (state.flags.hasKey) {
    showDialogue(state, DIALOGUE.keyAgain.speaker, DIALOGUE.keyAgain.text);
    return;
  }
  state.flags.hasKey = true;
  addItem(state, 'key');
  showDialogue(state, DIALOGUE.keyTaken.speaker, DIALOGUE.keyTaken.text);
}

function resolveChest(state) {
  if (state.flags.chestOpened) {
    showDialogue(state, DIALOGUE.chestEmpty.speaker, DIALOGUE.chestEmpty.text);
    return;
  }
  if (!hasItem(state, 'key')) {
    showDialogue(state, DIALOGUE.chestLocked.speaker, DIALOGUE.chestLocked.text);
    return;
  }
  state.flags.chestOpened = true;
  addItem(state, 'lens');
  showDialogue(state, DIALOGUE.chestOpened.speaker, DIALOGUE.chestOpened.text);
}

function resolveLamp(state) {
  if (state.flags.lampLit) {
    showDialogue(state, DIALOGUE.lampDone.speaker, DIALOGUE.lampDone.text);
    return;
  }
  if (!hasItem(state, 'lens')) {
    showDialogue(state, DIALOGUE.lampNoLens.speaker, DIALOGUE.lampNoLens.text);
    return;
  }
  state.flags.lampLit = true;
  state.won = true;
  showDialogue(state, DIALOGUE.lampLit.speaker, DIALOGUE.lampLit.text);
}

function resolveGull(state) {
  state.flags.metGull = true;
  const branch = DIALOGUE.gull.find((line) => line.when(state));
  const line = branch ?? DIALOGUE.gull[DIALOGUE.gull.length - 1];
  showDialogue(state, line.speaker, line.text);
}

// Using an inventory item on a hotspot: the wick and flask are flavour —
// the game answers honestly instead of pretending everything combines.
export function useItemOnHotspot(state, itemId, spotId) {
  if (itemId === 'key' && spotId === 'chest') {
    state.walkTarget = null;
    resolveChest(state);
    return true;
  }
  if (itemId === 'lens' && spotId === 'lamp') {
    state.walkTarget = null;
    resolveLamp(state);
    return true;
  }
  if (itemId === 'flask' && spotId === 'lamp') {
    showDialogue(state, 'Mara', 'The lamp is full of oil already — it is the lens that is missing, not the fuel.');
    return true;
  }
  if (itemId === 'wick' && spotId === 'lamp') {
    showDialogue(state, 'Mara', 'A fresh wick will not help while the lens cradle stands empty.');
    return true;
  }
  showDialogue(state, 'Mara', 'That does nothing here. The story wants the right thing in the right place.');
  return true;
}
