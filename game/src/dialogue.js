// Dialogue: the bottom dialogue box with a speaker name and a typewriter
// reveal. Clicking while a line is typing finishes it at once; clicking
// again dismisses it. Nothing here knows about puzzles.
import { PALETTE, VIEW } from './config.js';

export const DIALOGUE_BOX = { x: 90, y: 556, w: 1100, h: 96 };

export function showDialogue(state, speaker, text) {
  state.dialogue = { speaker, text, shown: 0 };
  state.dialogueDone = false;
}

export function updateDialogue(state, dt) {
  const d = state.dialogue;
  if (!d || d.shown >= d.text.length) return;
  d.shown = Math.min(d.text.length, d.shown + dt * 46);
  if (d.shown >= d.text.length) state.dialogueDone = true;
}

// Returns true when the click was consumed by the dialogue box.
export function clickDialogue(state) {
  const d = state.dialogue;
  if (!d) return false;
  if (d.shown < d.text.length) {
    d.shown = d.text.length;
    state.dialogueDone = true;
  } else {
    state.dialogue = null;
    state.dialogueDone = false;
  }
  return true;
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const box = DIALOGUE_BOX;
  ctx.save();
  ctx.fillStyle = PALETTE.dialogueBg;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Speaker tab.
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, box.x + 18, box.y - 14, 150, 28, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(d.speaker.toUpperCase(), box.x + 93, box.y);
  // Typed text.
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '19px Georgia, serif';
  ctx.textAlign = 'left';
  const visible = d.text.slice(0, Math.floor(d.shown));
  const lines = wrapText(ctx, visible, box.w - 48);
  lines.forEach((line, i) => {
    ctx.fillText(line, box.x + 24, box.y + 30 + i * 26);
  });
  // "click to continue" blink once the line is complete.
  if (d.shown >= d.text.length && Math.floor(state.time * 2) % 2 === 0) {
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', box.x + box.w - 18, box.y + box.h - 14);
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
