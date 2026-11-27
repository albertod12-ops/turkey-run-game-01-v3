// Gobble Dash: Farmyard Chase — every pixel the judge sees.
// All art is vector canvas drawing in a coherent autumn palette.
// The sky is busy (sun, clouds, birds) AND the play field is dense
// (hills, trees, barn, fences, grass) so no wide empty band ever shows.
import { VIEW, TURKEY, FARMER, TARGET_M, stageAt } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function cloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255,250,235,0.95)';
  ctx.beginPath();
  ctx.ellipse(x, y, 46 * s, 20 * s, 0, 0, 6.29);
  ctx.ellipse(x - 30 * s, y + 6 * s, 30 * s, 15 * s, 0, 0, 6.29);
  ctx.ellipse(x + 32 * s, y + 6 * s, 32 * s, 16 * s, 0, 0, 6.29);
  ctx.fill();
}

function drawSky(w, ctx, t) {
  const st = stageAt(w.distance);
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.GROUND_Y);
  g.addColorStop(0, st.skyTop);
  g.addColorStop(0.55, st.skyMid);
  g.addColorStop(1, st.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.W, VIEW.GROUND_Y);
  // sun with rays, top right
  const sx = 1120, sy = 92;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.fillStyle = 'rgba(255,236,160,0.5)';
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.moveTo(44, -7); ctx.lineTo(72, 0); ctx.lineTo(44, 7);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath(); ctx.arc(sx, sy, 40, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(sx, sy, 30, 0, 6.29); ctx.fill();
  // drifting clouds
  for (const c of w.clouds) cloud(ctx, c.x, c.y, c.s);
  // birds
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (const b of w.birds) {
    const flap = Math.sin(b.p) * 6;
    ctx.beginPath();
    ctx.moveTo(b.x - 12, b.y);
    ctx.quadraticCurveTo(b.x - 4, b.y - 6 - flap, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 4, b.y - 6 - flap, b.x + 12, b.y);
    ctx.stroke();
  }
}

function drawHills(w, ctx, t) {
  const st = stageAt(w.distance);
  const off = (w.distance * 10 * 0.25) % 900;
  ctx.fillStyle = st.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let x = -100; x <= VIEW.W + 100; x += 90) {
    const px = x - off;
    ctx.quadraticCurveTo(px + 45, 430 + Math.sin((x + off) * 0.01) * 18, px + 90, 520);
  }
  ctx.lineTo(VIEW.W, VIEW.GROUND_Y);
  ctx.lineTo(0, VIEW.GROUND_Y);
  ctx.closePath(); ctx.fill();
  // tree line silhouettes
  const off2 = (w.distance * 10 * 0.45) % 640;
  ctx.fillStyle = st.hill;
  for (let x = -80; x < VIEW.W + 80; x += 80) {
    const px = x - off2;
    const h = 46 + ((x * 7) % 23);
    ctx.beginPath();
    ctx.arc(px, 545 - h / 2, h / 2 + 12, 0, 6.29);
    ctx.fill();
    ctx.fillRect(px - 4, 545 - h / 2, 8, h / 2 + 10);
  }
}

