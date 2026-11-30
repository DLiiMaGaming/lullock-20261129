// Lullock — the puzzle itself: one slow ring of stars, eight nests, and the
// dusk that deepens as each star is tucked in. No score, no timer, no fail
// state; the only progress is stars settling and the room getting darker.

import { CONFIG, STAR_NAMES } from './config.js';

export const PHASE = {
  PLAYING: 'playing',
  HUSH: 'hush',
  BREATHING: 'breathing',
  GOODNIGHT: 'goodnight',
};

function wrapDegrees(angle) {
  let a = angle % 360;
  if (a < 0) a += 360;
  return a;
}

function angleDifference(a, b) {
  let d = wrapDegrees(a - b);
  if (d > 180) d -= 360;
  return d;
}

export function createPuzzle() {
  // Each night the nests sit a little differently: a small per-session
  // turn (up to 4 degrees either way) on every nest, so no two nights
  // ask for quite the same turns, while the nests stay far enough apart
  // that at most one star can glow at a time. Seeded from the clock, so
  // a fresh night — a restart, or a new visit — scrambles anew.
  let seed = (Date.now() % 2147483646) + 1;
  const nextRandom = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const nestJitter = () => (nextRandom() * 2 - 1) * 4;
  return {
    // Degrees the ring has turned from its start. The stars ride it.
    ringAngle: 0,
    ringVelocity: 0,
    dragging: false,
    // -1 while the left arrow is held, 1 while the right arrow is held.
    keyDirection: 0,
    stars: STAR_NAMES.map((name, i) => ({
      name,
      index: i,
      homeAngle: CONFIG.starAngles[i],
      nestAngle: CONFIG.nestAngles[i] + nestJitter(),
      settled: false,
      // 0 while riding the ring, eases to 1 as the star sinks into its nest.
      settleEase: 0,
    })),
    // 0 at the bright opening, 1 at full night. Eases toward settled/8.
    dusk: 0,
    phase: PHASE.PLAYING,
    hushLeft: 0,
    // The star nearest its nest right now, when one is close enough to tuck.
    readyIndex: -1,
  };
}

export function starAngle(puzzle, star) {
  return wrapDegrees(star.homeAngle + puzzle.ringAngle);
}

export function settledCount(puzzle) {
  let n = 0;
  for (const star of puzzle.stars) if (star.settled) n++;
  return n;
}

// How dark the room should be for this many tucked stars: the dusk
// curve in config, so the middle of the night is already deep.
export function duskTarget(puzzle) {
  return Math.pow(settledCount(puzzle) / puzzle.stars.length, CONFIG.duskCurvePower);
}

export function isComplete(puzzle) {
  return settledCount(puzzle) === puzzle.stars.length;
}

// The star whose nest is nearest the ring's current turn, if it is close
// enough to tuck in. At most one can be ready: the nests' turns are spread.
export function findReadyStar(puzzle) {
  let best = -1;
  let bestGap = Infinity;
  for (const star of puzzle.stars) {
    if (star.settled) continue;
    const gap = Math.abs(angleDifference(starAngle(puzzle, star), star.nestAngle));
    if (gap < CONFIG.settleWindowDeg && gap < bestGap) {
      best = star.index;
      bestGap = gap;
    }
  }
  return best;
}

// Tuck the ready star into its nest. Returns the star, or null.
export function tuckReadyStar(puzzle) {
  const index = findReadyStar(puzzle);
  if (index < 0) return null;
  const star = puzzle.stars[index];
  star.settled = true;
  star.settleFromAngle = starAngle(puzzle, star);
  puzzle.readyIndex = -1;
  if (isComplete(puzzle)) {
    puzzle.phase = PHASE.HUSH;
    puzzle.hushLeft = CONFIG.hushSeconds;
  }
  return star;
}

// Turn the ring by a small step, keeping the pace gentle.
export function turnRing(puzzle, degrees) {
  const cap = CONFIG.maxTurnSpeedDeg / 60;
  const step = Math.max(-cap, Math.min(cap, degrees));
  puzzle.ringAngle = wrapDegrees(puzzle.ringAngle + step);
}

export function updatePuzzle(puzzle, dt) {
  // Held arrow keys turn the ring at a steady, gentle pace.
  if (puzzle.keyDirection !== 0 && puzzle.phase === PHASE.PLAYING) {
    puzzle.ringAngle = wrapDegrees(
      puzzle.ringAngle + puzzle.keyDirection * CONFIG.keyTurnSpeedDeg * dt,
    );
  }
  // Idle drift: the ring keeps turning, barely, on its own.
  if (!puzzle.dragging && puzzle.phase === PHASE.PLAYING) {
    puzzle.ringAngle = wrapDegrees(puzzle.ringAngle + CONFIG.idleDriftDeg * dt);
  }
  // The ring's drag velocity fades out softly instead of stopping dead.
  if (!puzzle.dragging && puzzle.ringVelocity !== 0) {
    puzzle.ringAngle = wrapDegrees(puzzle.ringAngle + puzzle.ringVelocity * dt);
    puzzle.ringVelocity *= Math.pow(0.12, dt);
    if (Math.abs(puzzle.ringVelocity) < 0.2) puzzle.ringVelocity = 0;
  }
  // Newly tucked stars sink into their nests over a slow second.
  for (const star of puzzle.stars) {
    if (star.settled && star.settleEase < 1) {
      star.settleEase = Math.min(1, star.settleEase + dt * 1.1);
    }
  }
  // Dusk follows the tucked stars, eased so the light never jumps.
  const target = duskTarget(puzzle);
  const rate = 1 - Math.pow(1 - CONFIG.duskEasePerSecond, dt * 3);
  puzzle.dusk += (target - puzzle.dusk) * Math.min(1, rate);
  // Which star, if any, is close enough to tuck right now.
  puzzle.readyIndex = puzzle.phase === PHASE.PLAYING ? findReadyStar(puzzle) : -1;
  // The hush after the last star, before the breathing cue begins.
  if (puzzle.phase === PHASE.HUSH) {
    puzzle.hushLeft -= dt;
    if (puzzle.hushLeft <= 0) puzzle.phase = PHASE.BREATHING;
  }
}

export { wrapDegrees, angleDifference };
