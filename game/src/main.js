// Lullock — the wiring: the canvas, the game loop, and the session's
// phases. One session is one slow puzzle that dims and quiets, then a
// short breathing cue, then goodnight. Nothing here hurries the player.

import { CONFIG } from './config.js';
import { PHASE, createPuzzle, updatePuzzle } from './puzzle.js';
import { createBreath, updateBreath, breathIsDone } from './breath.js';
import { createHum, setHumDusk, playTuckChime } from './audio.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

// The canvas draws at a fixed 1280x800 and letterboxes to the window.
function fitCanvas() {
  const scale = Math.min(
    window.innerWidth / CONFIG.width,
    window.innerHeight / CONFIG.height,
  );
  canvas.style.width = `${Math.floor(CONFIG.width * scale)}px`;
  canvas.style.height = `${Math.floor(CONFIG.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const game = {
  puzzle: createPuzzle(),
  breath: createBreath(),
  hum: createHum(),
  // The renderer's phase: the puzzle's, until the breathing cue ends.
  get phase() {
    if (this.puzzle.phase === PHASE.BREATHING && breathIsDone(this.breath)) {
      return PHASE.GOODNIGHT;
    }
    return this.puzzle.phase;
  },
  onTucked(star) {
    playTuckChime(this.hum, this.puzzle.stars.filter((s) => s.settled).length - 1);
    setStatus(`tucked ${star.name} in — the room grows a little darker`);
  },
  restart() {
    this.puzzle = createPuzzle();
    this.breath = createBreath();
    setHumDusk(this.hum, 0);
    setStatus('a new quiet night — turn the ring to begin');
  },
};

function setStatus(text) {
  statusLine.textContent = `Lullock: ${text}`;
}

attachInput(game, canvas);
applyShot(game);
setStatus('turn the ring, slowly, and tuck the stars into their nests');

// The loop: fixed steps, eased everywhere, so nothing ever jumps.
let last = performance.now();
let time = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;
  const puzzle = game.puzzle;
  updatePuzzle(puzzle, dt);
  if (puzzle.phase === PHASE.BREATHING) updateBreath(game.breath, dt);
  setHumDusk(game.hum, puzzle.dusk);
  render(ctx, game, time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A tiny handle for playtests and screenshots: the page's own state.
window.__lullock = game;
