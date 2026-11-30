export const FIELD = { w: 1280, h: 720, groundY: 620 };
export const STEP = 1 / 60;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const GRAVITY = 2600;
export const COLORS = {
  skyTop: '#2b1a2e',
  skyMid: '#59332a',
  skyLow: '#8a4a2b',
  sun: '#ff9a3c',
  ground: '#221610',
  groundLine: '#3a241a',
  bolt: { body: '#f5b301', dark: '#a86f00', light: '#ffe14d', visor: '#1c2b39' },
  volt: { body: '#2f7bff', dark: '#174a9e', light: '#7fd4ff', visor: '#101c2e' },
  hud: {
    barBg: '#241a16',
    boltBar: '#f5b301',
    voltBar: '#2f7bff',
    timer: '#fff3d6',
    text: '#fff3d6',
  },
  spark: '#ffd94d',
  ko: '#ff3b30',
};
export const KEYS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', light: 'KeyF', heavy: 'KeyG' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', light: 'KeyK', heavy: 'KeyL' },
};