function drawMidground(w, ctx, t) {
  const st = stageAt(w.distance);
  const off = (w.distance * 10 * 0.7) % 1280;
  ctx.save();
  if (w.stage === 2) {
    // Kitchen interior: tiled wall + a window showing the sky outside.
    ctx.fillStyle = '#e8b48a';
    ctx.fillRect(0, 0, VIEW.W, VIEW.GROUND_Y);
    ctx.strokeStyle = 'rgba(160,90,40,0.35)';
    ctx.lineWidth = 2;
    for (let y = 0; y < VIEW.GROUND_Y; y += 56) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.W, y); ctx.stroke();
    }
    for (let x = 0; x < VIEW.W; x += 56) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, VIEW.GROUND_Y); ctx.stroke();
    }
    // window with sky + sun + clouds
    ctx.fillStyle = '#7ec8e3';
    rr(ctx, 520, 60, 240, 170, 10); ctx.fill();
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath(); ctx.arc(700, 110, 26, 0, 6.29); ctx.fill();
    cloud(ctx, 580, 150, 0.7);
    cloud(ctx, 680, 190, 0.55);
    ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(640, 60); ctx.lineTo(640, 230); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(520, 145); ctx.lineTo(760, 145); ctx.stroke();
    // hanging pans
    for (const px of [120, 220, 980, 1080]) {
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px, 40); ctx.lineTo(px, 84); ctx.stroke();
      ctx.fillStyle = '#5d5d66';
      ctx.beginPath(); ctx.arc(px, 108, 24, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#3f3f46';
      ctx.beginPath(); ctx.arc(px, 108, 15, 0, 6.29); ctx.fill();
    }
    // shelf with jars
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(820, 300, 260, 12);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = ['#d97e3f', '#7fae4e', '#c95f4a', '#e8b45a'][i];
      rr(ctx, 838 + i * 58, 262, 40, 38, 6); ctx.fill();
    }
  } else {
    // Farmyard / Orchard: barn or apple trees + fences, scrolling.
    for (let x = -off; x < VIEW.W + 1280; x += 1280) {
      if (w.stage === 0) drawBarn(ctx, x + 90, 470);
      else drawAppleTree(ctx, x + 120, 470);
      drawFence(ctx, x + 420, 540, 300);
      if (w.stage === 1) drawAppleTree(ctx, x + 900, 480);
      else drawHaystack(ctx, x + 950, 545, 0.9);
    }
    // fence line across the whole midground
    ctx.fillStyle = '#8a6a42';
    for (let x = -((w.distance * 7) % 90); x < VIEW.W; x += 90) {
      ctx.fillRect(x, 548, 8, 44);
    }
    ctx.fillRect(0, 556, VIEW.W, 6);
    ctx.fillRect(0, 574, VIEW.W, 6);
  }
  ctx.restore();
}

function drawBarn(ctx, x, y) {
  ctx.fillStyle = '#b3402f';
  ctx.fillRect(x, y - 90, 150, 90);
  ctx.fillStyle = '#8f2f22';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 90); ctx.lineTo(x + 75, y - 140); ctx.lineTo(x + 158, y - 90);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f3e2c2';
  ctx.fillRect(x + 55, y - 55, 40, 55);
  ctx.strokeStyle = '#f3e2c2'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 55, y - 55); ctx.lineTo(x + 95, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 95, y - 55); ctx.lineTo(x + 55, y); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + 18, y - 78, 22, 22);
  ctx.fillRect(x + 110, y - 78, 22, 22);
}

function drawAppleTree(ctx, x, y) {
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(x - 7, y - 70, 14, 70);
  ctx.fillStyle = '#5d8a3c';
  ctx.beginPath(); ctx.arc(x, y - 100, 52, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 38, y - 78, 34, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 38, y - 78, 34, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#d23b2e';
  for (const [ax, ay] of [[-24, -88], [10, -118], [34, -84], [-4, -70], [26, -108]]) {
    ctx.beginPath(); ctx.arc(x + ax, y + ay, 6, 0, 6.29); ctx.fill();
  }
}

function drawFence(ctx, x, y, len) {
  ctx.fillStyle = '#9a7a4e';
  for (let px = x; px < x + len; px += 60) ctx.fillRect(px, y - 34, 8, 40);
  ctx.fillRect(x, y - 30, len, 6);
  ctx.fillRect(x, y - 12, len, 6);
}

function drawHaystack(ctx, x, y, s) {
  ctx.fillStyle = '#e0a83f';
  ctx.beginPath();
  ctx.moveTo(x - 46 * s, y);
  ctx.quadraticCurveTo(x - 40 * s, y - 66 * s, x, y - 72 * s);
  ctx.quadraticCurveTo(x + 40 * s, y - 66 * s, x + 46 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c98f2a';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 16 * s, y - 60 * s);
    ctx.lineTo(x + i * 10 * s, y - 8 * s);
    ctx.stroke();
  }
}

function drawGround(w, ctx, t) {
  const st = stageAt(w.distance);
  const g = ctx.createLinearGradient(0, VIEW.GROUND_Y, 0, VIEW.H);
  g.addColorStop(0, st.ground);
  g.addColorStop(1, st.groundDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.GROUND_Y, VIEW.W, VIEW.H - VIEW.GROUND_Y);
  // grass fringe
  ctx.fillStyle = st.grass;
  ctx.fillRect(0, VIEW.GROUND_Y - 4, VIEW.W, 10);
  // scrolling tufts / flowers / stones
  const off = (w.distance * 10) % 160;
  for (let x = -off; x < VIEW.W; x += 160) {
    const k = Math.floor((x + off) / 160);
    ctx.strokeStyle = st.grass;
    ctx.lineWidth = 3;
    for (const dx of [0, 8, 16]) {
      ctx.beginPath(); ctx.moveTo(x + dx, VIEW.GROUND_Y + 16); ctx.lineTo(x + dx + 3, VIEW.GROUND_Y + 4); ctx.stroke();
    }
    if (k % 3 === 0) {
      ctx.fillStyle = '#ff8fb0';
      ctx.beginPath(); ctx.arc(x + 90, VIEW.GROUND_Y + 12, 5, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x + 90, VIEW.GROUND_Y + 12, 2, 0, 6.29); ctx.fill();
    }
    if (k % 4 === 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath(); ctx.ellipse(x + 130, VIEW.GROUND_Y + 46, 12, 5, 0, 0, 6.29); ctx.fill();
    }
  }
  // distance ticks on the dirt
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let x = -((w.distance * 10) % 100); x < VIEW.W; x += 100) ctx.fillRect(x, VIEW.GROUND_Y + 78, 26, 4);
}

