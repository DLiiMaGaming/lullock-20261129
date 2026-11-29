// Lullock — the dimming: how the sky, the moon and the far stars fade from
// a bright opening to a dim close, always gradually, never in a jump.

import { CONFIG } from './config.js';

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

// The sky at this dusk: a vertical gradient, brighter at the opening,
// deep night by the end. Both ends move, so the whole scene darkens.
export function skyGradient(ctx, dusk) {
  const { width, height, palette } = CONFIG;
  const top = mixHex(palette.skyTopStart, palette.skyTopEnd, dusk);
  const bottom = mixHex(palette.skyBottomStart, palette.skyBottomEnd, dusk);
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  return gradient;
}

// The moon dims with the room but never disappears: it is the night light.
export function moonAlpha(dusk) {
  return 1 - dusk * 0.45;
}

// Far stars in the sky: none at the opening, a soft field by full dusk.
// Fixed positions, so the sky is the same every night.
export const SKY_STARS = (() => {
  const stars = [];
  let seed = 20261129;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: 40 + next() * (CONFIG.width - 80),
      y: 30 + next() * (CONFIG.height - 220),
      r: 0.7 + next() * 1.5,
      twinkle: next() * Math.PI * 2,
    });
  }
  return stars;
})();

// A far star's brightness at this dusk and moment: fades in with the
// night, then breathes almost imperceptibly, never blinking.
export function skyStarAlpha(star, dusk, time) {
  const base = dusk * 0.85;
  const breathe = 0.75 + 0.25 * Math.sin(time * 0.4 + star.twinkle);
  return base * breathe;
}
