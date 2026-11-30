import { FIELD, COLORS, ROUNDS_TO_WIN } from './config.js';
import { drawStage } from './stages.js';

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function drawFighter(ctx, f) {
  const pal = COLORS[f.id];
  const bob = f.state === 'walk' ? Math.sin(f.stateT * 0.35) * 3 : 0;
  const dir = f.facing;
  const cx = f.x + f.w / 2;
  const groundY = f.y + f.h;

  if (f.state === 'ko') {
    const bodyH = Math.max(12, f.h * 0.34);
    const bodyW = f.w;
    const bx = cx - bodyW / 2;
    const by = groundY - bodyH;

    ctx.fillStyle = pal.body;
    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = 3;
    roundRect(ctx, bx, by, bodyW, bodyH, bodyH / 2);
    ctx.fill();
    ctx.stroke();

    const eyeY = by + bodyH / 2;
    ctx.strokeStyle = pal.visor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const ex of [cx - 13, cx + 13]) {
      ctx.beginPath();
      ctx.moveTo(ex - 5, eyeY - 5);
      ctx.lineTo(ex + 5, eyeY + 5);
      ctx.moveTo(ex + 5, eyeY - 5);
      ctx.lineTo(ex - 5, eyeY + 5);
      ctx.stroke();
    }
    return;
  }

  const crouch = f.blocking ? 6 : 0;
  const torsoW = f.id === 'bolt' ? f.w * 0.9 : f.w * 0.7;
  const headW = f.id === 'bolt' ? 44 : 30;
  const headH = f.id === 'bolt' ? 34 : 30;
  const legH = f.h * 0.28;
  const torsoH = f.h * 0.45;
  const legTop = groundY - crouch - legH;
  const torsoY = legTop - torsoH - bob;
  const headY = torsoY - headH;

  ctx.save();

  if (f.state === 'hitstun' || f.state === 'blockstun') {
    ctx.translate(cx, groundY);
    ctx.rotate(-0.12 * dir);
    ctx.translate(-cx, -groundY);
  }

  const legW = 10;
  const legOff = torsoW * 0.24;
  ctx.fillStyle = pal.dark;
  roundRect(ctx, cx - legOff - legW / 2, legTop + bob, legW, legH - bob, 3);
  ctx.fill();
  roundRect(ctx, cx + legOff - legW / 2, legTop - bob, legW, legH + bob, 3);
  ctx.fill();

  const armW = 10;
  ctx.fillStyle = pal.dark;
  roundRect(
    ctx,
    cx - dir * (torsoW / 2 + armW / 2) - armW / 2,
    torsoY + torsoH * 0.18,
    armW,
    torsoH * 0.5,
    3
  );
  ctx.fill();

  ctx.fillStyle = pal.body;
  ctx.strokeStyle = pal.dark;
  ctx.lineWidth = 3;
  roundRect(ctx, cx - torsoW / 2, torsoY, torsoW, torsoH, 8);
  ctx.fill();
  ctx.stroke();

  if (f.flash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, f.flash * 0.6);
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, cx - torsoW / 2, torsoY, torsoW, torsoH, 8);
    ctx.fill();
    ctx.restore();
  }

  if (f.id === 'bolt') {
    ctx.fillStyle = pal.light;
    roundRect(ctx, cx - torsoW / 2 - 6, torsoY + 2, 14, torsoH * 0.3, 4);
    ctx.fill();
    roundRect(ctx, cx + torsoW / 2 - 8, torsoY + 2, 14, torsoH * 0.3, 4);
    ctx.fill();
  }

  ctx.fillStyle = pal.body;
  ctx.strokeStyle = pal.dark;
  ctx.lineWidth = 3;
  roundRect(ctx, cx - headW / 2, headY, headW, headH, 6);
  ctx.fill();
  ctx.stroke();

  const visorW = headW * 0.72;
  const visorH = headH * 0.3;
  const visorX = cx - visorW / 2 + dir * headW * 0.06;
  const visorY = headY + headH * 0.3;
  ctx.fillStyle = pal.visor;
  roundRect(ctx, visorX, visorY, visorW, visorH, 3);
  ctx.fill();
  ctx.fillStyle = pal.light;
  ctx.fillRect(visorX + visorW * (dir > 0 ? 0.12 : 0.72), visorY + 2, visorW * 0.16, 3);

  if (f.id === 'bolt') {
    ctx.fillStyle = pal.dark;
    ctx.fillRect(cx - 2, headY - 14, 4, 14);
    ctx.beginPath();
    ctx.arc(cx, headY - 16, 5, 0, Math.PI * 2);
    ctx.fillStyle = pal.light;
    ctx.fill();
  } else {
    ctx.fillStyle = pal.light;
    ctx.beginPath();
    ctx.moveTo(cx - 5, headY + 1);
    ctx.lineTo(cx + 2, headY - 17);
    ctx.lineTo(cx + 11, headY + 1);
    ctx.closePath();
    ctx.fill();
  }

  let ext = 0;
  if (f.state === 'attack' && f.move) {
    const total = Math.max(1, f.move.startup + f.move.active + f.move.recovery);
    ext = Math.sin(Math.min(1, f.moveT / total) * Math.PI) * 46;
  }
  const reach = 12 + ext;
  const shoulderX = cx + dir * torsoW * 0.28;
  const shoulderY = torsoY + torsoH * 0.22;
  const armX = dir > 0 ? shoulderX : shoulderX - reach;
  ctx.fillStyle = pal.body;
  ctx.strokeStyle = pal.dark;
  ctx.lineWidth = 3;
  roundRect(ctx, armX, shoulderY, reach, armW, 4);
  ctx.fill();
  ctx.stroke();

  const fistX = shoulderX + dir * (reach + 2);
  ctx.fillStyle = pal.light;
  roundRect(ctx, fistX - 8, shoulderY - 2, 16, 16, 5);
  ctx.fill();
  ctx.stroke();

  if (f.blocking) {
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = pal.light;
    ctx.strokeStyle = pal.dark;
    const shieldX = dir > 0 ? cx + torsoW / 2 + 2 : cx - torsoW / 2 - 18;
    roundRect(ctx, shieldX, torsoY - 4, 16, torsoH + headH * 0.4, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawSparks(ctx, sparks) {
  for (const s of sparks) {
    const age = s.t / s.life;
    if (age >= 1) continue;
    const alpha = 1 - age;
    const len = (s.big ? 26 : 16) * (1 - age * 0.5);
    const r = s.big ? 9 : 5;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = COLORS.spark;
    ctx.fillStyle = COLORS.spark;
    ctx.lineWidth = s.big ? 3 : 2;

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(s.x + Math.cos(a) * r * 0.5, s.y + Math.sin(a) * r * 0.5);
      ctx.lineTo(s.x + Math.cos(a) * (r * 0.5 + len), s.y + Math.sin(a) * (r * 0.5 + len));
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
export function drawHUD(ctx, world) { const a = world.fighters[0]; const b = world.fighters[1]; ctx.textBaseline = 'alphabetic'; ctx.font = 'bold 20px sans-serif'; ctx.fillStyle = COLORS.hud.text; ctx.textAlign = 'left'; ctx.fillText('BOLT', 40, 20); ctx.textAlign = 'right'; ctx.fillText('VOLT', 1240, 20); ctx.fillStyle = COLORS.hud.barBg; ctx.fillRect(40, 26, 480, 26); ctx.fillRect(760, 26, 480, 26); ctx.fillStyle = COLORS.hud.boltBar; ctx.fillRect(40, 26, 480 * Math.max(0, a.hp / a.maxHp), 26); ctx.fillStyle = COLORS.hud.voltBar; const vf = Math.max(0, b.hp / b.maxHp); ctx.fillRect(760 + 480 * (1 - vf), 26, 480 * vf, 26); ctx.strokeStyle = '#00000088'; ctx.lineWidth = 2; ctx.strokeRect(40, 26, 480, 26); ctx.strokeRect(760, 26, 480, 26); ctx.fillStyle = COLORS.hud.barBg; ctx.fillRect(590, 18, 100, 44); ctx.strokeRect(590, 18, 100, 44); ctx.fillStyle = COLORS.hud.timer; ctx.font = 'bold 32px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(Math.max(0, Math.ceil(world.timer))), 640, 52); for (let i = 0; i < ROUNDS_TO_WIN; i++) { ctx.beginPath(); ctx.arc(54 + i * 24, 66, 7, 0, Math.PI * 2); ctx.fillStyle = a.wins > i ? COLORS.hud.boltBar : '#3a2a22'; ctx.fill(); ctx.beginPath(); ctx.arc(1226 - i * 24, 66, 7, 0, Math.PI * 2); ctx.fillStyle = b.wins > i ? COLORS.hud.voltBar : '#3a2a22'; ctx.fill(); } ctx.font = '16px sans-serif'; ctx.fillStyle = COLORS.hud.text; ctx.fillText('ROUND ' + world.round, 640, 82); if (a.state === 'attack' && a.move) { ctx.textAlign = 'left'; ctx.fillText(a.move.name, 40, 96); } if (b.state === 'attack' && b.move) { ctx.textAlign = 'right'; ctx.fillText(b.move.name, 1240, 96); } }
export function drawBanner(ctx, text, sub, color) { ctx.textAlign = 'center'; ctx.font = 'bold 84px sans-serif'; ctx.lineWidth = 10; ctx.strokeStyle = '#1a0f0a'; ctx.strokeText(text, 640, 330); ctx.fillStyle = color || '#fff3d6'; ctx.fillText(text, 640, 330); if (sub) { ctx.font = 'bold 28px sans-serif'; ctx.fillStyle = '#fff3d6'; ctx.fillText(sub, 640, 382); } }
export function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(10, 6, 8, 0.55)';
  ctx.fillRect(0, 0, FIELD.w, FIELD.h);

  ctx.textAlign = 'center';
  ctx.font = 'bold 72px sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#1a0f0a';
  ctx.strokeText('SCRAPYARD CLASH', 640, 150);
  ctx.fillStyle = '#ffe14d';
  ctx.fillText('SCRAPYARD CLASH', 640, 150);

  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('TWO-PLAYER FIGHTING GAME', 640, 192);

  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.hud.boltBar;
  ctx.fillText('BOLT — heavy grappler', 300, 250);
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hud.voltBar;
  ctx.fillText('VOLT — fast striker', 980, 250);

  ctx.textAlign = 'center';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillStyle = world.titleSel === 0 ? '#ffe14d' : '#fff3d6';
  ctx.fillText((world.titleSel === 0 ? '> ' : '  ') + '1) TWO PLAYERS — one keyboard', 640, 320);
  ctx.fillStyle = world.titleSel === 1 ? '#ffe14d' : '#fff3d6';
  ctx.fillText((world.titleSel === 1 ? '> ' : '  ') + '2) VS CPU — fight the machine', 640, 356);

  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'left';
  ctx.fillText('P1 — BOLT', 330, 420);
  ctx.fillText('A / D move · W jump', 330, 448);
  ctx.fillText('S block · F jab · G kick', 330, 476);
  ctx.fillText('F + G special', 330, 504);
  ctx.textAlign = 'right';
  ctx.fillText('P2 — VOLT', 950, 420);
  ctx.fillText('Arrows move · Up jump', 950, 448);
  ctx.fillText('Down block · K jab · L kick', 950, 476);
  ctx.fillText('K + L special', 950, 504);

  if (Math.floor(world.time * 2) % 2 === 0) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#ffe14d';
    ctx.fillText('Press ENTER to start', 640, 580);
  }
}

export function draw(ctx, world) {
  const shakeX = world.shake > 0 ? Math.sin(world.time * 91) * world.shake : 0;
  const shakeY = world.shake > 0 ? Math.cos(world.time * 77) * world.shake * 0.6 : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);

  drawStage(ctx, world, shakeX);
  for (const f of world.fighters) drawFighter(ctx, f);
  drawSparks(ctx, world.sparks);

  ctx.restore();

  if (world.phase === 'title') {
    drawTitle(ctx, world);
    return;
  }

  drawHUD(ctx, world);
  if (world.phase === 'intro') {
    if (world.phaseT < 0.6) drawBanner(ctx, 'ROUND ' + world.round, '', '#fff3d6');
    else drawBanner(ctx, 'FIGHT!', '', '#ffe14d');
  } else if (world.phase === 'ko') {
    const w = world.fighters.find((f) => f.id === world.roundWinner);
    drawBanner(ctx, 'K.O.!', w ? w.name + ' takes the round' : '', COLORS.ko);
  } else if (world.phase === 'winner') {
    const w = world.fighters.find((f) => f.id === world.winner);
    drawBanner(ctx, (w ? w.name : 'DRAW') + ' WINS!', 'Press R for a rematch', '#ffe14d');
  }
}
