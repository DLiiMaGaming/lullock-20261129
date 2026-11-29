// Lullock — the input: dragging the ring, tapping a ready star, and the
// keyboard. Everything is slow and forgiving: a tap is a tap, a drag is a
// turn, and nothing punishes a wrong move.

import { CONFIG } from './config.js';
import { PHASE, starAngle, tuckReadyStar, turnRing } from './puzzle.js';
import { startHum, toggleMute } from './audio.js';

const TAU = Math.PI * 2;

function pointAngleFromCentre(x, y, rect, canvas) {
  const scaleX = CONFIG.width / rect.width;
  const scaleY = CONFIG.height / rect.height;
  const gx = (x - rect.left) * scaleX;
  const gy = (y - rect.top) * scaleY;
  const dx = gx - CONFIG.centreX;
  const dy = gy - CONFIG.centreY;
  return { gx, gy, angle: (Math.atan2(dy, dx) * 180) / Math.PI + 90, dist: Math.hypot(dx, dy) };
}

function nearestStarAt(game, gx, gy) {
  const { puzzle } = game;
  let best = null;
  let bestDist = Infinity;
  for (const star of puzzle.stars) {
    if (star.settled) continue;
    const a = starAngle(puzzle, star);
    const rad = ((a - 90) * Math.PI) / 180;
    const x = CONFIG.centreX + CONFIG.ringRadius * Math.cos(rad);
    const y = CONFIG.centreY + CONFIG.ringRadius * Math.sin(rad);
    const d = Math.hypot(gx - x, gy - y);
    if (d < bestDist) {
      bestDist = d;
      best = star;
    }
  }
  return bestDist < CONFIG.starRadius + 26 ? best : null;
}

export function attachInput(game, canvas) {
  const { puzzle, hum } = game;
  let pointer = null;
  let moved = 0;

  function beginPointer(event) {
    startHum(hum);
    const rect = canvas.getBoundingClientRect();
    const p = pointAngleFromCentre(event.clientX, event.clientY, rect, canvas);
    pointer = { angle: p.angle, gx: p.gx, gy: p.gy, lastAngle: p.angle };
    moved = 0;
    puzzle.dragging = true;
    puzzle.ringVelocity = 0;
  }

  function movePointer(event) {
    if (!pointer) return;
    const rect = canvas.getBoundingClientRect();
    const p = pointAngleFromCentre(event.clientX, event.clientY, rect, canvas);
    let diff = p.angle - pointer.lastAngle;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    moved += Math.abs(diff);
    // A drag turns the ring; the cap in turnRing keeps it gentle.
    turnRing(puzzle, diff * CONFIG.dragDegreesPerPixel * 4.5);
    puzzle.ringVelocity = diff * CONFIG.dragDegreesPerPixel * 4.5 * 60 * 0.35;
    pointer.lastAngle = p.angle;
    pointer.gx = p.gx;
    pointer.gy = p.gy;
  }

  function endPointer(event) {
    if (!pointer) return;
    const wasTap = moved < 6;
    const rect = canvas.getBoundingClientRect();
    const p = pointAngleFromCentre(event.clientX, event.clientY, rect, canvas);
    puzzle.dragging = false;
    pointer = null;
    if (!wasTap) return;
    if (game.phase === PHASE.GOODNIGHT) {
      game.restart();
      return;
    }
    if (game.phase !== PHASE.PLAYING) return;
    // A tap on the glowing star tucks it in; a tap anywhere else does
    // nothing at all — there is no wrong move in Lullock.
    const star = nearestStarAt(game, p.gx, p.gy);
    if (star && puzzle.readyIndex === star.index) {
      const tucked = tuckReadyStar(puzzle);
      if (tucked) game.onTucked(tucked);
    } else if (puzzle.readyIndex >= 0) {
      // A tap near the ready star still tucks it: tired hands miss.
      const ready = puzzle.stars[puzzle.readyIndex];
      const a = starAngle(puzzle, ready);
      const rad = ((a - 90) * Math.PI) / 180;
      const x = CONFIG.centreX + CONFIG.ringRadius * Math.cos(rad);
      const y = CONFIG.centreY + CONFIG.ringRadius * Math.sin(rad);
      if (Math.hypot(p.gx - x, p.gy - y) < 120) {
        const tucked = tuckReadyStar(puzzle);
        if (tucked) game.onTucked(tucked);
      }
    }
  }

  canvas.addEventListener('pointerdown', beginPointer);
  canvas.addEventListener('pointermove', movePointer);
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', () => {
    pointer = null;
    puzzle.dragging = false;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    startHum(hum);
    if (event.key === 'ArrowLeft') {
      puzzle.keyDirection = -1;
      puzzle.dragging = false;
    } else if (event.key === 'ArrowRight') {
      puzzle.keyDirection = 1;
      puzzle.dragging = false;
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (game.phase === PHASE.GOODNIGHT) {
        game.restart();
        return;
      }
      if (game.phase === PHASE.PLAYING) {
        const tucked = tuckReadyStar(puzzle);
        if (tucked) game.onTucked(tucked);
      }
    } else if (event.key === 'm' || event.key === 'M') {
      toggleMute(hum);
    } else if (event.key === 'r' || event.key === 'R') {
      if (game.phase === PHASE.GOODNIGHT) game.restart();
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' && puzzle.keyDirection === -1) puzzle.keyDirection = 0;
    if (event.key === 'ArrowRight' && puzzle.keyDirection === 1) puzzle.keyDirection = 0;
  });
}
