// Combat rules, including the signature system: Heat & Resonance.
// Each school has a 0..5 Heat meter. Playing a card adds 1 Heat to its school.
// At 5 the school RESONATES: Ember burns all enemies, Frost freezes their
// intents, Stone raises a great wall — then the meter empties.
import { CARDS } from './cards.js';
import { ENEMIES } from './enemies.js';

export const HEAT_MAX = 5;

export function newCombat(run, enemyIds, rng) {
  const enemies = enemyIds.map((id, i) => {
    const base = ENEMIES[id];
    const scale = base.boss ? 0 : Math.max(0, run.floor - 1) * 2;
    return {
      uid: `${id}-${i}`, id, name: base.name, icon: base.icon, boss: !!base.boss,
      hp: base.hp + scale, maxHp: base.hp + scale, block: 0, strength: 0,
      weak: 0, stunned: false, moveIdx: rng.int(base.moves.length), moves: base.moves,
    };
  });
  const combat = {
    enemies, turn: 0, energy: 0, maxEnergy: 3 + (run.relics.includes('crown') ? 1 : 0),
    drawPile: rng.shuffle(run.deck), hand: [], discard: [], exhaust: [],
    block: run.relics.includes('anvil') ? 8 : 0,
    // Heat persists between fights for the whole run, so Resonance is a
    // plan you build across rooms, not a lucky single hand.
    heat: run.heat || (run.heat = { ember: 0, frost: 0, stone: 0 }),
    plating: 0, emberBoost: 0, playerWeak: 0, log: [], floaters: [], over: null,
  };
  if (run.relics.includes('embercore')) combat.heat.ember = Math.max(combat.heat.ember, 2);
  if (run.relics.includes('frostheart')) combat.heat.frost = Math.max(combat.heat.frost, 2);
  if (run.relics.includes('stoneheart')) combat.heat.stone = Math.max(combat.heat.stone, 2);
  startTurn(run, combat, rng);
  return combat;
}

export function currentMove(enemy) {
  const [kind, n] = enemy.moves[enemy.moveIdx % enemy.moves.length];
  return [kind, kind === 'attack' ? n + enemy.strength : n];
}

function log(combat, text) { combat.log.unshift(text); combat.log = combat.log.slice(0, 6); }
function float(combat, target, text, cls) { combat.floaters.push({ target, text, cls, id: Math.random() }); }

export function drawCards(combat, n, rng) {
  for (let i = 0; i < n; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discard.length) break;
      combat.drawPile = rng.shuffle(combat.discard);
      combat.discard = [];
    }
    if (combat.hand.length < 10) combat.hand.push(combat.drawPile.pop());
  }
}

export function startTurn(run, combat, rng) {
  combat.turn += 1;
  combat.energy = combat.maxEnergy;
  combat.block = combat.turn === 1 ? combat.block : 0;
  if (combat.plating) combat.block += combat.plating;
  const draw = combat.turn === 1 && run.relics.includes('lantern') ? 6 : 5;
  drawCards(combat, draw, rng);
  log(combat, `— Turn ${combat.turn} —`);
}

function damageEnemy(run, combat, enemy, amount, school) {
  if (enemy.hp <= 0) return;
  let dmg = amount;
  if (school === 'ember') dmg += combat.emberBoost;
  if (combat.playerWeak > 0) dmg = Math.floor(dmg * 0.75);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  enemy.hp -= dmg - blocked;
  float(combat, enemy.uid, blocked && dmg - blocked === 0 ? 'Blocked' : `-${dmg - blocked}`, 'dmg');
  if (enemy.hp <= 0) { enemy.hp = 0; log(combat, `${enemy.name} falls!`); }
}

function damagePlayer(run, combat, amount, source) {
  const blocked = Math.min(combat.block, amount);
  combat.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  float(combat, 'player', dealt ? `-${dealt}` : 'Blocked', dealt ? 'hurt' : 'block');
  log(combat, `${source} hits for ${amount}${blocked ? ` (${blocked} blocked)` : ''}.`);
  if (run.hp <= 0) { run.hp = 0; combat.over = 'lose'; }
}

// The heart of the game: a full Heat meter detonates into Resonance.
export function addHeat(run, combat, school, amount = 1) {
  if (combat.heat[school] === undefined) return;
  combat.heat[school] = Math.min(HEAT_MAX, combat.heat[school] + amount);
  if (combat.heat[school] < HEAT_MAX) return;
  combat.heat[school] = 0;
  combat.lastResonance = school;
  run.resonances = (run.resonances || 0) + 1;
  if (school === 'ember') {
    log(combat, '🔥 EMBER RESONANCE — the spire burns!');
    for (const e of combat.enemies) damageEnemy(run, combat, e, 12, 'ember');
  } else if (school === 'frost') {
    log(combat, '❄ FROST RESONANCE — intents freeze!');
    for (const e of combat.enemies) { e.stunned = true; e.weak += 1; float(combat, e.uid, 'FROZEN', 'frost'); }
  } else {
    log(combat, '◆ STONE RESONANCE — a great wall rises!');
    combat.block += 18;
    run.hp = Math.min(run.maxHp, run.hp + 4);
    float(combat, 'player', '+18 Block', 'block');
  }
  checkWin(combat);
}

