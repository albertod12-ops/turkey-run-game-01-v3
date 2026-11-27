// Gobble Dash: Farmyard Chase — world state and update rules.
// The turkey runs right through Farmyard -> Orchard -> Kitchen while the
// farmer chases from the left. Gap closes on every stumble and opens on
// sprinting, corn and hiding. Gap <= CATCH_GAP or 0 lives means CAUGHT.
import { VIEW, TARGET_M, TURKEY, FARMER, SPRINT, stageAt, stageIndexAt, baseSpeed } from './config.js';
import { mulberry32, pick, range } from './random.js';

const OBSTACLES = {
  oven: { w: 76, h: 66, kind: 'jump' },
  hay: { w: 88, h: 58, kind: 'jump', hideable: true },
  fence: { w: 40, h: 72, kind: 'jump' },
  crate: { w: 64, h: 58, kind: 'jump' },
  pot: { w: 66, h: 54, kind: 'jump' },
  table: { w: 110, h: 60, kind: 'jump' },
  line: { w: 130, h: 20, kind: 'duck', top: 522 },
  mud: { w: 130, h: 12, kind: 'slow' },
  knifeStuck: { w: 16, h: 48, kind: 'jump' },
};
const STAGE_TABLE = [
  ['hay', 'hay', 'fence', 'line', 'mud', 'oven', 'corn', 'corn', 'corn', 'feather'],
  ['crate', 'hay', 'line', 'crate', 'mud', 'oven', 'corn', 'corn', 'feather', 'hay'],
  ['oven', 'pot', 'table', 'oven', 'line', 'pot', 'corn', 'oven', 'feather', 'mud'],
];

export function createWorld(seed) {
  const rng = mulberry32(seed || 7);
  const w = {
    rng,
    state: 'title', // title | play | caught | escaped
    time: 0,
    distance: 0,
    score: 0,
    bonus: 0,
    lives: 3,
    stamina: 100,
    gap: FARMER.START_GAP,
    speed: 0,
    sprinting: false,
    invuln: 0,
    shake: 0,
    stage: 0,
    banner: null,
    bannerT: 0,
    spawnIn: 300,
    knifeIn: 2.2,
    obstacles: [],
    knives: [],
    pickups: [],
    floats: [],
    clouds: [],
    birds: [],
    turkey: {
      x: TURKEY.START_X, y: VIEW.GROUND_Y, vy: 0,
      jumping: false, ducking: false, hidden: false,
      hideT: 0, hideCd: 0, runPhase: 0, inMud: false,
    },
    farmer: { searching: false, searchT: 0, grabT: 0 },
    best: 0,
    muted: false,
    stats: { jumps: 0, ducks: 0, hides: 0, sprintSecs: 0, knivesDodged: 0, corn: 0, feathers: 0 },
  };
  seedScenery(w);
  return w;
}

function resetRun(w) {
  const fresh = createWorld(7);
  fresh.best = w.best;
  fresh.muted = w.muted;
  Object.assign(w, fresh);
  w.state = 'play';
  seedScenery(w);
}

function seedScenery(w) {
  w.clouds = [];
  for (let i = 0; i < 6; i++) w.clouds.push({ x: w.rng() * VIEW.W, y: 40 + w.rng() * 150, s: 0.6 + w.rng() * 0.9, v: 6 + w.rng() * 10 });
  w.birds = [];
  for (let i = 0; i < 3; i++) w.birds.push({ x: w.rng() * VIEW.W, y: 90 + w.rng() * 120, p: w.rng() * 6.28, v: 26 + w.rng() * 18 });
}

export function startRun(w) { resetRun(w); }

function addFloat(w, x, y, text, color) {
  w.floats.push({ x, y, text, color: color || '#fff', t: 0 });
}

function stumble(w, sfx, why) {
  if (w.invuln > 0 || w.turkey.hidden) return;
  w.lives -= 1;
  w.invuln = 1.4;
  w.shake = 0.35;
  w.gap = Math.max(0, w.gap - FARMER.STUMBLE_PUSH);
  addFloat(w, w.turkey.x, w.turkey.y - 90, why || 'OUCH!', '#ff5a4e');
  if (sfx) sfx.stumble();
  if (w.lives <= 0) endCaught(w, sfx);
}

function endCaught(w, sfx) {
  w.state = 'caught';
  w.farmer.grabT = 0.6;
  w.best = Math.max(w.best, Math.floor(w.distance));
  if (sfx) sfx.caught();
}

function endEscaped(w, sfx) {
  w.state = 'escaped';
  w.best = Math.max(w.best, TARGET_M);
  if (sfx) sfx.fanfare();
}

function spawnObstacle(w) {
  const table = STAGE_TABLE[w.stage];
  const type = pick(w.rng, table);
  const x = VIEW.W + 80;
  if (type === 'corn' || type === 'feather') {
    const high = w.rng() < 0.35;
    w.pickups.push({
      type, x, y: high ? VIEW.GROUND_Y - 120 : VIEW.GROUND_Y - 44,
      taken: false, bob: w.rng() * 6.28,
    });
    return;
  }
  const def = OBSTACLES[type];
  w.obstacles.push({
    type, x, w: def.w, h: def.h, kind: def.kind,
    top: def.top || (VIEW.GROUND_Y - def.h),
    hideable: !!def.hideable, hit: false,
  });
}