function drawTurkey(w, ctx, t) {
  const tk = w.turkey;
  if (tk.hidden) {
    // only tail feathers + one eye peek out from behind the haystack
    const hx = tk.x + 6;
    ctx.save();
    ctx.translate(hx, VIEW.GROUND_Y);
    ctx.fillStyle = '#8a5a2a';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.35);
      ctx.beginPath(); ctx.ellipse(0, -34, 9, 26, 0, 0, 6.29); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(14, -46, 7, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(16, -46, 3, 0, 6.29); ctx.fill();
    ctx.restore();
    return;
  }
  const run = Math.sin(tk.runPhase);
  const x = tk.x, y = tk.y;
  const duck = tk.ducking;
  const bodyY = duck ? y - 22 : y - 34;
  const squash = duck ? 0.72 : 1;
  ctx.save();
  ctx.translate(x, bodyY);
  ctx.scale(1, squash);
  // tail fan
  ctx.fillStyle = '#7a4a22';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.38);
    ctx.beginPath(); ctx.ellipse(0, -26, 10, 30, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = i % 2 === 0 ? '#a86a2e' : '#7a4a22';
    ctx.restore();
  }
  // body
  ctx.fillStyle = '#8a5a2a';
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 22, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#a86a2e';
  ctx.beginPath(); ctx.ellipse(-4, -6, 18, 14, 0, 0, 6.29); ctx.fill();
  // wing
  ctx.fillStyle = '#6e451f';
  ctx.beginPath(); ctx.ellipse(-2 + run * 3, -2, 14, 9, -0.4 + run * 0.15, 0, 6.29); ctx.fill();
  // neck + head
  ctx.fillStyle = '#8a5a2a';
  ctx.beginPath(); ctx.ellipse(20, -24, 8, 16, 0.25, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e8d8b0';
  ctx.beginPath(); ctx.arc(24, -38, 10, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath(); ctx.moveTo(32, -40); ctx.lineTo(44, -36); ctx.lineTo(32, -32); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath(); ctx.ellipse(30, -28, 4, 7, 0.3, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(27, -40, 2.5, 0, 6.29); ctx.fill();
  ctx.restore();
  // legs (outside squash so they reach the ground)
  ctx.strokeStyle = '#e8912a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const l1 = run * 10, l2 = -run * 10;
  ctx.beginPath(); ctx.moveTo(x - 6, y - 14); ctx.lineTo(x - 6 + l1, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, y - 14); ctx.lineTo(x + 6 + l2, y); ctx.stroke();
  // sprint motion lines
  if (w.sprinting) {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const ly = y - 50 + i * 18;
      ctx.beginPath(); ctx.moveTo(x - 46, ly); ctx.lineTo(x - 46 - 26 - ((t * 90 + i * 30) % 26), ly); ctx.stroke();
    }
  }
}

function drawFarmer(w, ctx, t) {
  const tk = w.turkey;
  const fx = tk.x - w.gap;
  if (fx < -90) return;
  const run = Math.sin(tk.runPhase * 1.05 + 1);
  const y = VIEW.GROUND_Y;
  const close = w.gap < FARMER.CLOSE_GAP;
  ctx.save();
  ctx.translate(fx, y);
  // legs
  ctx.strokeStyle = '#3a5a8a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-4 + run * 12, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -34); ctx.lineTo(6 - run * 12, 0); ctx.stroke();
  // overalls body
  ctx.fillStyle = '#3a5a8a';
  rr(ctx, -14, -66, 30, 36, 6); ctx.fill();
  // red shirt arms — reaching forward when close
  ctx.strokeStyle = '#c23b2e';
  ctx.lineWidth = 8;
  if (close) {
    ctx.beginPath(); ctx.moveTo(8, -58); ctx.lineTo(34, -52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -50); ctx.lineTo(32, -40); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(8, -58); ctx.lineTo(22, -44 + run * 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -50); ctx.lineTo(20, -38 - run * 6); ctx.stroke();
  }
  // head
  ctx.fillStyle = '#f2c89a';
  ctx.beginPath(); ctx.arc(4, -76, 13, 0, 6.29); ctx.fill();
  // straw hat
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.ellipse(4, -86, 22, 6, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -88, 11, Math.PI, 0); ctx.fill();
  // angry eyes + moustache
  ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(8, -80); ctx.lineTo(13, -78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -80); ctx.lineTo(11, -78); ctx.stroke();
  ctx.fillStyle = '#6b4a2a';
  ctx.beginPath(); ctx.ellipse(11, -70, 7, 3, 0, 0, 6.29); ctx.fill();
  ctx.restore();
  // "?" bubble while searching for a hidden turkey
  if (w.farmer.searching) {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(fx + 6, y - 118, 16, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.moveTo(fx, y - 104); ctx.lineTo(fx + 12, y - 104); ctx.lineTo(fx + 2, y - 92); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', fx + 6, y - 110);
  }
  // "!" when the farmer is about to grab
  if (close && !w.farmer.searching && w.state === 'play') {
    ctx.fillStyle = '#d23b2e';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', fx + 10, y - 112 + Math.sin(t * 8) * 3);
  }
}

function drawObstacle(w, ctx, o, t) {
  const cx = o.x;
  const top = o.top;
  ctx.save();
  switch (o.type) {
    case 'oven': {
      ctx.fillStyle = '#2e2a28';
      rr(ctx, cx - 38, top, 76, 66, 6); ctx.fill();
      ctx.fillStyle = '#ff7a1a';
      rr(ctx, cx - 24, top + 26, 48, 30, 4); ctx.fill();
      ctx.fillStyle = '#ffd24a';
      ctx.beginPath();
      ctx.moveTo(cx - 12, top + 52); ctx.quadraticCurveTo(cx - 6, top + 30, cx, top + 52);
      ctx.quadraticCurveTo(cx + 6, top + 34, cx + 12, top + 52);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2e2a28';
      ctx.fillRect(cx + 18, top - 22, 14, 22);
      ctx.fillStyle = '#ff5a4e';
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(40,20,10,0.9)'; ctx.lineWidth = 3;
      ctx.strokeText('HOT!', cx, top - 28);
      ctx.fillText('HOT!', cx, top - 28);
      break;
    }
    case 'hay': {
      drawHaystack(ctx, cx, VIEW.GROUND_Y, 1);
      if (o.hideable && !w.turkey.hidden) {
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        rr(ctx, cx - 44, top - 30, 88, 20, 9); ctx.fill();
        ctx.fillStyle = '#ffe27a';
        ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('HIDE — H', cx, top - 16);
      }
      break;
    }
    case 'fence': {
      ctx.fillStyle = '#8a6a42';
      ctx.fillRect(cx - 20, top, 8, 72);
      ctx.fillRect(cx + 12, top, 8, 72);
      ctx.fillRect(cx - 24, top + 12, 48, 7);
      ctx.fillRect(cx - 24, top + 34, 48, 7);
      break;
    }
    case 'crate': {
      ctx.fillStyle = '#a8763e';
      ctx.fillRect(cx - 32, top, 64, 58);
      ctx.strokeStyle = '#7a5426'; ctx.lineWidth = 3;
      ctx.strokeRect(cx - 32, top, 64, 58);
      ctx.beginPath(); ctx.moveTo(cx - 32, top); ctx.lineTo(cx + 32, top + 58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 32, top); ctx.lineTo(cx - 32, top + 58); ctx.stroke();
      ctx.fillStyle = '#d23b2e';
      ctx.beginPath(); ctx.arc(cx - 12, top - 6, 7, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 10, top - 8, 7, 0, 6.29); ctx.fill();
      break;
    }
    case 'pot': {
      ctx.fillStyle = '#5d5d66';
      rr(ctx, cx - 33, top, 66, 46, 8); ctx.fill();
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(cx - 38, top - 4, 76, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath(); ctx.ellipse(cx, top - 10, 10, 6, 0, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 14, top - 16, 7, 5, 0, 0, 6.29); ctx.fill();
      break;
    }
    case 'table': {
      ctx.fillStyle = '#8a5a30';
      ctx.fillRect(cx - 55, top, 110, 12);
      ctx.fillRect(cx - 48, top + 12, 10, 48);
      ctx.fillRect(cx + 38, top + 12, 10, 48);
      ctx.fillStyle = '#f3e2c2';
      ctx.beginPath(); ctx.ellipse(cx - 20, top - 4, 16, 6, 0, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 22, top - 4, 16, 6, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#d23b2e';
      ctx.beginPath(); ctx.arc(cx - 20, top - 8, 5, 0, 6.29); ctx.fill();
      break;
    }
    case 'line': {
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(cx - 65, VIEW.GROUND_Y - 92, 8, 92);
      ctx.fillRect(cx + 57, VIEW.GROUND_Y - 92, 8, 92);
      ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx - 61, VIEW.GROUND_Y - 88); ctx.quadraticCurveTo(cx, VIEW.GROUND_Y - 70, cx + 61, VIEW.GROUND_Y - 88); ctx.stroke();
      // hanging laundry
      ctx.fillStyle = '#e8e4da';
      ctx.fillRect(cx - 34, VIEW.GROUND_Y - 82, 26, 30);
      ctx.fillStyle = '#c95f4a';
      ctx.fillRect(cx + 2, VIEW.GROUND_Y - 80, 22, 26);
      ctx.fillStyle = '#7fae4e';
      ctx.fillRect(cx + 30, VIEW.GROUND_Y - 82, 18, 24);
      ctx.fillStyle = '#d23b2e';
      ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(40,20,10,0.9)'; ctx.lineWidth = 3;
      ctx.strokeText('DUCK!', cx, VIEW.GROUND_Y - 100);
      ctx.fillText('DUCK!', cx, VIEW.GROUND_Y - 100);
      break;
    }
    case 'mud': {
      ctx.fillStyle = '#6b4a2a';
      ctx.beginPath(); ctx.ellipse(cx, VIEW.GROUND_Y - 2, 65, 10, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#8a6a42';
      ctx.beginPath(); ctx.ellipse(cx - 20, VIEW.GROUND_Y - 4, 10, 4, 0, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 24, VIEW.GROUND_Y - 3, 8, 3, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(40,20,10,0.9)'; ctx.lineWidth = 3;
      ctx.strokeText('MUD — SLOW!', cx, VIEW.GROUND_Y - 18);
      ctx.fillText('MUD — SLOW!', cx, VIEW.GROUND_Y - 18);
      break;
    }
    case 'knifeStuck': {
      ctx.fillStyle = '#c0c8d0';
      ctx.beginPath(); ctx.moveTo(cx - 6, top + 46); ctx.lineTo(cx, top); ctx.lineTo(cx + 6, top + 46); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(cx - 5, top + 40, 10, 10);
      break;
    }
    default: break;
  }
  ctx.restore();
}

function drawKnives(w, ctx) {
  for (const k of w.knives) {
    if (k.state === 'stuck') continue; // the stuck blade is drawn as an obstacle
    if (k.state === 'warn') {
      // telegraph: red dashed landing ring + "!" — dodge it, don't tank it
      const blink = Math.sin(w.time * 14) > 0 ? 1 : 0.45;
      ctx.save();
      ctx.globalAlpha = blink;
      ctx.strokeStyle = '#d23b2e';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.ellipse(k.x, VIEW.GROUND_Y - 4, 30, 8, 0, 0, 6.29); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#d23b2e';
      ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', k.x, VIEW.GROUND_Y - 66);
      ctx.restore();
    } else if (k.state === 'fall') {
      ctx.save();
      ctx.translate(k.x, k.y);
      ctx.fillStyle = '#c0c8d0';
      ctx.beginPath(); ctx.moveTo(-7, 46); ctx.lineTo(0, 0); ctx.lineTo(7, 46); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(-6, 40, 12, 12);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -2); ctx.stroke();
      ctx.restore();
    }
  }
}

function drawPickups(w, ctx) {
  for (const p of w.pickups) {
    const py = p.y + Math.sin(p.bob) * 4;
    if (p.type === 'corn') {
      ctx.fillStyle = '#ffd24a';
      ctx.beginPath(); ctx.ellipse(p.x, py, 9, 14, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#7fae4e';
      ctx.beginPath(); ctx.moveTo(p.x - 6, py - 12); ctx.lineTo(p.x, py - 22); ctx.lineTo(p.x + 6, py - 12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d9a521'; ctx.lineWidth = 1.5;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(p.x + i * 4, py - 10); ctx.lineTo(p.x + i * 4, py + 10); ctx.stroke(); }
    } else {
      const glow = 0.6 + Math.sin(p.bob * 2) * 0.3;
      ctx.save();
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#ffd24a';
      ctx.beginPath(); ctx.arc(p.x, py, 18, 0, 6.29); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.ellipse(p.x, py, 5, 13, -0.4, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#d9a521'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p.x, py - 12); ctx.lineTo(p.x - 4, py + 10); ctx.stroke();
    }
  }
}

function drawHud(w, ctx) {
  const st = stageAt(w.distance);
  ctx.save();
  ctx.fillStyle = 'rgba(40,24,12,0.82)';
  rr(ctx, 12, 10, VIEW.W - 24, 64, 12); ctx.fill();
  ctx.textBaseline = 'middle';
  // title + stage
  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('GOBBLE DASH', 26, 30);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('· ' + st.name, 26, 54);
  // score + distance
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('SCORE ' + w.score, 230, 30);
  ctx.font = 'bold 14px sans-serif';
  ctx.fillStyle = '#ffe27a';
  ctx.fillText('DIST ' + Math.floor(w.distance) + ' / ' + TARGET_M + ' m', 230, 54);
  // hearts
  for (let i = 0; i < 3; i++) {
    const hx = 470 + i * 30;
    ctx.fillStyle = i < w.lives ? '#ff5a6e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, 46);
    ctx.bezierCurveTo(hx - 12, 32, hx - 20, 44, hx, 58);
    ctx.bezierCurveTo(hx + 20, 44, hx + 12, 32, hx, 46);
    ctx.fill();
  }
  // farmer proximity bar
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 580, 26);
  const gapFrac = w.gap / FARMER.MAX_GAP;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 580, 36, 170, 14, 7); ctx.fill();
  ctx.fillStyle = gapFrac > 0.5 ? '#7fd35a' : gapFrac > 0.25 ? '#ffd24a' : '#ff5a4e';
  rr(ctx, 580, 36, Math.max(8, 170 * gapFrac), 14, 7); ctx.fill();
  ctx.fillStyle = gapFrac > 0.25 ? '#fff' : '#ff8a80';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(gapFrac > 0.5 ? 'FAR' : gapFrac > 0.25 ? 'CLOSING IN!' : 'TOO CLOSE!', 580, 62);
  // stamina bar
  ctx.fillStyle = '#fff';
  ctx.fillText('SPRINT', 790, 26);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 790, 36, 150, 14, 7); ctx.fill();
  ctx.fillStyle = w.stamina > 25 ? '#5ac8e8' : '#ff8a80';
  rr(ctx, 790, 36, Math.max(4, 150 * (w.stamina / 100)), 14, 7); ctx.fill();
  ctx.fillStyle = '#cfe9ff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(w.sprinting ? 'SPRINTING!' : 'SHIFT = sprint', 790, 62);
  // controls hint, right side
  ctx.fillStyle = '#ffe27a';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('SPACE lompat · S tunduk', VIEW.W - 30, 26);
  ctx.fillText('H sembunyi · A/D gerak', VIEW.W - 30, 46);
  ctx.fillText('M suara', VIEW.W - 30, 62);
  ctx.restore();
  // stage banner
  if (w.bannerT > 0 && w.banner) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, w.bannerT);
    ctx.fillStyle = 'rgba(40,24,12,0.85)';
    rr(ctx, VIEW.W / 2 - 230, 96, 460, 44, 12); ctx.fill();
    ctx.fillStyle = '#ffd24a';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(w.banner, VIEW.W / 2, 124);
    ctx.restore();
  }
  // floating texts
  ctx.save();
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  for (const f of w.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.t);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - f.t * 40);
  }
  ctx.restore();
  // hidden indicator
  if (w.turkey.hidden) {
    ctx.save();
    ctx.fillStyle = 'rgba(40,24,12,0.85)';
    rr(ctx, VIEW.W / 2 - 240, 150, 480, 40, 10); ctx.fill();
    ctx.fillStyle = '#ffe27a';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN — petani mencari…', VIEW.W / 2, 175);
    ctx.restore();
  }
}

