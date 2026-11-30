import { FIELD } from './config.js';
import { getMove } from './moves.js';

export function startMove(f, kind) {
  f.move = getMove(f.id, kind);
  f.state = 'attack';
  f.stateT = 0;
  f.moveT = 0;
  f.moveHitDone = false;
}

export function tryHit(att, def, world) {
  const gap = att.facing === 1 ? def.x - (att.x + att.w) : att.x - (def.x + def.w);
  if (gap <= att.move.reach) resolveHit(att, def, att.move, world);
  att.moveHitDone = true;
}

export function resolveHit(att, def, move, world) {
  const blocked = def.blocking && def.facing === -att.facing;
  if (blocked) {
    def.hp -= move.chip;
    def.state = 'blockstun';
    def.stun = 8;
    def.vx = move.knockback * 0.4 * att.facing;
    world.shake = Math.max(world.shake, 2);
    world.sparks.push({
      x: att.facing === 1 ? att.x + att.w : att.x,
      y: def.y + def.h * 0.5,
      t: 0,
      life: 0.2,
      big: false,
    });
  } else {
    def.hp -= move.damage;
    def.state = def.hp <= 0 ? 'ko' : 'hitstun';
    def.stun = 10 + move.damage;
    def.vx = move.knockback * att.facing;
    def.flash = 1;
    world.shake = Math.max(world.shake, move.damage >= 13 ? 8 : 4);
    world.hitstop = move.hitstop;
    world.sparks.push({
      x: att.facing === 1 ? att.x + att.w : att.x,
      y: def.y + def.h * 0.5,
      t: 0,
      life: 0.25,
      big: move.damage >= 13,
    });
  }
  def.hp = Math.max(0, def.hp);
}
export function updateFighter(f, foe, want, dt, world) {
  if (f.state === 'ko') {
    f.vx *= 0.8;
    f.x += f.vx * dt;
    f.x = Math.max(30, Math.min(FIELD.w - 30 - f.w, f.x));
    return;
  }

  if (f.onGround && f.state !== 'attack') f.facing = foe.x + foe.w / 2 >= f.x + f.w / 2 ? 1 : -1;

  const prevJump = f.prevJump === true;
  const prevLight = f.prevLight === true;
  const prevHeavy = f.prevHeavy === true;
  f.prevJump = want.jump;
  f.prevLight = want.light;
  f.prevHeavy = want.heavy;

  f.blocking = want.block && f.onGround && (f.state === 'idle' || f.state === 'walk');

  if (f.state === 'attack') {
    f.moveT += 1;
    f.stateT += 1;
    const m = f.move;
    if (f.moveT === m.startup) f.vx = m.lunge * f.facing;
    if (!f.moveHitDone && f.moveT >= m.startup && f.moveT < m.startup + m.active) tryHit(f, foe, world);
    f.vx *= 0.88;
    if (f.moveT >= m.startup + m.active + m.recovery) {
      f.state = 'idle';
      f.stateT = 0;
      f.move = null;
      f.vx = 0;
    }
  } else if (f.state === 'hitstun' || f.state === 'blockstun') {
    f.stateT += 1;
    if (f.stateT >= (f.stun || 10)) {
      f.state = 'idle';
      f.stateT = 0;
    }
  } else {
    const dir = (want.right ? 1 : 0) - (want.left ? 1 : 0);
    if (f.onGround) {
      f.vx = dir * f.def.speed;
      f.state = dir !== 0 ? 'walk' : 'idle';
    } else {
      f.vx = dir * f.def.speed * 0.7;
    }

    if (want.jump && !prevJump && f.onGround) {
      f.vy = -f.def.jumpV;
      f.onGround = false;
      f.state = 'jump';
    }

    if (want.light && !prevLight && want.heavy) startMove(f, 'special');
    else if (want.light && !prevLight && (f.state === 'idle' || f.state === 'walk')) startMove(f, 'jab');
    else if (want.heavy && !prevHeavy && (f.state === 'idle' || f.state === 'walk')) startMove(f, 'kick');
  }

  f.vy += 2600 * dt;
  f.y += f.vy * dt;
  if (f.y >= FIELD.groundY - f.h) {
    f.y = FIELD.groundY - f.h;
    f.vy = 0;
    if (!f.onGround) {
      f.onGround = true;
      if (f.state === 'jump') {
        f.state = 'idle';
        f.stateT = 0;
      }
    }
  }

  f.x += f.vx * dt;
  f.x = Math.max(30, Math.min(FIELD.w - 30 - f.w, f.x));
  f.flash = Math.max(0, f.flash - dt * 4);
}
