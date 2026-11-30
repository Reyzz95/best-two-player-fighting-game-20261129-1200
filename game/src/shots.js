import { startMatch, stepWorld } from './world.js';
import { STEP } from './config.js';

const NO_INPUT = { left: false, right: false, jump: false, block: false, light: false, heavy: false };

function step(world, inputs, n) {
  for (let i = 0; i < n; i++) stepWorld(world, inputs, STEP);
}

function toFight(world) {
  let guard = 0;
  while (world.phase !== 'fight' && guard < 120) {
    step(world, { p1: NO_INPUT, p2: NO_INPUT }, 1);
    guard++;
  }
}

function sparkAt(world, big) {
  const a = world.fighters[0];
  const b = world.fighters[1];
  world.sparks.push({
    x: a.facing === 1 ? a.x + a.w : a.x,
    y: b.y + b.h * 0.5,
    t: 0,
    life: 0.25,
    big: !!big
  });
}

export function applyShot(world, name, seed) {
  if (name === 'title') {
    world.time = 2.0;
    return;
  }
  if (name === 'clash') {
    startMatch(world, '2p');
    toFight(world);
    step(world, { p1: { ...NO_INPUT, right: true }, p2: { ...NO_INPUT, left: true } }, 55);
    step(world, { p1: { ...NO_INPUT, light: true }, p2: NO_INPUT }, 1);
    step(world, { p1: NO_INPUT, p2: NO_INPUT }, 12);
    if (world.sparks.length === 0) sparkAt(world, false);
    return;
  }
  if (name === 'special') {
    startMatch(world, '2p');
    toFight(world);
    step(world, { p1: { ...NO_INPUT, right: true }, p2: { ...NO_INPUT, left: true } }, 45);
    step(world, { p1: { ...NO_INPUT, light: true, heavy: true }, p2: NO_INPUT }, 1);
    step(world, { p1: NO_INPUT, p2: NO_INPUT }, 16);
    if (world.sparks.length === 0) sparkAt(world, true);
    return;
  }
  if (name === 'ko') {
    startMatch(world, '2p');
    world.fighters[1].hp = 12;
    toFight(world);
    step(world, { p1: { ...NO_INPUT, right: true }, p2: { ...NO_INPUT, left: true } }, 45);
    step(world, { p1: { ...NO_INPUT, light: true, heavy: true }, p2: NO_INPUT }, 1);
    step(world, { p1: NO_INPUT, p2: NO_INPUT }, 40);
    if (world.phase !== 'ko' && world.phase !== 'winner') {
      const b = world.fighters[1];
      b.hp = 0;
      b.state = 'ko';
      world.roundWinner = 'bolt';
      world.roundType = 'ko';
      world.phase = 'ko';
      world.phaseT = 0.5;
    }
    return;
  }
}
