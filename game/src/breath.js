// Lullock — the closing breathing cue: three slow breaths, in and out,
// paced to a tired adult's resting breath, then goodnight.

import { CONFIG } from './config.js';

export function createBreath() {
  return {
    // Seconds since the cue began. Frozen by screenshot mode.
    elapsed: 0,
    breathsDone: 0,
    frozen: false,
  };
}

export function breathTotalSeconds() {
  return CONFIG.breathCount * (CONFIG.breathInSeconds + CONFIG.breathOutSeconds);
}

export function breathIsDone(breath) {
  return breath.elapsed >= breathTotalSeconds();
}

// Which half of the breath we are in, and how far through it (0..1).
export function breathPhase(breath) {
  const cycle = CONFIG.breathInSeconds + CONFIG.breathOutSeconds;
  const inCycle = breath.elapsed % cycle;
  if (inCycle < CONFIG.breathInSeconds) {
    return { inhale: true, progress: inCycle / CONFIG.breathInSeconds };
  }
  return {
    inhale: false,
    progress: (inCycle - CONFIG.breathInSeconds) / CONFIG.breathOutSeconds,
  };
}

// The cue circle's radius: grows slow on the inhale, shrinks slow on the
// exhale, eased at both ends so it never snaps.
export function breathCircleRadius(breath) {
  const { inhale, progress } = breathPhase(breath);
  const eased = progress * progress * (3 - 2 * progress);
  const span = CONFIG.breathCircleMax - CONFIG.breathCircleMin;
  if (inhale) return CONFIG.breathCircleMin + span * eased;
  return CONFIG.breathCircleMax - span * eased;
}

export function breathCueText(breath) {
  return breathPhase(breath).inhale ? 'breathe in…' : 'breathe out…';
}

export function breathCountText(breath) {
  const cycle = CONFIG.breathInSeconds + CONFIG.breathOutSeconds;
  const done = Math.min(CONFIG.breathCount, Math.floor(breath.elapsed / cycle) + 1);
  return `breath ${done} of ${CONFIG.breathCount}`;
}

export function updateBreath(breath, dt) {
  if (breath.frozen) return;
  breath.elapsed += dt;
}
