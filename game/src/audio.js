// Audio: tiny synthesized chimes through WebAudio, no sound files. The
// first user gesture unlocks the context; screenshots run silent. One clear
// job: pleasant blips, nothing else.
let ctx = null;
let muted = false;

export function unlockAudio() {
  if (ctx) return;
  try {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function blip(freq, delay, duration, gain) {
  if (!ctx || muted) return;
  try {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0, ctx.currentTime + delay);
    amp.gain.linearRampToValueAtTime(gain, ctx.currentTime + delay + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.05);
  } catch {
    // Audio is garnish; a failure never stops the game.
  }
}

export function playPickup() {
  blip(660, 0, 0.18, 0.08);
  blip(880, 0.07, 0.22, 0.08);
}

export function playUnlock() {
  blip(392, 0, 0.16, 0.08);
  blip(523, 0.08, 0.16, 0.08);
  blip(659, 0.16, 0.3, 0.09);
}

export function playLamp() {
  blip(523, 0, 0.3, 0.09);
  blip(659, 0.12, 0.3, 0.09);
  blip(784, 0.24, 0.5, 0.1);
}

export function playTalk() {
  blip(440, 0, 0.1, 0.05);
  blip(554, 0.06, 0.12, 0.05);
}