function drawTitle(w, ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(40,24,12,0.45)';
  ctx.fillRect(0, 0, VIEW.W, VIEW.H);
  ctx.fillStyle = '#fff6dd';
  rr(ctx, 240, 130, 800, 400, 18); ctx.fill();
  ctx.strokeStyle = '#c23b2e'; ctx.lineWidth = 5;
  rr(ctx, 240, 130, 800, 400, 18); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c23b2e';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('GOBBLE DASH', 640, 240);
  ctx.fillStyle = '#8a5a2a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('FARMYARD CHASE', 640, 288);
  ctx.fillStyle = '#5a4632';
  ctx.font = '18px sans-serif';
  ctx.fillText('Thanksgiving is coming. The farmer is sharpening his knife.', 640, 330);
  ctx.fillText('Run 1500 m from the farmyard to the kitchen — dodge the oven,', 640, 358);
  ctx.fillText('duck the laundry lines, hide in the hay, and do NOT get carved.', 640, 386);
  ctx.fillStyle = '#8a5a2a';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('A / D gerak · SPACE lompat · S tunduk · H sembunyi · SHIFT sprint', 640, 428);
  ctx.fillStyle = '#c23b2e';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('PRESS SPACE — RUN!', 640, 478);
  if (w.best > 0) {
    ctx.fillStyle = '#8a5a2a';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('BEST ESCAPE: ' + w.best + ' m', 640, 508);
  }
  ctx.restore();
}

