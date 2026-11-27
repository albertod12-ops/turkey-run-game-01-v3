// Gobble Dash: Farmyard Chase — boot + fixed-step loop.
// ?shot=chase|title|hide|end&seed=N renders one staged frame for screenshots.
// window.__chase exposes the world for play-tests; window.__shotReady
// signals the staged frame has settled.
import { VIEW } from './config.js';
import { createWorld, updateWorld, startRun } from './world.js';
import { drawScene } from './render.js';
import { createInput } from './input.js';
import { createSfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.W;
canvas.height = VIEW.H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '7');
const shot = params.get('shot');

const world = createWorld(seed);
const input = createInput();
const sfx = createSfx();
world.muted = false;

if (shot) stageShot(world, shot, seed);

window.__chase = { world, input, sfx, startRun: () => startRun(world) };
window.__shotReady = false;

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shot) {
    acc += dt;
    while (acc >= STEP) {
      if (input.wasPressed('mute')) world.muted = sfx.toggleMute();
      updateWorld(world, input, sfx, STEP);
      input.endFrame();
      acc -= STEP;
    }
  }
  drawScene(world, ctx, now / 1000);
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
