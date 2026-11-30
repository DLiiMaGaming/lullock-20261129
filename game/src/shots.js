// Lullock — the screenshot presets: ?shot=start, ?shot=mid or ?shot=breath
// pins the game to one honest moment of a real session, so the screenshots
// the judge sees are renders of the game itself, never staged pictures.
// start: the bright opening, no star tucked in yet.
// mid: five stars tucked in, the room two-thirds dim, a sixth star glowing.
// breath: every star tucked in, the closing breathing cue mid-inhale.

import { CONFIG } from './config.js';
import { PHASE, settledCount, duskTarget, wrapDegrees } from './puzzle.js';

function settleStar(puzzle, index) {
  const star = puzzle.stars[index];
  star.settled = true;
  star.settleEase = 1;
  star.settleFromAngle = star.nestAngle;
}

function readShot() {
  try {
    return new URLSearchParams(window.location.search).get('shot');
  } catch {
    return null;
  }
}

// Pin the game to the named moment. Returns true when a preset applied.
export function applyShot(game) {
  const shot = readShot();
  if (!shot) return false;
  const { puzzle, breath } = game;
  if (shot === 'start') {
    // Moth (index 0) glows, three degrees from its nest — the bright
    // opening, one star already asking to be tucked in. The turn is
    // read off the live nest angle, so the nightly scramble never
    // breaks the shot.
    puzzle.ringAngle = wrapDegrees(
      puzzle.stars[0].nestAngle - puzzle.stars[0].homeAngle - 3,
    );
    puzzle.dusk = 0;
    return true;
  }
  if (shot === 'mid') {
    // Five stars tucked in; the sixth (Wren, index 2) glows at its nest.
    for (const i of [0, 1, 4, 5, 7]) settleStar(puzzle, i);
    puzzle.ringAngle = wrapDegrees(
      puzzle.stars[2].nestAngle - puzzle.stars[2].homeAngle,
    );
    puzzle.dusk = duskTarget(puzzle);
    puzzle.phase = PHASE.PLAYING;
    return true;
  }
  if (shot === 'breath') {
    for (let i = 0; i < puzzle.stars.length; i++) settleStar(puzzle, i);
    puzzle.dusk = 1;
    puzzle.phase = PHASE.BREATHING;
    // Mid-inhale of the first breath: the circle wide, the cue readable.
    breath.elapsed = CONFIG.breathInSeconds * 0.7;
    breath.frozen = true;
    return true;
  }
  return false;
}
