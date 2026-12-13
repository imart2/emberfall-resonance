// The spire map: 12 floors of branching rooms, always visible in the left rail.
// Node kinds: fight, elite, shop, rest, event, treasure, boss.
export const NODE_META = {
  fight:    { icon: '⚔', label: 'Fight' },
  elite:    { icon: '💀', label: 'Elite' },
  shop:     { icon: '🪙', label: 'Shop' },
  rest:     { icon: '🔥', label: 'Rest' },
  event:    { icon: '?', label: 'Event' },
  treasure: { icon: '🎁', label: 'Treasure' },
  boss:     { icon: '👹', label: 'BOSS' },
  start:    { icon: '⌂', label: 'Base' },
};

export function makeRng(seedText) {
  let h = 2166136261;
  for (const ch of String(seedText)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  let s = h >>> 0 || 1;
  const next = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  return {
    next,
    int: (n) => Math.floor(next() * n),
    chance: (p) => next() < p,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
  };
}

function kindFor(floor, rng) {
  if (floor === 1) return 'fight';
  if (floor === 6) return 'treasure';
  if (floor === 11) return 'rest';
  const roll = rng.next();
  if (floor >= 4 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'event';
  if (roll < 0.42) return 'shop';
  if (roll < 0.54) return 'rest';
  return 'fight';
}

// Floors 1..11 hold 2-3 nodes each; floor 12 is the boss. Edges link each node
// to 1-2 nodes on the next floor, so every route is a real choice.
export function generateMap(rng) {
  const floors = [];
  for (let floor = 1; floor <= 11; floor++) {
    const width = floor === 1 ? 2 : 2 + (rng.chance(0.55) ? 1 : 0);
    const nodes = [];
    for (let col = 0; col < width; col++) {
      nodes.push({ id: `f${floor}c${col}`, floor, col, kind: kindFor(floor, rng), next: [] });
    }
    floors.push(nodes);
  }
  floors.push([{ id: 'boss', floor: 12, col: 0, kind: 'boss', next: [] }]);
  for (let f = 0; f < floors.length - 1; f++) {
    const here = floors[f], above = floors[f + 1];
    for (const node of here) {
      const targets = new Set();
      targets.add(Math.min(above.length - 1, Math.max(0, node.col + rng.int(3) - 1)));
      if (rng.chance(0.45)) targets.add(rng.int(above.length));
      node.next = [...targets].map((c) => above[c].id);
    }
    // Guarantee every node above is reachable from somewhere.
    for (const target of above) {
      if (!here.some((n) => n.next.includes(target.id))) {
        rng.pick(here).next.push(target.id);
      }
    }
  }
  return floors;
}

export function findNode(floors, id) {
  for (const row of floors) for (const n of row) if (n.id === id) return n;
  return null;
}