function spawnKnife(w) {
  // Telegraph: a shadow + "!" marks the landing spot BEFORE the blade falls.
  const tx = range(w.rng, Math.max(220, w.turkey.x - 30), w.turkey.x + 320);
  w.knives.push({ x: tx, y: -40, state: 'warn', t: 0.55, stuck: false });
}

function turkeyBox(w) {
  const t = w.turkey;
  const h = t.ducking ? TURKEY.DUCK_H : TURKEY.STAND_H;
  return { x0: t.x - TURKEY.HALF_W, x1: t.x + TURKEY.HALF_W, y0: t.y - h, y1: t.y };
}

export function updateWorld(w, input, sfx, dt) {
  w.time += dt;
  if (w.shake > 0) w.shake -= dt;
  if (w.invuln > 0) w.invuln -= dt;
  for (const f of w.floats) f.t += dt;
  w.floats = w.floats.filter((f) => f.t < 1.1);
  for (const c of w.clouds) { c.x -= c.v * dt; if (c.x < -160) { c.x = VIEW.W + 120; c.y = 40 + w.rng() * 150; } }
  for (const b of w.birds) { b.x -= b.v * dt; b.p += dt * 6; if (b.x < -40) { b.x = VIEW.W + 40; b.y = 90 + w.rng() * 120; } }

  if (w.state === 'title') {
    if (input.wasPressed('jump') || input.wasPressed('restart')) { startRun(w); if (sfx) sfx.gobble(); }
    return;
  }
  if (w.state === 'caught' || w.state === 'escaped') {
    if (input.wasPressed('jump') || input.wasPressed('restart')) { startRun(w); if (sfx) sfx.gobble(); }
    return;
  }

  // --- stage ---
  const stage = stageIndexAt(w.distance);
  if (stage !== w.stage) {
    w.stage = stage;
    w.banner = STAGES_NAMES[stage] + ' — LEBIH CEPAT!';
    w.bannerT = 2.2;
    if (sfx) sfx.stage();
  }
  if (w.bannerT > 0) w.bannerT -= dt;

  const t = w.turkey;

  // --- hide: frozen world, farmer searches, gap recovers ---
  if (t.hidden) {
    t.hideT -= dt;
    w.gap = Math.min(FARMER.MAX_GAP, w.gap + FARMER.HIDE_PUSH_PER_S * dt);
    w.farmer.searching = true;
    w.farmer.searchT += dt;
    if (t.hideT <= 0) {
      t.hidden = false;
      t.hideCd = 3;
      w.farmer.searching = false;
      addFloat(w, t.x, t.y - 100, 'PHEW!', '#ffe27a');
      if (sfx) sfx.hide();
    }
    return;
  }
  if (t.hideCd > 0) t.hideCd -= dt;

  // --- movement ---
  const inMud = w.obstacles.some((o) => o.type === 'mud' && t.x > o.x - o.w / 2 && t.x < o.x + o.w / 2 && t.y >= VIEW.GROUND_Y - 1);
  t.inMud = inMud;
  const moveSpeed = inMud ? TURKEY.MUD_SPEED : TURKEY.MOVE_SPEED;
  if (input.isDown('left')) t.x -= moveSpeed * dt;
  if (input.isDown('right')) t.x += moveSpeed * dt;
  t.x = Math.max(TURKEY.MIN_X, Math.min(TURKEY.MAX_X, t.x));

  // --- sprint ---
  const wantSprint = input.isDown('sprint') && w.stamina > 0;
  w.sprinting = wantSprint && !inMud;
  if (w.sprinting) {
    w.stamina = Math.max(0, w.stamina - SPRINT.DRAIN_PER_S * dt);
    w.stats.sprintSecs += dt;
  } else {
    w.stamina = Math.min(100, w.stamina + SPRINT.REGEN_PER_S * dt);
  }

  // --- jump / duck ---
  t.ducking = input.isDown('duck') && !t.jumping;
  if (input.wasPressed('jump') && !t.jumping) {
    t.vy = TURKEY.JUMP_V;
    t.jumping = true;
    t.ducking = false;
    w.stats.jumps += 1;
    if (sfx) sfx.jump();
  }
  if (t.jumping) {
    t.vy += TURKEY.GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= VIEW.GROUND_Y) { t.y = VIEW.GROUND_Y; t.vy = 0; t.jumping = false; }
  }
  t.runPhase += dt * (w.sprinting ? 16 : 11);

  // --- world speed + distance ---
  let speed = baseSpeed(w.distance);
  if (w.sprinting) speed *= SPRINT.MUL;
  if (inMud) speed *= 0.55;
  w.speed = speed;
  w.distance += (speed * dt) / 10;
  w.score = Math.floor(w.distance * 2) + w.bonus;

  // --- farmer gap ---
  w.gap -= FARMER.DRIFT_PER_S * dt;
  if (w.sprinting) w.gap += FARMER.SPRINT_PUSH_PER_S * dt;
  if (inMud) w.gap -= 18 * dt;
  w.gap = Math.max(0, Math.min(FARMER.MAX_GAP, w.gap));
  if (w.gap <= FARMER.CATCH_GAP) { endCaught(w, sfx); return; }
  if (w.distance >= TARGET_M) { endEscaped(w, sfx); return; }

  // --- hide trigger ---
  if (input.wasPressed('hide') && t.hideCd <= 0 && !t.jumping) {
    const near = w.obstacles.find((o) => o.hideable && Math.abs(o.x - t.x) < 90 && t.y >= VIEW.GROUND_Y - 1);
    if (near) {
      t.hidden = true;
      t.hideT = 1.8;
      w.stats.hides += 1;
      addFloat(w, t.x, t.y - 100, 'HIDDEN!', '#ffe27a');
      if (sfx) sfx.hide();
      return;
    }
  }

  // --- spawning ---
  w.spawnIn -= speed * dt;
  if (w.spawnIn <= 0) {
    spawnObstacle(w);
    w.spawnIn = range(w.rng, 260, 480);
  }
  w.knifeIn -= dt;
  if (w.knifeIn <= 0) {
    spawnKnife(w);
    if (sfx) sfx.whistle();
    w.knifeIn = range(w.rng, w.stage === 2 ? 1.6 : 2.2, w.stage === 2 ? 2.6 : 3.6);
  }

  // --- scroll + cull ---
  const dx = speed * dt;
  for (const o of w.obstacles) o.x -= dx;
  for (const p of w.pickups) { p.x -= dx; p.bob += dt * 5; }
  w.obstacles = w.obstacles.filter((o) => o.x > -160);
  w.pickups = w.pickups.filter((p) => p.x > -60);

  // --- knives ---
  for (const k of w.knives) {
    if (k.state === 'warn') {
      k.t -= dt;
      if (k.t <= 0) { k.state = 'fall'; }
    } else if (k.state === 'fall') {
      k.y += 2600 * dt;
      if (k.y >= VIEW.GROUND_Y - 46) {
        k.y = VIEW.GROUND_Y - 46;
        k.state = 'stuck';
        k.stuckT = 0;
        if (sfx) sfx.thud();
        if (Math.abs(t.x - k.x) < 30 && t.y >= VIEW.GROUND_Y - 1 && w.invuln <= 0) {
          w.gap = Math.max(0, w.gap - FARMER.KNIFE_PUSH);
          stumble(w, sfx, 'PISAU!');
        } else {
          w.stats.knivesDodged += 1;
        }
        w.obstacles.push({ type: 'knifeStuck', x: k.x, w: 16, h: 48, kind: 'jump', top: VIEW.GROUND_Y - 48, hit: false });
      }
    } else if (k.state === 'stuck') {
      k.stuckT += dt;
      k.x -= dx;
    }
  }
  w.knives = w.knives.filter((k) => !(k.state === 'stuck' && k.stuckT > 0.4) && k.x > -60);

  // --- pickups ---
  const box = turkeyBox(w);
  for (const p of w.pickups) {
    if (p.taken) continue;
    const py = p.y + Math.sin(p.bob) * 4;
    if (Math.abs(p.x - t.x) < 34 && py > box.y0 - 10 && py < box.y1 + 10) {
      p.taken = true;
      if (p.type === 'corn') {
        w.bonus += 10;
        w.gap = Math.min(FARMER.MAX_GAP, w.gap + FARMER.CORN_PUSH);
        w.stats.corn += 1;
        addFloat(w, p.x, py - 24, '+10', '#ffe27a');
        if (sfx) sfx.pickup();
      } else {
        w.bonus += 100;
        w.stats.feathers += 1;
        addFloat(w, p.x, py - 24, '+100 BULU EMAS!', '#ffd24a');
        if (sfx) sfx.feather();
      }
    }
  }
  w.pickups = w.pickups.filter((p) => !p.taken);

  // --- obstacle collisions ---
  for (const o of w.obstacles) {
    if (o.hit) continue;
    const ox0 = o.x - o.w / 2, ox1 = o.x + o.w / 2;
    if (box.x1 < ox0 + 4 || box.x0 > ox1 - 4) continue;
    if (o.type === 'mud') continue;
    if (o.kind === 'duck') {
      // clothesline bar: only hurts a standing turkey
      if (!t.ducking && box.y0 < o.top + 20) { o.hit = true; stumble(w, sfx, 'JEMURAN!'); }
      continue;
    }
    if (box.y1 > o.top + 10) { o.hit = true; stumble(w, sfx, 'ADUH!'); if (w.state !== 'play') return; }
  }
}

const STAGES_NAMES = ['FARMYARD', 'ORCHARD', 'KITCHEN'];
