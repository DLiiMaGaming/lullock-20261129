// Lullock — the drawing: everything the player sees, on one 2D canvas.
// Soft shapes, low contrast, readable as the room darkens: the moon in the
// middle, the ring of stars around it, the nests waiting on the dial, and
// finally the breathing circle that closes the session.

import { CONFIG } from './config.js';
import { PHASE, settledCount, starAngle } from './puzzle.js';
import { breathCircleRadius, breathCueText, breathCountText } from './breath.js';
import { skyGradient, skyStarAlpha, moonAlpha, SKY_STARS } from './dusk.js';

const TAU = Math.PI * 2;

function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

function pointOnCircle(cx, cy, radius, angleDeg) {
  const a = degToRad(angleDeg - 90);
  return { x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a) };
}

function drawFivePointStar(ctx, x, y, radius, rotation) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.45;
    const a = rotation + (i * Math.PI) / 5 - Math.PI / 2;
    const px = x + r * Math.cos(a);
    const py = y + r * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawText(ctx, text, x, y, font, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawSky(ctx, dusk, time) {
  const { width, height } = CONFIG;
  ctx.fillStyle = skyGradient(ctx, dusk);
  ctx.fillRect(0, 0, width, height);
  for (const star of SKY_STARS) {
    ctx.save();
    ctx.globalAlpha = skyStarAlpha(star, dusk, time);
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

function drawMoon(ctx, dusk, time) {
  const { centreX, centreY, palette } = CONFIG;
  const glowPulse = 1 + 0.03 * Math.sin(time * 0.5);
  const radius = 86 * glowPulse;
  ctx.save();
  ctx.globalAlpha = moonAlpha(dusk);
  const glow = ctx.createRadialGradient(centreX, centreY, radius * 0.4, centreX, centreY, radius * 2.4);
  glow.addColorStop(0, palette.moonGlow);
  glow.addColorStop(1, 'rgba(232, 217, 168, 0)');
  ctx.globalAlpha = moonAlpha(dusk) * 0.35;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius * 2.4, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = moonAlpha(dusk);
  ctx.fillStyle = palette.moon;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius, 0, TAU);
  ctx.fill();
  // Two sleepy craters, so the moon has a face that is nearly asleep.
  ctx.fillStyle = 'rgba(190, 170, 120, 0.35)';
  ctx.beginPath();
  ctx.arc(centreX - 28, centreY - 14, 12, 0, TAU);
  ctx.arc(centreX + 24, centreY + 20, 9, 0, TAU);
  ctx.fill();
  // Closed eyes: two soft arcs, low on the moon.
  ctx.strokeStyle = 'rgba(120, 100, 60, 0.55)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(centreX - 26, centreY + 6, 14, Math.PI * 0.15, Math.PI * 0.85);
  ctx.arc(centreX + 26, centreY + 6, 14, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();
}

function drawDial(ctx, puzzle) {
  const { centreX, centreY, ringRadius, palette } = CONFIG;
  ctx.save();
  ctx.strokeStyle = palette.ring;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(centreX, centreY, ringRadius, 0, TAU);
  ctx.stroke();
  ctx.restore();
  // Nests: soft hollows where each star belongs. The ready one glows;
  // one already filled fades back into the dial, so the mid-session
  // scene stays calm and the glowing star is the only thing asking.
  for (const star of puzzle.stars) {
    const p = pointOnCircle(centreX, centreY, ringRadius, star.nestAngle);
    ctx.save();
    const ready = puzzle.readyIndex === star.index;
    ctx.strokeStyle = ready ? palette.nestReady : palette.nest;
    ctx.globalAlpha = ready ? 0.95 : star.settled ? 0.22 : 0.5;
    ctx.lineWidth = ready ? 3 : star.settled ? 1.5 : 2;
    if (ready) {
      ctx.shadowColor = palette.nestReady;
      ctx.shadowBlur = 18;
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, CONFIG.nestRadius, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

function drawStars(ctx, puzzle, time) {
  const { centreX, centreY, ringRadius, palette } = CONFIG;
  for (const star of puzzle.stars) {
    let angle;
    if (star.settled) {
      // A tucked star sinks from where it was caught into its nest.
      const from = star.settleFromAngle ?? star.nestAngle;
      let diff = star.nestAngle - from;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      angle = from + diff * star.settleEase;
    } else {
      angle = starAngle(puzzle, star);
    }
    const p = pointOnCircle(centreX, centreY, ringRadius, angle);
    const ready = puzzle.readyIndex === star.index;
    const glow = ready ? 0.75 + 0.25 * Math.sin(time * 3) : 0.5;
    ctx.save();
    if (ready) {
      ctx.shadowColor = palette.star;
      ctx.shadowBlur = 26;
    }
    // A tucked star sleeps: smaller, dimmer, resting in its nest.
    ctx.globalAlpha = star.settled ? 0.55 : 0.65 + 0.35 * glow;
    ctx.fillStyle = star.settled ? palette.starSettled : palette.star;
    drawFivePointStar(
      ctx, p.x, p.y,
      (ready ? CONFIG.starRadius + 5 : CONFIG.starRadius) * (star.settled ? 0.85 : 1),
      time * 0.05,
    );
    ctx.fill();
    ctx.restore();
    // The ready star wears its name, placed just inside the ring so it
    // never collides with the title above or the dots below.
    if (ready) {
      const label = pointOnCircle(centreX, centreY, ringRadius - 62, angle);
      drawText(ctx, star.name, label.x, label.y, 'italic 20px Georgia, serif', palette.text, 0.95);
    }
  }
}

function drawTitle(ctx, puzzle, dusk) {
  const { width, palette } = CONFIG;
  drawText(ctx, 'Lullock', width / 2, 62, '56px Georgia, serif', palette.text, 1 - dusk * 0.25);
  drawText(
    ctx,
    'a bedtime puzzle — turn the ring, tuck the stars in',
    width / 2,
    108,
    'italic 21px Georgia, serif',
    palette.textDim,
    1 - dusk * 0.3,
  );
}

function drawProgressDots(ctx, puzzle) {
  const { width, height, palette } = CONFIG;
  const n = puzzle.stars.length;
  const gap = 26;
  const startX = width / 2 - ((n - 1) * gap) / 2;
  const y = height - 80;
  for (let i = 0; i < n; i++) {
    ctx.save();
    ctx.globalAlpha = puzzle.stars[i].settled ? 0.95 : 0.35;
    ctx.fillStyle = puzzle.stars[i].settled ? palette.starSettled : palette.textDim;
    ctx.beginPath();
    ctx.arc(startX + i * gap, y, 5, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

function drawHint(ctx, puzzle) {
  const { width, height, palette } = CONFIG;
  let hint = 'drag to turn the ring  ·  arrow keys turn it too  ·  M mutes the hum';
  if (puzzle.readyIndex >= 0) {
    const star = puzzle.stars[puzzle.readyIndex];
    hint = `tap ${star.name} — the glowing star — to tuck it in`;
  } else if (settledCount(puzzle) > 0 && settledCount(puzzle) < puzzle.stars.length) {
    hint = 'keep turning, slowly… another star will glow when it finds its nest';
  }
  drawText(ctx, hint, width / 2, height - 48, '19px Georgia, serif', palette.hint, 0.95);
}

function drawBreathing(ctx, breath, dusk) {
  const { width, height, centreX, centreY, palette } = CONFIG;
  // The room goes darker still for the breathing cue.
  ctx.save();
  ctx.fillStyle = `rgba(8, 8, 24, ${0.25 + dusk * 0.2})`;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
  const radius = breathCircleRadius(breath);
  ctx.save();
  const glow = ctx.createRadialGradient(centreX, centreY, radius * 0.2, centreX, centreY, radius * 1.5);
  glow.addColorStop(0, 'rgba(207, 227, 255, 0.5)');
  glow.addColorStop(1, 'rgba(207, 227, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius * 1.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = palette.starSettled;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius, 0, TAU);
  ctx.stroke();
  ctx.restore();
  drawText(ctx, breathCueText(breath), centreX, centreY - 8, '44px Georgia, serif', palette.text, 0.98);
  drawText(ctx, breathCountText(breath), centreX, centreY + 34, 'italic 20px Georgia, serif', palette.textDim, 0.9);
  drawText(ctx, 'Lullock', width / 2, 62, '56px Georgia, serif', palette.text, 0.9);
  drawText(ctx, 'the stars are tucked in — breathe with the moon, slow and soft', width / 2, 108, 'italic 21px Georgia, serif', palette.textDim, 0.9);
}

function drawGoodnight(ctx, puzzle) {
  const { width, height, palette } = CONFIG;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 8, 24, 0.45)';
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
  drawText(ctx, 'goodnight', width / 2, height / 2 - 40, '64px Georgia, serif', palette.text, 0.98);
  drawText(ctx, 'sleep well — every star is tucked in, and the room is quiet now', width / 2, height / 2 + 24, 'italic 22px Georgia, serif', palette.textDim, 0.95);
  drawText(ctx, 'press R or tap to begin another quiet night', width / 2, height / 2 + 76, '19px Georgia, serif', palette.hint, 0.9);
}

// The whole frame: sky, moon, dial, stars, and the words that guide the
// player. The breathing cue replaces the puzzle when the session closes.
export function render(ctx, game, time) {
  const { puzzle, breath } = game;
  drawSky(ctx, puzzle.dusk, time);
  if (game.phase === PHASE.BREATHING || game.phase === PHASE.GOODNIGHT) {
    // The breathing cue replaces the moon: one calm circle, one clear cue.
    if (game.phase === PHASE.BREATHING) drawBreathing(ctx, breath, puzzle.dusk);
    else drawGoodnight(ctx, puzzle);
    return;
  }
  drawMoon(ctx, puzzle.dusk, time);
  drawDial(ctx, puzzle);
  drawStars(ctx, puzzle, time);
  drawTitle(ctx, puzzle, puzzle.dusk);
  drawProgressDots(ctx, puzzle);
  drawHint(ctx, puzzle);
  if (game.phase === PHASE.HUSH) {
    drawText(ctx, 'shhh…', CONFIG.width / 2, CONFIG.height - 130, 'italic 26px Georgia, serif', CONFIG.palette.textDim, 0.9);
  }
}
