// Gobble Dash: Farmyard Chase — tuning knobs in one place.
// Canvas is a fixed 1280x720 stage; the ground line sits at y=600.
export const VIEW = { W: 1280, H: 720, GROUND_Y: 600 };
export const TARGET_M = 1500;
export const TURKEY = {
  MIN_X: 170,
  MAX_X: 620,
  START_X: 340,
  HALF_W: 20,
  STAND_H: 60,
  DUCK_H: 36,
  MOVE_SPEED: 340,
  MUD_SPEED: 170,
  JUMP_V: -880,
  GRAVITY: 2500,
};
export const FARMER = {
  START_GAP: 260,
  MAX_GAP: 320,
  CATCH_GAP: 24,
  CLOSE_GAP: 95,
  DRIFT_PER_S: 6,
  SPRINT_PUSH_PER_S: 55,
  STUMBLE_PUSH: 70,
  KNIFE_PUSH: 60,
  CORN_PUSH: 14,
  HIDE_PUSH_PER_S: 55,
};
export const SPRINT = { DRAIN_PER_S: 26, REGEN_PER_S: 16, MIN_TO_START: 15, MUL: 1.55 };
export const STAGES = [
  {
    name: 'FARMYARD',
    from: 0,
    skyTop: '#ffd98a',
    skyMid: '#ffb347',
    skyBot: '#f2a65a',
    hill: '#8fae5d',
    hillFar: '#a8c47c',
    ground: '#b97e46',
    groundDark: '#9c6a38',
    grass: '#7fae4e',
  },
  {
    name: 'ORCHARD',
    from: 500,
    skyTop: '#ffe9a8',
    skyMid: '#f7b95c',
    skyBot: '#ee9a4a',
    hill: '#7da65a',
    hillFar: '#9dbf74',
    ground: '#a97a3f',
    groundDark: '#8d6534',
    grass: '#6f9e46',
  },
  {
    name: 'KITCHEN',
    from: 1000,
    skyTop: '#f6c98a',
    skyMid: '#e89a52',
    skyBot: '#d97e3f',
    hill: '#6d5a44',
    hillFar: '#8a7355',
    ground: '#8a5f36',
    groundDark: '#75502d',
    grass: '#7a5a38',
  },
];
export function stageAt(distanceM) {
  let s = STAGES[0];
  for (const st of STAGES) if (distanceM >= st.from) s = st;
  return s;
}
export function stageIndexAt(distanceM) {
  let i = 0;
  for (let k = 0; k < STAGES.length; k++) if (distanceM >= STAGES[k].from) i = k;
  return i;
}
export function baseSpeed(distanceM) {
  const stage = stageIndexAt(distanceM);
  return Math.min(430, 250 + stage * 40 + distanceM * 0.03);
}
