// Enemies with readable intents: every foe telegraphs its next move above its head.
export const ENEMIES = {
  cinderImp:  { name: 'Cinder Imp', icon: '👺', hp: 28, moves: [['attack', 7], ['attack', 9], ['buff', 2]] },
  frostWisp:  { name: 'Frost Wisp', icon: '👻', hp: 24, moves: [['attack', 6], ['weak', 1], ['attack', 10]] },
  stoneGolem: { name: 'Stone Golem', icon: '🗿', hp: 46, moves: [['attack', 11], ['block', 12], ['attack', 14]] },
  ashHound:   { name: 'Ash Hound', icon: '🐺', hp: 32, moves: [['attack', 5], ['attack', 5], ['attack', 13]] },
  emberWitch: { name: 'Ember Witch', icon: '🧛', hp: 36, moves: [['attack', 9], ['buff', 3], ['attack', 12]] },
  rimeKnight: { name: 'Rime Knight', icon: '♞', hp: 52, moves: [['attack', 12], ['block', 14], ['attack', 16]] },
  magmaBrute: { name: 'Magma Brute', icon: '🌋', hp: 64, moves: [['attack', 15], ['attack', 10], ['buff', 3]] },
  voidSister: { name: 'Void Sister', icon: '🦇', hp: 44, moves: [['weak', 1], ['attack', 11], ['attack', 14]] },
  spireWarden:{ name: 'THE SPIRE WARDEN', icon: '👹', hp: 150, boss: true,
                moves: [['attack', 16], ['block', 20], ['attack', 20], ['buff', 3], ['attack', 24]] },
};

export function intentLabel(move) {
  const [kind, n] = move;
  if (kind === 'attack') return { icon: '⚔', text: `${n}`, title: `Will attack for ${n}` };
  if (kind === 'block') return { icon: '🛡', text: `${n}`, title: `Will gain ${n} Block` };
  if (kind === 'buff') return { icon: '▲', text: `+${n}`, title: `Will gain +${n} Strength` };
  if (kind === 'weak') return { icon: '▼', text: 'Weak', title: 'Will Weak you' };
  return { icon: '?', text: '', title: 'Unknown' };
}

// Encounter tables by depth: early floors teach, elites and the boss punish greed.
export function encounterFor(floor, kind, rng) {
  if (kind === 'boss') return ['spireWarden'];
  if (kind === 'elite') return [rng.pick(['rimeKnight', 'magmaBrute', 'voidSister'])];
  if (floor <= 2) return [rng.pick(['cinderImp', 'frostWisp', 'ashHound'])];
  if (floor <= 5) return rng.chance(0.5)
    ? [rng.pick(['cinderImp', 'ashHound']), rng.pick(['frostWisp', 'emberWitch'])]
    : [rng.pick(['stoneGolem', 'emberWitch', 'ashHound'])];
  return rng.chance(0.6)
    ? [rng.pick(['stoneGolem', 'rimeKnight']), rng.pick(['emberWitch', 'voidSister', 'frostWisp'])]
    : [rng.pick(['magmaBrute', 'rimeKnight', 'voidSister'])];
}
