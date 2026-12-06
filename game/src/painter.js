// Painter: everything the eye sees — the painted dusk scene, the props, Mara
// the keeper, the inventory strip, the task list, hotspot glows and the win
// overlay. All art is drawn with canvas shapes; no image files. One clear
// job: drawing, driven by state, never changing it.
import { DIALOGUE, HOTSPOTS, PALETTE, TASKS, VIEW } from './config.js';
import { INVENTORY_ITEMS, taskDone } from './state.js';
import { DIALOGUE_BOX, drawDialogue, roundRect } from './dialogue.js';

const GROUND_Y = 560;

export function drawScene(ctx, state) {
  drawSky(ctx, state);
  drawSea(ctx, state);
  drawCottage(ctx, state);
  drawTower(ctx, state);
  drawRailingAndGull(ctx, state);
  drawGround(ctx, state);
  drawChest(ctx, state);
  drawKeyHook(ctx, state);
  drawMara(ctx, state);
  drawHotspotGlows(ctx, state);
  drawMotes(ctx, state);
  drawRipples(ctx, state);
  // Painterly vignette: darken the frame edges so the eye rests on the scene.
  const vignette = ctx.createRadialGradient(640, 340, 300, 640, 360, 760);
  vignette.addColorStop(0, 'rgba(10, 8, 20, 0)');
  vignette.addColorStop(1, 'rgba(10, 8, 20, 0.28)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawTasks(ctx, state);
  drawInventory(ctx, state);
  drawDialogue(ctx, state);
  drawCursorLabel(ctx, state);
  if (state.won) drawWinOverlay(ctx, state);
}

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 360);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 360);
  // Low sun, half sunk on the horizon.
  const sun = ctx.createRadialGradient(330, 322, 6, 330, 322, 130);
  sun.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  sun.addColorStop(0.4, 'rgba(240, 150, 80, 0.55)');
  sun.addColorStop(1, 'rgba(240, 150, 80, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(180, 170, 300, 190);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(330, 322, 34, 0, Math.PI * 2);
  ctx.fill();
  // Stars waking up in the upper sky.
  ctx.fillStyle = 'rgba(255, 255, 240, 0.8)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 211 + 53) % 1280;
    const y = (i * 67 + 11) % 150;
    const tw = 0.35 + 0.4 * Math.abs(Math.sin(state.time * 0.9 + i));
    ctx.globalAlpha = tw;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Slow clouds, painted as flat soft bands.
  ctx.fillStyle = 'rgba(70, 52, 96, 0.55)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + state.time * 4) % 1500) - 120;
    ctx.beginPath();
    ctx.ellipse(cx, 84 + i * 42, 130, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSea(ctx, state) {
  const g = ctx.createLinearGradient(0, 330, 0, 470);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 330, VIEW.width, 140);
  // Sun road on the water.
  ctx.fillStyle = 'rgba(232, 165, 88, 0.35)';
  ctx.beginPath();
  ctx.moveTo(290, 336);
  ctx.lineTo(370, 336);
  ctx.lineTo(430, 466);
  ctx.lineTo(230, 466);
  ctx.closePath();
  ctx.fill();
  // Wave strokes, drifting with time.
  ctx.strokeStyle = 'rgba(200, 225, 240, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 352 + row * 28;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const yy = y + Math.sin(x * 0.02 + state.time * 1.4 + row * 2) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // A small boat, far out, heading for the light.
  const bx = 880 + Math.sin(state.time * 0.12) * 12;
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.moveTo(bx - 26, 392);
  ctx.lineTo(bx + 26, 392);
  ctx.lineTo(bx + 16, 404);
  ctx.lineTo(bx - 16, 404);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx, 392);
  ctx.lineTo(bx, 366);
  ctx.stroke();
  ctx.fillStyle = '#e9e0c8';
  ctx.beginPath();
  ctx.moveTo(bx, 368);
  ctx.lineTo(bx + 16, 390);
  ctx.lineTo(bx, 390);
  ctx.closePath();
  ctx.fill();
}

