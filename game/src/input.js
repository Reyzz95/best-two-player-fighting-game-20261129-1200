import { KEYS } from './config.js';

function noInput() {
  return {
    left: false,
    right: false,
    jump: false,
    block: false,
    light: false,
    heavy: false,
  };
}

export function createInput() {
  const input = {
    keys: new Set(),
    pressed: new Set(),
  };

  window.addEventListener('keydown', (e) => {
    input.keys.add(e.code);
    input.pressed.add(e.code);

    if (e.code.startsWith('Arrow') || e.code === 'Space') {
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.code);
  });

  return input;
}

export function clearPressed(input) {
  input.pressed.clear();
}

export function readPlayer(input, player) {
  const keys = KEYS[player];

  return {
    left: input.keys.has(keys.left),
    right: input.keys.has(keys.right),
    jump: input.keys.has(keys.jump),
    block: input.keys.has(keys.block),
    light: input.keys.has(keys.light),
    heavy: input.keys.has(keys.heavy),
  };
}

export function cpuInput(world, me, foe, dt) {
  me.cpuT -= dt;

  const facingRight = me.facing === 'right' || me.facing > 0;
  const gap = facingRight
    ? foe.x - (me.x + me.w)
    : me.x - (foe.x + foe.w);
  const dist = (foe.x + foe.w / 2) - (me.x + me.w / 2);
  const adist = Math.abs(dist);

  if (foe.state === 'attack' && adist < 220 && world.rng.next() < 0.3) {
    return { ...noInput(), block: true };
  }

  if (me.cpuT > 0) {
    return noInput();
  }

  if (adist > 130) {
    return {
      ...noInput(),
      left: dist < 0,
      right: dist >= 0,
    };
  }

  if (world.rng.next() < 0.04) {
    return { ...noInput(), jump: true };
  }

  const r = world.rng.next();
  const result = noInput();

  if (r < 0.45) {
    result.light = true;
  } else if (r < 0.75) {
    result.heavy = true;
  } else {
    result.light = true;
    result.heavy = true;
  }

  me.cpuT = 0.45 + world.rng.next() * 0.6;
  return result;
}
