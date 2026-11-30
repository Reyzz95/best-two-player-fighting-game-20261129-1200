import { FIELD, STEP } from './config.js';
import { createWorld, startMatch, stepWorld } from './world.js';
import { createInput, readPlayer, cpuInput, clearPressed } from './input.js';
import { draw } from './render.js';
import { SoundFX } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.w;
canvas.height = FIELD.h;

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.w, window.innerHeight / FIELD.h);
  canvas.style.width = (FIELD.w * scale) + 'px';
  canvas.style.height = (FIELD.h * scale) + 'px';
}
window.addEventListener('resize', resize);
resize();

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '1');
const shot = params.get('shot');

const world = createWorld(seed, '2p');
const input = createInput();
const sfx = new SoundFX();
const statusEl = document.getElementById('status');
let lastPhase = world.phase;

function handleMenuKeys() {
  if (world.phase === 'title') {
    if (input.pressed.has('ArrowUp') || input.pressed.has('ArrowDown') || input.pressed.has('KeyW') || input.pressed.has('KeyS')) {
      world.titleSel = 1 - world.titleSel;
      sfx.select();
    }
    if (input.pressed.has('Enter') || input.pressed.has('Space')) {
      startMatch(world, world.titleSel === 0 ? '2p' : 'cpu');
      sfx.select();
    }
  } else if (world.phase === 'winner' && input.pressed.has('KeyR')) {
    startMatch(world, world.mode);
    sfx.select();
  }
}

function tick(dt) {
  const p1 = readPlayer(input, 'p1');
  const p2 = world.mode === 'cpu' ? cpuInput(world, world.fighters[1], world.fighters[0], dt) : readPlayer(input, 'p2');
  const prevSparks = world.sparks.length;
  stepWorld(world, { p1, p2 }, dt);
  if (world.sparks.length > prevSparks) sfx.hit(world.sparks[world.sparks.length - 1].big);
  if (world.phase === 'ko' && lastPhase !== 'ko') sfx.ko();
  if (world.phase === 'fight' && lastPhase === 'intro') sfx.round();
  if (world.phase !== lastPhase && statusEl) statusEl.textContent = 'Scrapyard Clash: ' + world.phase + (world.phase === 'fight' ? ', round ' + world.round : '');
  lastPhase = world.phase;
}

if (shot) {
  applyShot(world, shot, seed);
  draw(ctx, world);
  window.__shotReady = true;
} else {
  let acc = 0;
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    handleMenuKeys();
    acc += dt;
    while (acc >= STEP) {
      tick(STEP);
      acc -= STEP;
    }
    draw(ctx, world);
    clearPressed(input);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
