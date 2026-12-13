// Card catalogue: every card belongs to one Heat school — Ember, Frost or Stone.
// Playing cards of one school fills its Heat; a full meter triggers Resonance.
export const SCHOOLS = {
  ember: { name: 'EMBER', color: '#ff7a2f', glow: '#ffb347', icon: '🔥' },
  frost: { name: 'FROST', color: '#4fc3ff', glow: '#bfe9ff', icon: '❄' },
  stone: { name: 'STONE', color: '#c9a86a', glow: '#ffe1a8', icon: '◆' },
  neutral: { name: 'ASH', color: '#b8b0a4', glow: '#e8e2d4', icon: '✦' },
};

// kind: attack | skill | power. fx keys are resolved in combat.js.
export const CARDS = {
  strike:      { name: 'Ember Strike', cost: 1, school: 'ember', kind: 'attack', icon: '🗡', text: 'Deal 7 damage.', fx: { dmg: 7 } },
  guard:       { name: 'Stone Guard', cost: 1, school: 'stone', kind: 'skill', icon: '🛡', text: 'Gain 7 Block.', fx: { block: 7 } },
  chill:       { name: 'Chill Touch', cost: 1, school: 'frost', kind: 'attack', icon: '❄', text: 'Deal 5. Apply 1 Weak.', fx: { dmg: 5, weak: 1 } },
  cinder:      { name: 'Cinder Jab', cost: 0, school: 'ember', kind: 'attack', icon: '✨', text: 'Deal 4 damage.', fx: { dmg: 4 } },
  avalanche:   { name: 'Avalanche', cost: 2, school: 'stone', kind: 'attack', icon: '⛰', text: 'Deal 14 damage.', fx: { dmg: 14 } },
  glacier:     { name: 'Glacier Wall', cost: 2, school: 'frost', kind: 'skill', icon: '🧊', text: 'Gain 14 Block.', fx: { block: 14 } },
  wildfire:    { name: 'Wildfire', cost: 2, school: 'ember', kind: 'attack', icon: '🔥', text: 'Deal 8 to ALL enemies. +1 Heat.', fx: { dmgAll: 8, heat: 1 } },
  shatter:     { name: 'Shatter', cost: 1, school: 'frost', kind: 'attack', icon: '💎', text: 'Deal 6. Double vs Weak.', fx: { dmg: 6, shatter: true } },
  bedrock:     { name: 'Bedrock', cost: 1, school: 'stone', kind: 'power', icon: '🪨', text: 'Gain 3 Block every turn.', fx: { plating: 3 } },
  kindle:      { name: 'Kindle', cost: 0, school: 'ember', kind: 'skill', icon: '🕯', text: 'Gain 1 Energy. Draw 1.', fx: { energy: 1, draw: 1 }, exhaust: true },
  frostbite:   { name: 'Frostbite', cost: 1, school: 'frost', kind: 'attack', icon: '🌨', text: 'Deal 4 twice.', fx: { dmg: 4, hits: 2 } },
  quake:       { name: 'Quake', cost: 2, school: 'stone', kind: 'attack', icon: '💥', text: 'Deal 9 to ALL. Gain 6 Block.', fx: { dmgAll: 9, block: 6 } },
  inferno:     { name: 'Inferno Heart', cost: 2, school: 'ember', kind: 'power', icon: '❤', text: 'Ember cards deal +3.', fx: { emberBoost: 3 } },
  deepfreeze:  { name: 'Deep Freeze', cost: 2, school: 'frost', kind: 'skill', icon: '🥶', text: 'ALL enemies Weak 2. Draw 2.', fx: { weakAll: 2, draw: 2 } },
  monolith:    { name: 'Monolith', cost: 3, school: 'stone', kind: 'attack', icon: '🗿', text: 'Deal 24. Gain 10 Block.', fx: { dmg: 24, block: 10 } },
  phoenix:     { name: 'Phoenix Ash', cost: 1, school: 'ember', kind: 'skill', icon: '🦅', text: 'Heal 6 HP.', fx: { heal: 6 }, exhaust: true },
  rime:        { name: 'Rime Shield', cost: 1, school: 'frost', kind: 'skill', icon: '🛡', text: 'Gain 6 Block. Draw 1.', fx: { block: 6, draw: 1 } },
  gravel:      { name: 'Gravel Throw', cost: 0, school: 'stone', kind: 'attack', icon: '•', text: 'Deal 3. Gain 3 Block.', fx: { dmg: 3, block: 3 } },
  flare:       { name: 'Flare Up', cost: 1, school: 'ember', kind: 'attack', icon: '☀', text: 'Deal 9. Take 2 damage.', fx: { dmg: 9, self: 2 } },
  icicle:      { name: 'Icicle Rain', cost: 2, school: 'frost', kind: 'attack', icon: '🌧', text: 'Deal 5 to ALL twice.', fx: { dmgAll: 5, hits: 2 } },
  bastion:     { name: 'Bastion', cost: 2, school: 'stone', kind: 'skill', icon: '🏰', text: 'Double your Block.', fx: { doubleBlock: true } },
  emberdance:  { name: 'Ember Dance', cost: 1, school: 'ember', kind: 'skill', icon: '💃', text: 'Draw 2. +1 Ember Heat.', fx: { draw: 2, heat: 1 } },
  stillwater:  { name: 'Still Water', cost: 1, school: 'frost', kind: 'skill', icon: '💧', text: 'Gain 5 Block. +1 Frost Heat.', fx: { block: 5, heat: 1 } },
  rootstone:   { name: 'Rootstone', cost: 1, school: 'stone', kind: 'skill', icon: '🌱', text: 'Gain 8 Block. Heal 2.', fx: { block: 8, heal: 2 } },
  supernova:   { name: 'Supernova', cost: 3, school: 'ember', kind: 'attack', icon: '🌟', text: 'Deal 30 damage.', fx: { dmg: 30 }, exhaust: true },
  absolute:    { name: 'Absolute Zero', cost: 3, school: 'frost', kind: 'attack', icon: '🧊', text: 'Deal 16 to ALL. Weak 2.', fx: { dmgAll: 16, weakAll: 2 }, exhaust: true },
  tectonic:    { name: 'Tectonic Slam', cost: 3, school: 'stone', kind: 'attack', icon: '🌋', text: 'Deal 18. Stun enemy.', fx: { dmg: 18, stun: true }, exhaust: true },
  focus:       { name: 'Ash Focus', cost: 0, school: 'neutral', kind: 'skill', icon: '✦', text: 'Draw 2 cards.', fx: { draw: 2 }, exhaust: true },
  surge:       { name: 'Ash Surge', cost: 0, school: 'neutral', kind: 'skill', icon: '⚡', text: 'Gain 2 Energy.', fx: { energy: 2 }, exhaust: true },
  triad:       { name: 'Triad Sigil', cost: 1, school: 'neutral', kind: 'skill', icon: '△', text: '+1 Heat to every school.', fx: { heatAll: 1 } },
};

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => !['strike', 'guard', 'chill'].includes(id),
);