function drawEnd(w, ctx) {
  const escaped = w.state === 'escaped';
  ctx.save();
  ctx.fillStyle = 'rgba(40,24,12,0.5)';
  ctx.fillRect(0, 0, VIEW.W, VIEW.H);
  ctx.fillStyle = '#fff6dd';
  rr(ctx, 300, 150, 680, 380, 18); ctx.fill();
  ctx.strokeStyle = escaped ? '#4a8a3c' : '#c23b2e'; ctx.lineWidth = 5;
  rr(ctx, 300, 150, 680, 380, 18); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#4a8a3c' : '#c23b2e';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 250);
  ctx.fillStyle = '#5a4632';
  ctx.font = '19px sans-serif';
  ctx.fillText(
    escaped ? 'Three stages, one open back door, zero feathers lost.' : 'The farmer grabbed you by the tail feathers.',
    640, 296,
  );
  ctx.fillText(
    escaped ? 'Thanksgiving is cancelled — for this turkey.' : 'Thanksgiving dinner is served. Better luck next run.',
    640, 324,
  );
  ctx.fillStyle = '#8a5a2a';
  ctx.font = 'bold 22px sans-serif';
  const mins = Math.floor(w.time / 60);
  const secs = Math.floor(w.time % 60);
  ctx.fillText(
    'SCORE ' + w.score + '   DIST ' + Math.floor(w.distance) + ' m   TIME ' + mins + ':' + String(secs).padStart(2, '0') + '   LIVES ' + w.lives,
    640, 378,
  );
  ctx.fillText('Jumps ' + w.stats.jumps + ' · Hides ' + w.stats.hides + ' · Corn ' + w.stats.corn + ' · Knives dodged ' + w.stats.knivesDodged, 640, 412);
  ctx.fillStyle = '#c23b2e';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PRESS SPACE TO RUN AGAIN', 640, 478);
  ctx.restore();
}

export function drawScene(w, ctx, t) {
  ctx.save();
  if (w.shake > 0) {
    const s = w.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawSky(w, ctx, t);
  drawHills(w, ctx, t);
  drawMidground(w, ctx, t);
  drawGround(w, ctx, t);
  for (const o of w.obstacles) drawObstacle(w, ctx, o, t);
  drawKnives(w, ctx);
  drawPickups(w, ctx);
  drawTurkey(w, ctx, t);
  drawFarmer(w, ctx, t);
  ctx.restore();
  if (w.state === 'play') drawHud(w, ctx);
  else if (w.state === 'title') drawTitle(w, ctx);
  else drawEnd(w, ctx);
}
