// Lullock — the sound: one soft hum, made by the browser itself, that
// quiets as the room dims. No audio files, no network, nothing startling:
// a low pad, a slow swell, and a faint chime when a star is tucked in.

import { CONFIG } from './config.js';

// Quiet pentatonic notes for the tuck-in chime, low to high as stars settle.
const CHIME_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 1046.5, 1174.66];

export function createHum() {
  return {
    ctx: null,
    master: null,
    padOscA: null,
    padOscB: null,
    started: false,
    muted: false,
    // The hum's volume follows the dusk; this is the level it is easing to.
    targetGain: 0.0,
  };
}

function ensureContext(hum) {
  if (hum.ctx) return true;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    hum.ctx = new Ctx();
    hum.master = hum.ctx.createGain();
    hum.master.gain.value = 0;
    hum.master.connect(hum.ctx.destination);
    // Two detuned low sines make the pad: warm, round, unhurried.
    hum.padOscA = hum.ctx.createOscillator();
    hum.padOscA.type = 'sine';
    hum.padOscA.frequency.value = 110;
    hum.padOscB = hum.ctx.createOscillator();
    hum.padOscB.type = 'sine';
    hum.padOscB.frequency.value = 110.6;
    const padGain = hum.ctx.createGain();
    padGain.gain.value = 0.5;
    hum.padOscA.connect(padGain);
    hum.padOscB.connect(padGain);
    padGain.connect(hum.master);
    hum.padOscA.start();
    hum.padOscB.start();
    return true;
  } catch {
    return false;
  }
}

// Begin the hum on the player's first gesture (browsers ask for one).
export function startHum(hum) {
  if (hum.started) return;
  if (!ensureContext(hum)) return;
  hum.started = true;
  if (hum.ctx.state === 'suspended') hum.ctx.resume().catch(() => {});
  hum.master.gain.setTargetAtTime(0.16, hum.ctx.currentTime, 1.5);
}

// The hum quiets as the dusk deepens, and its pitch sinks a semitone.
export function setHumDusk(hum, dusk) {
  if (!hum.ctx || !hum.started) return;
  const floor = CONFIG.humQuietFloor;
  const gain = 0.16 * (1 - (1 - floor) * dusk);
  hum.master.gain.setTargetAtTime(hum.muted ? 0 : gain, hum.ctx.currentTime, 1.2);
  const freq = 110 - dusk * 6;
  hum.padOscA.frequency.setTargetAtTime(freq, hum.ctx.currentTime, 2);
  hum.padOscB.frequency.setTargetAtTime(freq * 1.005, hum.ctx.currentTime, 2);
}

export function toggleMute(hum) {
  hum.muted = !hum.muted;
  if (hum.ctx && hum.started) {
    hum.master.gain.setTargetAtTime(hum.muted ? 0 : 0.16, hum.ctx.currentTime, 0.4);
  }
  return hum.muted;
}

// One faint chime when a star is tucked in: a single soft note that fades
// out over two seconds, never louder than a whisper.
export function playTuckChime(hum, settledCount) {
  if (!hum.ctx || !hum.started || hum.muted) return;
  try {
    const note = CHIME_NOTES[Math.min(settledCount, CHIME_NOTES.length - 1)];
    const osc = hum.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = note;
    const gain = hum.ctx.createGain();
    const now = hum.ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    osc.connect(gain);
    gain.connect(hum.master);
    osc.start(now);
    osc.stop(now + 2.4);
  } catch {
    // A missed chime is nothing; the game goes on quietly.
  }
}