export function starterDeck() {
  return [
    'strike', 'strike', 'strike', 'strike',
    'guard', 'guard', 'guard',
    'chill', 'chill',
    'cinder', 'gravel', 'focus',
  ];
}

export const RELICS = [
  { id: 'embercore', icon: '🔥', name: 'Ember Core', text: 'Start each fight with 2 Ember Heat.' },
  { id: 'frostheart', icon: '❄', name: 'Frost Heart', text: 'Start each fight with 2 Frost Heat.' },
  { id: 'stoneheart', icon: '◆', name: 'Stone Heart', text: 'Start each fight with 2 Stone Heat.' },
  { id: 'lantern', icon: '🏮', name: 'Spire Lantern', text: 'Draw 6 cards on turn 1.' },
  { id: 'coin', icon: '🪙', name: 'Gilded Coin', text: '+40% gold from fights.' },
  { id: 'anvil', icon: '⚒', name: 'Pocket Anvil', text: 'Start each fight with 8 Block.' },
  { id: 'phial', icon: '🧪', name: 'Warm Phial', text: 'Heal 4 HP after each fight.' },
  { id: 'crown', icon: '👑', name: 'Ashen Crown', text: '+1 max Energy.' },
];

export const POTIONS = [
  { id: 'fire', icon: '🧪', name: 'Fire Flask', text: 'Deal 12 to a random enemy.' },
  { id: 'ice', icon: '🍶', name: 'Rime Tonic', text: 'Gain 12 Block.' },
  { id: 'energy', icon: '⚗', name: 'Spark Draught', text: 'Gain 2 Energy.' },
  { id: 'heal', icon: '🍵', name: 'Ember Tea', text: 'Heal 12 HP.' },
];
