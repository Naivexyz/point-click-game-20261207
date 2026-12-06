// Shots: deterministic staged frames for the screenshots, so each one is a
// real render of the game's own code at a meaningful moment — arrival,
// the key found, the chest opened, the lamp lit. The state stays a real
// game state; only the moment is chosen.
import { DIALOGUE } from './config.js';
import { addItem } from './state.js';
import { showDialogue } from './dialogue.js';

function finishDialogue(state) {
  if (state.dialogue) state.dialogue.shown = state.dialogue.text.length;
}

export function stageShot(kind, state) {
  state.time = 2.5;
  state.ripples = [];
  if (kind === 'arrival') {
    state.mara.x = 300;
    state.mara.facing = 1;
    showDialogue(state, DIALOGUE.intro.speaker, DIALOGUE.intro.text);
  } else if (kind === 'key') {
    state.flags.hasKey = true;
    state.flags.metGull = true;
    addItem(state, 'key');
    state.mara.x = 540;
    state.mara.facing = 1;
    const line = DIALOGUE.gull.find((entry) => entry.when(state));
    showDialogue(state, line.speaker, line.text);
  } else if (kind === 'chest') {
    state.flags.hasKey = true;
    state.flags.chestOpened = true;
    addItem(state, 'key');
    addItem(state, 'lens');
    state.mara.x = 780;
    state.mara.facing = 1;
    showDialogue(state, DIALOGUE.chestOpened.speaker, DIALOGUE.chestOpened.text);
  } else if (kind === 'light') {
    state.flags.hasKey = true;
    state.flags.chestOpened = true;
    state.flags.lampLit = true;
    addItem(state, 'key');
    addItem(state, 'lens');
    state.mara.x = 940;
    state.mara.facing = 1;
    // Lit but before the win overlay, so the beam and the scene stay visible.
    showDialogue(state, DIALOGUE.lampLit.speaker, DIALOGUE.lampLit.text);
  }
  finishDialogue(state);
  return state;
}
