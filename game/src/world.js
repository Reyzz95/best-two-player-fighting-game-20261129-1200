import { createFighter } from './fighters.js';
import { createRng } from './random.js';
import { FIELD, ROUND_TIME, ROUNDS_TO_WIN } from './config.js';
import { updateFighter } from './combat.js';

export function createWorld(seed, mode) {
  return {
    seed,
    rng: createRng(seed),
    mode: mode || '2p',
    phase: 'title',
    phaseT: 0,
    time: 0,
    timer: ROUND_TIME,
    round: 1,
    fighters: [createFighter('bolt', 380, 1), createFighter('volt', 900, -1)],
    sparks: [],
    shake: 0,
    hitstop: 0,
    winner: null,
    roundWinner: null,
    roundType: null,
    titleSel: 0,
    message: null,
  };
}

export function resetRound(world) {
  const boltWins = world.fighters[0]?.wins ?? 0;
  const voltWins = world.fighters[1]?.wins ?? 0;

  world.fighters = [createFighter('bolt', 380, 1), createFighter('volt', 900, -1)];
  world.fighters[0].wins = boltWins;
  world.fighters[1].wins = voltWins;
  world.timer = ROUND_TIME;
  world.sparks = [];
  world.shake = 0;
  world.hitstop = 0;
  world.roundWinner = null;
  world.roundType = null;
  world.phase = 'intro';
  world.phaseT = 0;
}

export function startMatch(world, mode) {
  world.mode = mode;
  world.fighters[0].wins = 0;
  world.fighters[1].wins = 0;
  world.round = 1;
  world.winner = null;
  resetRound(world);
}
const NO_INPUT = { left: false, right: false, jump: false, block: false, light: false, heavy: false };

export function stepWorld(world, inputs, dt) {
  world.time += dt;
  world.shake = Math.max(0, world.shake - dt * 30);
  for (const s of world.sparks) s.t += dt;
  world.sparks = world.sparks.filter((s) => s.t < s.life);

  if (world.phase === 'intro') {
    world.phaseT += dt;
    if (world.phaseT >= 1.2) {
      world.phase = 'fight';
      world.phaseT = 0;
    }
    return;
  }

  if (world.phase === 'ko') {
    world.phaseT += dt;
    const a = world.fighters[0];
    const b = world.fighters[1];
    updateFighter(a, b, NO_INPUT, dt, world);
    updateFighter(b, a, NO_INPUT, dt, world);
    if (world.phaseT >= 2.2) {
      const winner = world.fighters.find((f) => f.id === world.roundWinner);
      if (winner) winner.wins += 1;
      if (winner && winner.wins >= ROUNDS_TO_WIN) {
        world.winner = winner.id;
        world.phase = 'winner';
        world.phaseT = 0;
      } else {
        world.round += 1;
        resetRound(world);
      }
    }
    return;
  }

  if (world.phase === 'winner' || world.phase === 'title') return;
  if (world.hitstop > 0) {
    world.hitstop -= 1;
    return;
  }

  world.timer -= dt;
  const a = world.fighters[0];
  const b = world.fighters[1];
  updateFighter(a, b, inputs.p1, dt, world);
  updateFighter(b, a, inputs.p2, dt, world);
  separateFighters(a, b);

  const end = checkRoundEnd(world);
  if (end) {
    world.roundWinner = end.winner;
    world.roundType = end.type;
    if (end.winner === null) {
      resetRound(world);
      return;
    }
    world.phase = 'ko';
    world.phaseT = 0;
    const loser = world.fighters.find((f) => f.id !== end.winner);
    if (loser) loser.state = 'ko';
  }
}

export function checkRoundEnd(world) {
  const a = world.fighters[0];
  const b = world.fighters[1];
  if (a.hp <= 0 || b.hp <= 0) return { type: 'ko', winner: a.hp > 0 ? a.id : b.id };
  if (world.timer <= 0) {
    if (a.hp === b.hp) return { type: 'time', winner: null };
    return { type: 'time', winner: a.hp > b.hp ? a.id : b.id };
  }
  return null;
}

export function separateFighters(a, b) {
  if (!a.onGround || !b.onGround) return;
  const overlap = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  if (overlap <= 0) return;
  const push = overlap / 2 + 1;
  if (a.x < b.x) {
    a.x -= push;
    b.x += push;
  } else {
    a.x += push;
    b.x -= push;
  }
  a.x = Math.max(30, Math.min(FIELD.w - 30 - a.w, a.x));
  b.x = Math.max(30, Math.min(FIELD.w - 30 - b.w, b.x));
}
