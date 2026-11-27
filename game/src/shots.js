// Deterministic screenshot staging: ?shot=chase|title|hide|end&seed=N
// builds the exact frame the maker wants the judge to see, then sets
// window.__shotReady so the test driver knows the frame is settled.
import { VIEW } from './config.js';

export function stageShot(w, shot, seed) {
  const rng = w.rng;
  if (shot === 'title') {
    w.state = 'title';
    w.distance = 0;
    w.turkey.x = 170;
    w.gap = 120;
    return;
  }
  if (shot === 'hide') {
    w.state = 'play';
    w.distance = 640;
    w.stage = 1;
    w.score = 1280;
    w.lives = 3;
    w.stamina = 74;
    w.gap = 300;
    w.turkey.x = 620;
    w.turkey.y = VIEW.GROUND_Y;
    w.turkey.hidden = true;
    w.turkey.hideT = 1.2;
    w.farmer.searching = true;
    w.farmer.searchT = 0.8;
    w.obstacles = [
      { type: 'hay', x: 626, w: 88, h: 58, kind: 'jump', top: VIEW.GROUND_Y - 58, hideable: true, hit: false },
      { type: 'crate', x: 900, w: 64, h: 58, kind: 'jump', top: VIEW.GROUND_Y - 58, hideable: false, hit: false },
      { type: 'fence', x: 1120, w: 40, h: 72, kind: 'jump', top: VIEW.GROUND_Y - 72, hideable: false, hit: false },
    ];
    w.pickups = [{ type: 'corn', x: 820, y: VIEW.GROUND_Y - 44, taken: false, bob: 0.4 }];
    w.knives = [];
    return;
  }
  if (shot === 'end') {
    w.state = 'escaped';
    w.distance = 1500;
    w.score = 1480;
    w.lives = 2;
    w.time = 96;
    w.stats = { jumps: 21, ducks: 6, hides: 3, sprintSecs: 12, knivesDodged: 5, corn: 14, feathers: 1 };
    w.turkey.x = 340;
    w.gap = 300;
    return;
  }
  // default: 'chase' — the cover. Mid-run in the Orchard, farmer close
  // behind, a knife falling with its telegraph, an oven ahead, full HUD.
  w.state = 'play';
  w.distance = 640;
  w.stage = 1;
  w.score = 1280;
  w.lives = 3;
  w.stamina = 62;
  w.gap = 78;
  w.turkey.x = 360;
  w.turkey.y = VIEW.GROUND_Y;
  w.turkey.runPhase = 1.3;
  w.sprinting = true;
  w.obstacles = [
    { type: 'oven', x: 900, w: 76, h: 66, kind: 'jump', top: VIEW.GROUND_Y - 66, hideable: false, hit: false },
    { type: 'crate', x: 1080, w: 64, h: 58, kind: 'jump', top: VIEW.GROUND_Y - 58, hideable: false, hit: false },
    { type: 'line', x: 700, w: 130, h: 20, kind: 'duck', top: 522, hideable: false, hit: false },
    { type: 'mud', x: 1180, w: 130, h: 12, kind: 'slow', top: VIEW.GROUND_Y - 12, hideable: false, hit: false },
  ];
  w.knives = [
    { x: 520, y: 300, state: 'fall', t: 0, stuck: false },
    { x: 950, y: -40, state: 'warn', t: 0.55, stuck: false },
  ];
  w.pickups = [
    { type: 'corn', x: 470, y: VIEW.GROUND_Y - 44, taken: false, bob: 0.4 },
    { type: 'corn', x: 510, y: VIEW.GROUND_Y - 44, taken: false, bob: 1.2 },
    { type: 'feather', x: 760, y: VIEW.GROUND_Y - 120, taken: false, bob: 2.0 },
  ];
  w.floats = [{ x: 470, y: VIEW.GROUND_Y - 120, text: '+10', color: '#ffe27a', t: 0.3 }];
}
