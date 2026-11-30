import { FIELD } from './config.js';

export const FIGHTERS = {
  bolt: {
    id:'bolt',
    name:'BOLT',
    w:112,
    h:158,
    speed:215,
    jumpV:780,
    health:100,
    desc:'Boxy heavy grappler: slow, long reach, huge damage.'
  },
  volt: {
    id:'volt',
    name:'VOLT',
    w:78,
    h:142,
    speed:335,
    jumpV:840,
    health:100,
    desc:'Slim fast striker: quick, short reach, fast recovery.'
  }
};

export function createFighter(id, x, facing) {
  const def = FIGHTERS[id];
  return {
    id,
    name: def.name,
    def,
    x,
    y: FIELD.groundY - def.h,
    vx: 0,
    vy: 0,
    w: def.w,
    h: def.h,
    hp: def.health,
    maxHp: def.health,
    facing,
    state: 'idle',
    stateT: 0,
    move: null,
    moveT: 0,
    moveHitDone: false,
    blocking: false,
    onGround: true,
    wins: 0,
    flash: 0,
    cpuT: 0
  };
}
