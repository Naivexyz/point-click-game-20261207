// Main: the game loop, input wiring and the render call. Reads ?shot=
// to stage a fixed frame for screenshots, ?selftest=1 for a headless
// logic check. Everything else lives in its own file.
import { VIEW, DIALOGUE } from './config.js';
import { createGameState } from './state.js';
import { drawScene } from './painter.js';
import {
  canvasCursor,
  handleClick,
  handleInventoryClick,
  inventorySlotAt,
  updateHover,
  updateWalking,
} from './hotspots.js';
import { updateDialogue, showDialogue } from './dialogue.js';
import { stageShot } from './shots.js';
import { playLamp, playPickup, playTalk, playUnlock, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotKind = params.get('shot');
const selftest = params.get('selftest') === '1';

let state = createGameState();
let lastFlags = { ...state.flags };

// Opening line, so the first frame already shows a dialogue line.
showDialogue(state, DIALOGUE.intro.speaker, DIALOGUE.intro.text);

if (shotKind) {
  state = stageShot(shotKind, state);
  lastFlags = { ...state.flags };
}

function toSceneCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = VIEW.width / rect.width;
  const scaleY = VIEW.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = toSceneCoords(event);
  updateHover(state, p.x, p.y);
  canvas.style.cursor = canvasCursor(state);
});

canvas.addEventListener('click', (event) => {
  unlockAudio();
  const p = toSceneCoords(event);
  if (state.won) {
    state = createGameState();
    lastFlags = { ...state.flags };
    showDialogue(state, DIALOGUE.intro.speaker, DIALOGUE.intro.text);
    return;
  }
  const slot = inventorySlotAt(state, p.x, p.y);
  if (slot >= 0) {
    handleInventoryClick(state, slot);
    return;
  }
  handleClick(state, p.x, p.y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'r' || event.key === 'R') {
    state = createGameState();
    lastFlags = { ...state.flags };
    showDialogue(state, DIALOGUE.intro.speaker, DIALOGUE.intro.text);
    return;
  }
  if (event.key >= '1' && event.key <= '4') {
    const index = Number(event.key) - 1;
    if (index < state.inventory.length) handleInventoryClick(state, index);
  }
  if (event.key === 'Escape' && state.dialogue) {
    state.dialogue = null;
  }
});

function playFlagSounds() {
  if (state.flags.hasKey && !lastFlags.hasKey) playPickup();
  if (state.flags.chestOpened && !lastFlags.chestOpened) playUnlock();
  if (state.flags.lampLit && !lastFlags.lampLit) playLamp();
  if (state.flags.metGull && !lastFlags.metGull) playTalk();
  lastFlags = { ...state.flags };
}

function update(dt) {
  state.time += dt;
  updateWalking(state, dt);
  updateDialogue(state, dt);
  for (const r of state.ripples) r.age += dt * 1.4;
  state.ripples = state.ripples.filter((r) => r.age < 1);
  playFlagSounds();
  // Keep Mara on the path: she walks the shore line, never into the sea.
  state.mara.x = Math.max(60, Math.min(1220, state.mara.x));
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  drawScene(ctx, state);
  requestAnimationFrame(frame);
}

if (selftest) {
  // Headless logic check: solve the whole game by script and report.
  const { resolveHotspot } = await import('./puzzles.js');
  const lines = [];
  const t = createGameState();
  lines.push(`start inventory: ${t.inventory.join(',')}`);
  resolveHotspot(t, 'key');
  lines.push(`after key: hasKey=${t.flags.hasKey} inventory=${t.inventory.join(',')}`);
  resolveHotspot(t, 'gull');
  lines.push(`gull remembers key: ${t.dialogue.text.slice(0, 40)}...`);
  resolveHotspot(t, 'chest');
  lines.push(`after chest: opened=${t.flags.chestOpened} inventory=${t.inventory.join(',')}`);
  resolveHotspot(t, 'lamp');
  lines.push(`after lamp: lit=${t.flags.lampLit} won=${t.won}`);
  resolveHotspot(t, 'gull');
  lines.push(`gull after win: ${t.dialogue.text.slice(0, 40)}...`);
  lines.push(t.won && t.inventory.includes('lens') ? 'SELFTEST OK' : 'SELFTEST FAIL');
  document.title = lines.join(' | ');
  const pre = document.createElement('pre');
  pre.id = 'selftest';
  pre.textContent = lines.join('\n');
  document.body.appendChild(pre);
  drawScene(ctx, t);
} else if (shotKind) {
  // Staged screenshot: one settled frame, no animation loop needed, but
  // keep a slow loop so the headless capture sees the settled frame.
  drawScene(ctx, state);
  // Signal the screenshot driver that the frame is ready to capture.
  window.__shotReady = true;
  requestAnimationFrame(frame);
} else {
  requestAnimationFrame(frame);
}