function drawCottage(ctx, state) {
  // Keeper's cottage, left, warm lamplight in one window.
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(92, 258, 240, 212);
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(72, 262);
  ctx.lineTo(212, 182);
  ctx.lineTo(352, 262);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(72, 256, 280, 10);
  // Door.
  ctx.fillStyle = '#4a2e1c';
  ctx.fillRect(196, 336, 62, 134);
  ctx.fillStyle = '#5e3a24';
  ctx.fillRect(202, 342, 50, 128);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(246, 408, 4, 0, Math.PI * 2);
  ctx.fill();
  // Windows: one lit, one dark.
  ctx.fillStyle = '#2e2018';
  ctx.fillRect(112, 300, 52, 52);
  ctx.fillRect(280, 300, 52, 52);
  const flicker = 0.75 + 0.15 * Math.sin(state.time * 7);
  ctx.fillStyle = `rgba(255, 196, 90, ${flicker})`;
  ctx.fillRect(116, 304, 44, 44);
  ctx.strokeStyle = '#2e2018';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(138, 304);
  ctx.lineTo(138, 348);
  ctx.moveTo(116, 326);
  ctx.lineTo(160, 326);
  ctx.stroke();
  // Chimney with a curl of smoke.
  ctx.fillStyle = '#5e3a2e';
  ctx.fillRect(292, 196, 26, 52);
  ctx.fillStyle = 'rgba(220, 215, 205, 0.4)';
  for (let i = 0; i < 3; i++) {
    const sy = 188 - i * 16 - (state.time * 12 % 16);
    ctx.beginPath();
    ctx.arc(305 + Math.sin(state.time + i * 2) * 6, sy, 7 + i * 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTower(ctx, state) {
  // Gull Rock lighthouse, right: white tower, black lamp room, red dome.
  const x0 = 992;
  ctx.fillStyle = PALETTE.towerShade;
  ctx.beginPath();
  ctx.moveTo(x0, 470);
  ctx.lineTo(x0 + 26, 172);
  ctx.lineTo(x0 + 112, 172);
  ctx.lineTo(x0 + 138, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerWhite;
  ctx.beginPath();
  ctx.moveTo(x0 + 8, 470);
  ctx.lineTo(x0 + 32, 172);
  ctx.lineTo(x0 + 106, 172);
  ctx.lineTo(x0 + 130, 470);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = '#a03a2c';
  ctx.fillRect(x0 + 22, 300, 94, 26);
  ctx.fillRect(x0 + 28, 210, 82, 22);
  // Lamp room.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(x0 + 20, 96, 98, 80);
  const lit = state.flags.lampLit;
  ctx.fillStyle = lit ? '#ffe9a8' : PALETTE.lampGlass;
  ctx.fillRect(x0 + 30, 106, 78, 58);
  if (lit) {
    const glow = ctx.createRadialGradient(1069, 135, 4, 1069, 135, 120);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.85)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(940, 10, 260, 250);
  }
  // Mullions.
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x0 + 69, 106);
  ctx.lineTo(x0 + 69, 164);
  ctx.moveTo(x0 + 30, 135);
  ctx.lineTo(x0 + 108, 135);
  ctx.stroke();
  // Dome and finial.
  ctx.fillStyle = '#a03a2c';
  ctx.beginPath();
  ctx.arc(x0 + 69, 96, 52, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x0 + 17, 92, 104, 8);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x0 + 69, 38, 6, 0, Math.PI * 2);
  ctx.fill();
  // The beam, sweeping once the lamp is lit.
  if (lit) {
    const angle = -0.5 + 0.55 * Math.sin(state.time * 0.7);
    ctx.save();
    ctx.translate(1069, 135);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, -700, 0);
    beam.addColorStop(0, 'rgba(255, 230, 150, 0.5)');
    beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-700, -90);
    ctx.lineTo(-700, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawRailingAndGull(ctx, state) {
  // Wooden railing across the middle ground; Barnacle the gull perches on it.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(470, 396, 300, 10);
  ctx.fillRect(470, 428, 300, 8);
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(478 + i * 56, 396, 10, 74);
  }
  // The gull, bobbing gently, watching everything.
  const bob = Math.sin(state.time * 1.6) * 2;
  const gx = 596;
  const gy = 386 + bob;
  ctx.fillStyle = '#f4f1e6';
  ctx.beginPath();
  ctx.ellipse(gx, gy, 26, 18, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d2bd';
  ctx.beginPath();
  ctx.ellipse(gx - 8, gy - 6, 20, 9, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Head and beak.
  ctx.fillStyle = '#f4f1e6';
  ctx.beginPath();
  ctx.arc(gx + 22, gy - 18, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e07830';
  ctx.beginPath();
  ctx.moveTo(gx + 30, gy - 20);
  ctx.lineTo(gx + 44, gy - 15);
  ctx.lineTo(gx + 30, gy - 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(gx + 25, gy - 21, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Tail feathers.
  ctx.strokeStyle = '#b8b09a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(gx - 24, gy + 4);
  ctx.lineTo(gx - 38, gy + 12);
  ctx.moveTo(gx - 24, gy + 8);
  ctx.lineTo(gx - 36, gy + 18);
  ctx.stroke();
  // Thin orange legs on the rail.
  ctx.strokeStyle = '#e07830';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gx - 6, gy + 16);
  ctx.lineTo(gx - 6, gy + 24);
  ctx.moveTo(gx + 6, gy + 16);
  ctx.lineTo(gx + 6, gy + 24);
  ctx.stroke();
}

function drawGround(ctx, state) {
  // Rocky foreground the keeper walks on.
  const g = ctx.createLinearGradient(0, 430, 0, 720);
  g.addColorStop(0, PALETTE.rockLight);
  g.addColorStop(0.25, '#4a3a2c');
  g.addColorStop(1, PALETTE.rockDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(320, 440, 640, 462);
  ctx.quadraticCurveTo(960, 482, 1280, 452);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  // Scattered stones and tufts of grass.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  for (let i = 0; i < 14; i++) {
    const x = (i * 97 + 40) % 1280;
    const y = 500 + ((i * 53) % 190);
    ctx.beginPath();
    ctx.ellipse(x, y, 12 + (i % 3) * 6, 5 + (i % 2) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#6a7a4a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const x = (i * 131 + 70) % 1280;
    const y = 520 + ((i * 71) % 160);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y - 12);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 4, y - 13);
    ctx.stroke();
  }
  // The worn path Mara walks.
  ctx.fillStyle = 'rgba(233, 224, 200, 0.10)';
  ctx.fillRect(60, 540, 1160, 44);
}

function drawChest(ctx, state) {
  const open = state.flags.chestOpened;
  const cx = 872;
  const cy = 500;
  ctx.save();
  ctx.translate(cx, cy);
  // Body.
  ctx.fillStyle = '#5e3a24';
  roundRect(ctx, -52, -18, 104, 52, 6);
  ctx.fill();
  ctx.fillStyle = '#7a4e2e';
  ctx.fillRect(-52, -18, 104, 10);
  // Gold bands and lock.
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(-38, -18, 8, 52);
  ctx.fillRect(30, -18, 8, 52);
  ctx.fillStyle = open ? '#8a6a3a' : PALETTE.goldBright;
  ctx.fillRect(-8, -6, 16, 18);
  // Lid: closed flat, open swung back.
  ctx.fillStyle = '#6b4429';
  if (open) {
    ctx.save();
    ctx.translate(-52, -18);
    ctx.rotate(-1.1);
    roundRect(ctx, 0, -30, 104, 30, 8);
    ctx.fill();
    ctx.restore();
    // The lens glows inside the open chest.
    const glow = ctx.createRadialGradient(0, -14, 2, 0, -14, 46);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.9)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-46, -60, 92, 92);
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -14, 14, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    roundRect(ctx, -52, -40, 104, 26, 10);
    ctx.fill();
  }
  ctx.restore();
}

function drawKeyHook(ctx, state) {
  // The brass key hangs on a hook beside the cottage door — until taken.
  if (state.flags.hasKey) return;
  const pulse = 0.6 + 0.4 * Math.sin(state.time * 3);
  const glow = ctx.createRadialGradient(236, 300, 2, 236, 300, 34);
  glow.addColorStop(0, `rgba(255, 217, 122, ${0.5 * pulse})`);
  glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(200, 264, 72, 72);
  ctx.strokeStyle = '#2e2018';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(236, 282, 6, Math.PI, 0);
  ctx.stroke();
  drawKeyGlyph(ctx, 236, 306, 1, state.time);
}

function drawKeyGlyph(ctx, x, y, scale, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(Math.sin(time * 1.2) * 0.08);
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -8, 8, 0, Math.PI * 2);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 20);
  ctx.moveTo(0, 12);
  ctx.lineTo(8, 12);
  ctx.moveTo(0, 19);
  ctx.lineTo(7, 19);
  ctx.stroke();
  ctx.restore();
}

