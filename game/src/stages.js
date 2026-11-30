import { FIELD, COLORS } from './config.js';

const FAR = [
  { x: 60, w: 260, h: 150 }, { x: 330, w: 300, h: 190 },
  { x: 700, w: 280, h: 140 }, { x: 1020, w: 240, h: 170 },
];
const NEAR = [
  { x: 0, w: 340, h: 110 }, { x: 480, w: 360, h: 130 }, { x: 920, w: 380, h: 120 },
];

function drawPile(ctx, p, baseY, color, shift) {
  const x = p.x + shift, top = baseY - p.h, j = (i) => Math.sin(p.x + i * 2.7) * 14;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x + p.w * 0.15, top + j(0));
  ctx.lineTo(x + p.w * 0.4, top + j(1));
  ctx.lineTo(x + p.w * 0.65, top + j(2));
  ctx.lineTo(x + p.w, top + p.h * 0.4 + j(3));
  ctx.lineTo(x + p.w, baseY);
  ctx.closePath();
  ctx.fill();
}

export function drawStage(ctx, world, shakeX) {
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(0.5, COLORS.skyMid);
  sky.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.w, FIELD.groundY);

  ctx.fillStyle = COLORS.sun;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(1010, 210, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(1010, 210, 46, 0, Math.PI * 2);
  ctx.fill();

  for (const p of FAR) drawPile(ctx, p, FIELD.groundY, '#241419', -shakeX * 0.2);

  const cs = -shakeX * 0.45;
  ctx.fillStyle = '#1c1210';
  ctx.fillRect(980 + cs, FIELD.groundY - 420, 18, 420);
  ctx.fillRect(980 + cs, FIELD.groundY - 420, 260, 12);
  const jib = 980 + cs + 260;
  ctx.strokeStyle = '#1c1210';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(jib, FIELD.groundY - 408);
  ctx.lineTo(jib, FIELD.groundY - 318);
  ctx.stroke();
  ctx.fillRect(jib - 6, FIELD.groundY - 318, 12, 10);
  if (Math.floor(world.time * 2) % 2 === 0) {
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath();
    ctx.arc(989 + cs, FIELD.groundY - 420, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const p of NEAR) drawPile(ctx, p, FIELD.groundY, '#160e0c', -shakeX * 0.8);

  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, FIELD.groundY, FIELD.w, FIELD.h - FIELD.groundY);
  ctx.fillStyle = COLORS.groundLine;
  ctx.fillRect(0, FIELD.groundY, FIELD.w, 4);

  for (let i = 0; i < 14; i++) {
    const x = (i * 97) % 1280, y = FIELD.groundY + 12 + ((i * 37) % 70);
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(world.time * 3 + i);
    ctx.fillStyle = '#ff7a2f';
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
