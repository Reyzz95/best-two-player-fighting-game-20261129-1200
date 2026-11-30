export const MOVES = {
  bolt: {
    jab: { name: 'Scrap Jab', kind: 'jab', startup: 5, active: 3, recovery: 9, reach: 96, damage: 5, chip: 1, knockback: 140, hitstop: 2, lunge: 60 },
    kick: { name: 'Crane Kick', kind: 'kick', startup: 9, active: 4, recovery: 15, reach: 132, damage: 9, chip: 2, knockback: 260, hitstop: 3, lunge: 120 },
    special: { name: 'Grapple Lunge', kind: 'special', startup: 14, active: 6, recovery: 26, reach: 190, damage: 16, chip: 3, knockback: 520, hitstop: 5, lunge: 430 },
  },
  volt: {
    jab: { name: 'Volt Jab', kind: 'jab', startup: 4, active: 3, recovery: 6, reach: 70, damage: 4, chip: 1, knockback: 110, hitstop: 2, lunge: 40 },
    kick: { name: 'Arc Kick', kind: 'kick', startup: 7, active: 4, recovery: 11, reach: 104, damage: 7, chip: 2, knockback: 220, hitstop: 3, lunge: 90 },
    special: { name: 'Dash Slash', kind: 'special', startup: 11, active: 5, recovery: 20, reach: 150, damage: 13, chip: 3, knockback: 460, hitstop: 5, lunge: 380 },
  },
};

export function getMove(fighterId, kind) {
  return MOVES[fighterId][kind];
}