function drawMara(ctx, state) {
  const m = state.mara;
  const x = m.x;
  const y = GROUND_Y;
  const walkSwing = m.walking ? Math.sin(m.step * 10) : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(m.facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs, swinging while walking.
  ctx.strokeStyle = '#2e2018';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -42);
  ctx.lineTo(-6 + walkSwing * 8, 0);
  ctx.moveTo(6, -42);
  ctx.lineTo(6 - walkSwing * 8, 0);
  ctx.stroke();
  // Red coat, flaring to the knees.
  ctx.fillStyle = PALETTE.maraCoat;
  ctx.beginPath();
  ctx.moveTo(-14, -96);
  ctx.lineTo(14, -96);
  ctx.lineTo(22, -38);
  ctx.lineTo(-22, -38);
  ctx.closePath();
  ctx.fill();
  // Coat trim and belt.
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, -38);
  ctx.lineTo(22, -38);
  ctx.stroke();
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(-16, -64, 32, 6);
  // Arms.
  ctx.strokeStyle = PALETTE.maraCoat;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-12, -90);
  ctx.lineTo(-20, -58 + walkSwing * 4);
  ctx.moveTo(12, -90);
  ctx.lineTo(20, -58 - walkSwing * 4);
  ctx.stroke();
  // Head, hair bun, yellow scarf.
  ctx.fillStyle = PALETTE.maraSkin;
  ctx.beginPath();
  ctx.arc(2, -110, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.maraHair;
  ctx.beginPath();
  ctx.arc(0, -114, 13, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-10, -122, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b84a';
  ctx.fillRect(-12, -98, 28, 7);
  ctx.fillRect(10, -96, 10, 18);
  // Eye, looking the way she faces.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(8, -111, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHotspotGlows(ctx, state) {
  for (const spot of HOTSPOTS) {
    if (spot.id === 'key' && state.flags.hasKey) continue;
    const hovered = state.hovered === spot.id;
    const pulse = 0.45 + 0.3 * Math.sin(state.time * 2.4 + spot.x);
    ctx.save();
    ctx.strokeStyle = hovered ? PALETTE.goldBright : `rgba(232, 184, 74, ${pulse})`;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r * (hovered ? 1.06 : 1), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Sparkle.
    ctx.fillStyle = hovered ? '#fff3c4' : `rgba(255, 217, 122, ${pulse + 0.3})`;
    const sx = spot.x + spot.r * 0.7;
    const sy = spot.y - spot.r * 0.7;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 7);
    ctx.lineTo(sx + 2, sy - 2);
    ctx.lineTo(sx + 7, sy);
    ctx.lineTo(sx + 2, sy + 2);
    ctx.lineTo(sx, sy + 7);
    ctx.lineTo(sx - 2, sy + 2);
    ctx.lineTo(sx - 7, sy);
    ctx.lineTo(sx - 2, sy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawMotes(ctx, state) {
  ctx.fillStyle = 'rgba(255, 220, 140, 0.5)';
  for (const mote of state.motes) {
    const y = mote.y + Math.sin(state.time * 0.5 + mote.phase) * 8;
    ctx.globalAlpha = 0.25 + 0.3 * Math.abs(Math.sin(state.time + mote.phase));
    ctx.beginPath();
    ctx.arc(mote.x, y, mote.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawRipples(ctx, state) {
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(255, 217, 122, ${1 - r.age})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 6 + r.age * 26, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawTasks(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(24, 16, 10, 0.72)';
  roundRect(ctx, 16, 16, 250, 96, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 184, 74, 0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TONIGHT — BEFORE DAWN', 30, 34);
  ctx.font = '15px Georgia, serif';
  TASKS.forEach((task, i) => {
    const done = taskDone(state, task.id);
    const y = 58 + i * 18;
    // Drawn checkbox: a text glyph would depend on the font having it.
    ctx.strokeStyle = done ? PALETTE.goldBright : 'rgba(242, 231, 201, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(30, y - 6, 12, 12);
    if (done) {
      ctx.strokeStyle = PALETTE.goldBright;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(32, y);
      ctx.lineTo(35, y + 4);
      ctx.lineTo(41, y - 5);
      ctx.stroke();
    }
    ctx.fillStyle = done ? 'rgba(242, 231, 201, 0.95)' : 'rgba(242, 231, 201, 0.75)';
    ctx.fillText(task.text, 52, y);
  });
  ctx.restore();
}

function drawInventory(ctx, state) {
  const bar = { x: 0, y: 656, w: VIEW.width, h: 64 };
  ctx.save();
  ctx.fillStyle = 'rgba(20, 13, 8, 0.92)';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(bar.x, bar.y, bar.w, 3);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 24, bar.y + 32);
  const slots = state.inventory.map((id) => INVENTORY_ITEMS[id]);
  slots.forEach((item, i) => {
    const sx = 150 + i * 74;
    const sy = bar.y + 32;
    const selected = state.selectedItem === item.id;
    ctx.fillStyle = selected ? 'rgba(232, 184, 74, 0.3)' : 'rgba(242, 231, 201, 0.08)';
    roundRect(ctx, sx - 28, sy - 26, 56, 52, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.goldBright : 'rgba(232, 184, 74, 0.5)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    drawItemGlyph(ctx, item.glyph, sx, sy - 8, state);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, sx, sy + 20);
  });
  // Objective reminder on the right of the strip.
  ctx.fillStyle = 'rgba(242, 231, 201, 0.6)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('The night ferry rounds the point at dawn.', VIEW.width - 24, bar.y + 32);
  ctx.restore();
}

function drawItemGlyph(ctx, glyph, x, y, state) {
  ctx.save();
  ctx.translate(x, y);
  if (glyph === 'flask') {
    ctx.fillStyle = '#7ab8c9';
    roundRect(ctx, -9, -8, 18, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#3a6a7a';
    ctx.fillRect(-4, -16, 8, 8);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.fillRect(-6, -4, 3, 12);
  } else if (glyph === 'wick') {
    ctx.strokeStyle = '#d8c9a0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 1.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.stroke();
  } else if (glyph === 'key') {
    drawKeyGlyph(ctx, 0, 4, 0.9, state.time);
  } else if (glyph === 'lens') {
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.arc(-4, -4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCursorLabel(ctx, state) {
  const spot = HOTSPOTS.find((s) => s.id === state.hovered);
  if (!spot || state.mouse.x < 0) return;
  const label = spot.verb;
  ctx.save();
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(label).width + 22;
  let lx = state.mouse.x + 18;
  let ly = state.mouse.y + 18;
  if (lx + w > VIEW.width - 8) lx = state.mouse.x - w - 10;
  if (ly + 34 > VIEW.height - 8) ly = state.mouse.y - 40;
  ctx.fillStyle = 'rgba(24, 16, 10, 0.9)';
  roundRect(ctx, lx, ly, w, 26, 7);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.goldBright;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + 11, ly + 14);
  ctx.restore();
}

function drawWinOverlay(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(24, 16, 10, 0.92)';
  roundRect(ctx, 290, 210, 700, 220, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(DIALOGUE.winTitle, 640, 268);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '19px Georgia, serif';
  const words = DIALOGUE.winText.split(' ');
  let line = '';
  let y = 320;
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > 620 && line !== '') {
      ctx.fillText(line, 640, y);
      y += 28;
      line = word;
    } else {
      line = trial;
    }
  }
  ctx.fillText(line, 640, y);
  if (Math.floor(state.time * 2) % 2 === 0) {
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = '15px Georgia, serif';
    ctx.fillText('— click anywhere to play again —', 640, 398);
  }
  ctx.restore();
}

export { DIALOGUE_BOX, GROUND_Y };