function checkWin(combat) {
  if (combat.enemies.every((e) => e.hp <= 0)) combat.over = 'win';
}

export function playCard(run, combat, handIndex, targetUid, rng) {
  const cardId = combat.hand[handIndex];
  const card = CARDS[cardId];
  if (!card || combat.over || card.cost > combat.energy) return false;
  const living = combat.enemies.filter((e) => e.hp > 0);
  let target = living.find((e) => e.uid === targetUid) || living[0];
  combat.energy -= card.cost;
  combat.hand.splice(handIndex, 1);
  (card.exhaust ? combat.exhaust : combat.discard).push(cardId);
  const fx = card.fx;
  const hits = fx.hits || 1;
  for (let h = 0; h < hits; h++) {
    if (fx.dmg && target) {
      let dmg = fx.dmg;
      if (fx.shatter && target.weak > 0) dmg *= 2;
      damageEnemy(run, combat, target, dmg, card.school);
      if (target.hp <= 0) target = combat.enemies.find((e) => e.hp > 0) || target;
    }
    if (fx.dmgAll) for (const e of combat.enemies) damageEnemy(run, combat, e, fx.dmgAll, card.school);
  }
  if (fx.block) { combat.block += fx.block; float(combat, 'player', `+${fx.block} Block`, 'block'); }
  if (fx.doubleBlock) combat.block *= 2;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); float(combat, 'player', `+${fx.heal} HP`, 'heal'); }
  if (fx.self) damagePlayer(run, combat, fx.self, card.name);
  if (fx.energy) combat.energy += fx.energy;
  if (fx.draw) drawCards(combat, fx.draw, rng);
  if (fx.plating) combat.plating += fx.plating;
  if (fx.emberBoost) combat.emberBoost += fx.emberBoost;
  if (fx.weak && target) target.weak += fx.weak;
  if (fx.weakAll) for (const e of combat.enemies) e.weak += fx.weakAll;
  if (fx.stun && target) target.stunned = true;
  log(combat, `You play ${card.name}.`);
  if (card.school !== 'neutral') addHeat(run, combat, card.school, 1);
  if (fx.heat && card.school !== 'neutral') addHeat(run, combat, card.school, fx.heat);
  if (fx.heatAll) for (const s of ['ember', 'frost', 'stone']) addHeat(run, combat, s, fx.heatAll);
  checkWin(combat);
  return true;
}

export function usePotion(run, combat, potionId) {
  if (combat.over) return;
  const living = combat.enemies.filter((e) => e.hp > 0);
  if (potionId === 'fire' && living.length) damageEnemy(run, combat, living[0], 12, 'ember');
  if (potionId === 'ice') combat.block += 12;
  if (potionId === 'energy') combat.energy += 2;
  if (potionId === 'heal') run.hp = Math.min(run.maxHp, run.hp + 12);
  log(combat, 'You drink a potion.');
  checkWin(combat);
}

export function endTurn(run, combat, rng) {
  if (combat.over) return;
  combat.discard.push(...combat.hand);
  combat.hand = [];
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0 || combat.over) continue;
    if (enemy.stunned) {
      enemy.stunned = false;
      log(combat, `${enemy.name} is frozen and loses its turn.`);
      enemy.moveIdx += 1;
      continue;
    }
    const [kind, n] = currentMove(enemy);
    if (kind === 'attack') {
      const dmg = enemy.weak > 0 ? Math.floor(n * 0.75) : n;
      damagePlayer(run, combat, dmg, enemy.name);
    } else if (kind === 'block') {
      enemy.block += n; float(combat, enemy.uid, `+${n} Block`, 'block');
      log(combat, `${enemy.name} raises ${n} Block.`);
    } else if (kind === 'buff') {
      enemy.strength += n; float(combat, enemy.uid, `+${n} Str`, 'buff');
      log(combat, `${enemy.name} grows stronger (+${n}).`);
    } else if (kind === 'weak') {
      combat.playerWeak += 1; float(combat, 'player', 'Weak!', 'frost');
      log(combat, `${enemy.name} weakens you.`);
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    enemy.moveIdx += 1;
  }
  if (combat.playerWeak > 0) combat.playerWeak -= 1;
  if (!combat.over) startTurn(run, combat, rng);
}
