// Emberfall Resonance — run state machine: map → rooms → rewards → boss.
// Signature system: Heat & Resonance (see combat.js). Keyboard + mouse.
import { CARDS, REWARD_POOL, RELICS, POTIONS, starterDeck } from './cards.js';
import { encounterFor } from './enemies.js';
import { generateMap, findNode, makeRng } from './map.js';
import { newCombat, playCard, endTurn, usePotion } from './combat.js';
import {
  renderMap, renderHud, renderHeat, renderArena, renderHand,
  cardHtml, showOverlay, hideOverlay, toast, esc,
} from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
let rng = makeRng(params.get('seed') || `run-${Date.now()}`);
let run = null;
let combat = null;
let phase = 'title'; // title | map | combat | reward | shop | rest | event | end
let reachable = [];
let selectedTarget = null;
let pendingNode = null;

function newRun() {
  run = {
    hp: 80, maxHp: 80, heat: { ember: 0, frost: 0, stone: 0 }, gold: 60, deck: starterDeck(),
    relics: [], potions: ['fire'], floors: generateMap(rng),
    floor: 0, currentId: null, visited: [], kills: 0, cardsPlayed: 0, resonances: 0,
  };
  combat = null;
  phase = 'map';
  reachable = run.floors[0].map((n) => n.id);
}

function draw() {
  renderMap(run, phase === 'map' ? reachable : []);
  renderHud(run, isMuted());
  renderHeat(combat || { heat: run.heat || { ember: 0, frost: 0, stone: 0 } }, !!combat);
  renderArena(run, combat);
  renderHand(run, combat, selectedTarget);
  bindDynamic();
}

function bindDynamic() {
  document.querySelectorAll('[data-node]').forEach((el) => {
    el.onclick = () => { if (phase === 'map' && reachable.includes(el.dataset.node)) enterNode(el.dataset.node); };
  });
  document.querySelectorAll('[data-hand]').forEach((el) => {
    el.onclick = () => playFromHand(Number(el.dataset.hand));
  });
  document.querySelectorAll('[data-enemy]').forEach((el) => {
    el.onclick = () => { selectedTarget = el.dataset.enemy; sfx.click(); draw(); };
  });
  document.querySelectorAll('[data-potion]').forEach((el) => {
    el.onclick = () => drinkPotion(Number(el.dataset.potion));
  });
  const end = document.getElementById('end-turn');
  if (end) end.onclick = () => {
    const hpBefore = run.hp;
    endTurn(run, combat, rng);
    if (run.hp < hpBefore) { sfx.hurt(); shakePlayer(); } else sfx.click();
    afterCombatAction();
  };
  const sound = document.getElementById('btn-sound');
  if (sound) sound.onclick = () => { setMuted(!isMuted()); draw(); };
  const restart = document.getElementById('btn-restart');
  if (restart) restart.onclick = () => { hideOverlay(); newRun(); showTitle(); draw(); };
  const deckBtn = document.getElementById('btn-deck');
  if (deckBtn) deckBtn.onclick = showDeck;
}

function shakePlayer() {
  const el = document.getElementById('fighter-player');
  if (el) { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 340); }
}

function showDeck() {
  const counts = {};
  for (const id of run.deck) counts[id] = (counts[id] || 0) + 1;
  const rows = Object.entries(counts).sort().map(([id, n]) =>
    `<div style="display:flex;justify-content:space-between;padding:5px 12px;border-bottom:1px solid rgba(255,255,255,.12)">
       <span>${CARDS[id].icon} <b>${esc(CARDS[id].name)}</b> <small>(${CARDS[id].school}, cost ${CARDS[id].cost})</small></span><b>×${n}</b></div>`).join('');
  showOverlay(`<h2>🂠 Your deck (${run.deck.length} cards)</h2>
    <div style="text-align:left;max-width:560px;margin:12px auto">${rows}</div>
    <button class="big-btn" id="ov-close">Close</button>`);
  document.getElementById('ov-close').onclick = () => { hideOverlay(); draw(); };
}

function showTitle() {
  phase = 'title';
  showOverlay(`
    <h1>EMBERFALL<span class="sub">RESONANCE</span></h1>
    <p>A roguelike deckbuilder up a burning spire. Draft cards, read enemy
    <b>intents</b>, choose your road on the <b>12-floor map</b> — and feed the Heat.</p>
    <div class="rules">
      <div class="rule-chip">🔥 <b>EMBER 5</b><br>Resonance burns ALL enemies for 12</div>
      <div class="rule-chip">❄ <b>FROST 5</b><br>Resonance freezes every intent</div>
      <div class="rule-chip">◆ <b>STONE 5</b><br>Resonance raises an 18-Block wall</div>
    </div>
    <p>Every card heats its school by 1, and Heat carries between fights. Build one school deep, or splash all three and resonate twice a fight. The Spire Warden waits on floor 12.</p>
    <button class="big-btn" id="ov-start">▶ &nbsp;BEGIN THE CLIMB</button>
    <div class="keys">Mouse: click cards, enemies and map rooms · Keys 1–9 play cards · Space ends turn · M sound</div>`);
  document.getElementById('ov-start').onclick = () => {
    hideOverlay(); phase = 'map'; sfx.resonance(); draw();
    toast('Choose a glowing room on the map →');
  };
}

function enterNode(id) {
  const node = findNode(run.floors, id);
  pendingNode = node;
  run.currentId = id;
  run.floor = node.floor;
  run.visited.push(id);
  reachable = [];
  sfx.click();
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    combat = newCombat(run, encounterFor(node.floor, node.kind, rng), rng);
    phase = 'combat';
    selectedTarget = combat.enemies[0]?.uid || null;
    draw();
    toast(node.kind === 'boss' ? '👹 THE SPIRE WARDEN' : node.kind === 'elite' ? '💀 ELITE FIGHT' : `⚔ Floor ${node.floor} — fight!`);
  } else if (node.kind === 'shop') { phase = 'shop'; draw(); showShop(); }
  else if (node.kind === 'rest') { phase = 'rest'; draw(); showRest(); }
  else if (node.kind === 'treasure') { phase = 'event'; draw(); showTreasure(); }
  else { phase = 'event'; draw(); showEvent(); }
}

function finishNode() {
  combat = null;
  hideOverlay();
  if (pendingNode.kind === 'boss') return endRun(true);
  phase = 'map';
  reachable = pendingNode.next;
  draw();
  toast('Choose your next room →');
}

function endRun(won) {
  phase = 'end';
  if (won) sfx.win(); else sfx.lose();
  draw();
  showOverlay(won ? `
    <h1>🏆 THE SPIRE FALLS</h1>
    <p>The Warden crumbles into ash and the three Heats sing together.
    You climbed all 12 floors with <b>${run.hp} HP</b> left,
    a <b>${run.deck.length}-card deck</b>, <b>${run.relics.length} relics</b>
    and <b>${run.resonances} Resonances</b>.</p>
    <button class="big-btn" id="ov-again">↻ &nbsp;CLIMB AGAIN</button>`
  : `
    <h1>💀 ASHES</h1>
    <p>The spire keeps you — this time. You reached <b>floor ${run.floor}</b>,
    slew <b>${run.kills} foes</b> and triggered <b>${run.resonances} Resonances</b>.
    A new road, a new deck, a hotter fire.</p>
    <button class="big-btn" id="ov-again">↻ &nbsp;NEW RUN</button>`);
  document.getElementById('ov-again').onclick = () => { rng = makeRng(`run-${Date.now()}`); newRun(); hideOverlay(); showTitle(); draw(); };
}

function playFromHand(index) {
  if (phase !== 'combat' || !combat) return;
  const resonanceBefore = combat.lastResonance;
  const heatBefore = { ...combat.heat };
  if (!playCard(run, combat, index, selectedTarget, rng)) return;
  run.cardsPlayed += 1;
  sfx.card();
  setTimeout(() => sfx.hit(), 60);
  const resonated = ['ember', 'frost', 'stone'].some(
    (s) => heatBefore[s] === 4 && combat.heat[s] < 4);
  if (resonated) {
    sfx.resonance();
    const school = combat.lastResonance;
    toast(school === 'ember' ? '🔥 EMBER RESONANCE!' : school === 'frost' ? '❄ FROST RESONANCE!' : '◆ STONE RESONANCE!');
  }
  void resonanceBefore;
  if (!combat.enemies.some((e) => e.uid === selectedTarget && e.hp > 0)) {
    selectedTarget = combat.enemies.find((e) => e.hp > 0)?.uid || null;
  }
  afterCombatAction();
}

function drinkPotion(index) {
  const [id] = run.potions.splice(index, 1);
  if (id) { usePotion(run, combat, id); sfx.coin(); afterCombatAction(); }
}

function afterCombatAction() {
  if (!combat) { draw(); return; }
  combat.floaters = combat.floaters.slice(-4);
  draw();
  setTimeout(() => { if (combat) { combat.floaters = []; if (phase === 'combat') draw(); } }, 1250);
  if (combat.over === 'lose') { setTimeout(() => endRun(false), 700); return; }
  if (combat.over === 'win') {
    run.kills += combat.enemies.length;
    setTimeout(showReward, 800);
  }
}

function showReward() {
  phase = 'reward';
  const isElite = pendingNode.kind === 'elite';
  const isBoss = pendingNode.kind === 'boss';
  let gold = 18 + rng.int(16) + run.floor * 2 + (isElite ? 35 : 0);
  if (run.relics.includes('coin')) gold = Math.round(gold * 1.4);
  run.gold += gold;
  if (run.relics.includes('phial')) run.hp = Math.min(run.maxHp, run.hp + 4);
  sfx.coin();
  draw();
  if (isBoss) { finishNode(); return; }
  const choices = rng.shuffle(REWARD_POOL).slice(0, 3);
  const relic = isElite ? rng.pick(RELICS.filter((r) => !run.relics.includes(r.id))) : null;
  const potion = rng.chance(0.45) && run.potions.length < 3 ? rng.pick(POTIONS) : null;
  showOverlay(`
    <h2>⚔ Victory! &nbsp;<span style="color:#ffd75e">+${gold} 🪙</span></h2>
    ${relic ? `<p>${relic.icon} Elite relic: <b>${esc(relic.name)}</b> — ${esc(relic.text)}</p>` : ''}
    ${potion ? `<p>${potion.icon} You also find a <b>${esc(potion.name)}</b>.</p>` : ''}
    <p>Add one card to your deck — feed a Heat school, or cover a weakness:</p>
    <div class="choice-row">${choices.map((id) => cardHtml(id, { attrs: `data-reward="${id}"` })).join('')}</div>
    <button class="icon-btn" id="ov-skip" style="font-size:16px;padding:10px 26px">Skip card</button>`);
  if (relic) run.relics.push(relic.id);
  if (potion) run.potions.push(potion.id);
  document.querySelectorAll('[data-reward]').forEach((el) => {
    el.onclick = () => { run.deck.push(el.dataset.reward); sfx.card(); finishNode(); };
  });
  document.getElementById('ov-skip').onclick = () => finishNode();
}

function showShop() {
  const cards = rng.shuffle(REWARD_POOL).slice(0, 3)
    .map((id) => ({ id, price: 45 + rng.int(40) }));
  const relic = rng.pick(RELICS.filter((r) => !run.relics.includes(r.id)));
  const potion = rng.pick(POTIONS);
  const render = () => {
    draw();
    showOverlay(`
      <h2>🪙 The Ash Merchant</h2>
      <p>You have <b style="color:#ffd75e">${run.gold} gold</b>. Cards, a relic, a potion — or save for later floors.</p>
      <div class="choice-row">
        ${cards.map((c, i) => `<div>${cardHtml(c.id, { attrs: `data-buy-card="${i}"`, disabled: run.gold < c.price || c.sold })}
          <div style="margin-top:8px;font-weight:900;color:#ffd75e">${c.sold ? 'SOLD' : `🪙 ${c.price}`}</div></div>`).join('')}
      </div>
      <div class="choice-row">
        ${relic ? `<button class="shop-item" data-buy-relic ${run.gold < 150 || run.relics.includes(relic.id) ? 'disabled' : ''}>
          ${relic.icon} <b>${esc(relic.name)}</b><br>${esc(relic.text)}<br><span class="price">🪙 150</span></button>` : ''}
        <button class="shop-item" data-buy-potion ${run.gold < 40 || run.potions.length >= 3 ? 'disabled' : ''}>
          ${potion.icon} <b>${esc(potion.name)}</b><br>${esc(potion.text)}<br><span class="price">🪙 40</span></button>
        <button class="shop-item" data-buy-remove ${run.gold < 60 || run.deck.length <= 8 ? 'disabled' : ''}>
          ✂ <b>Thin the deck</b><br>Remove a random starter card.<br><span class="price">🪙 60</span></button>
      </div>
      <button class="big-btn" id="ov-leave">Leave shop →</button>`);
    document.querySelectorAll('[data-buy-card]').forEach((el) => {
      el.onclick = () => {
        const c = cards[Number(el.dataset.buyCard)];
        if (run.gold >= c.price && !c.sold) { run.gold -= c.price; c.sold = true; run.deck.push(c.id); sfx.coin(); render(); }
      };
    });
    const rb = document.querySelector('[data-buy-relic]');
    if (rb) rb.onclick = () => { if (run.gold >= 150) { run.gold -= 150; run.relics.push(relic.id); sfx.coin(); render(); } };
    const pb = document.querySelector('[data-buy-potion]');
    if (pb) pb.onclick = () => { if (run.gold >= 40) { run.gold -= 40; run.potions.push(potion.id); sfx.coin(); render(); } };
    const xb = document.querySelector('[data-buy-remove]');
    if (xb) xb.onclick = () => {
      if (run.gold < 60) return;
      run.gold -= 60;
      const idx = run.deck.findIndex((id) => ['strike', 'guard', 'chill'].includes(id));
      if (idx >= 0) run.deck.splice(idx, 1);
      sfx.coin(); render();
    };
    document.getElementById('ov-leave').onclick = () => finishNode();
  };
  render();
}

function showRest() {
  showOverlay(`
    <h2>🔥 A quiet landing</h2>
    <p>Embers crackle. Rest to heal, or hone your Heat at the forge-stone.</p>
    <div class="choice-row">
      <button class="shop-item" id="rest-heal">😴 <b>Rest</b><br>Heal ${Math.round(run.maxHp * 0.3)} HP<br><span class="price">❤ ${run.hp}/${run.maxHp}</span></button>
      <button class="shop-item" id="rest-forge">⚒ <b>Forge</b><br>Add a random rare card to your deck</button>
      <button class="shop-item" id="rest-gold">🪙 <b>Scavenge</b><br>Find 45 gold in the ash</button>
    </div>`);
  document.getElementById('rest-heal').onclick = () => {
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3)); sfx.coin(); finishNode();
  };
  document.getElementById('rest-forge').onclick = () => {
    run.deck.push(rng.pick(['supernova', 'absolute', 'tectonic', 'monolith', 'inferno'])); sfx.resonance(); finishNode();
  };
  document.getElementById('rest-gold').onclick = () => { run.gold += 45; sfx.coin(); finishNode(); };
}

function showTreasure() {
  const relic = rng.pick(RELICS.filter((r) => !run.relics.includes(r.id))) || RELICS[0];
  const gold = 50 + rng.int(40);
  showOverlay(`
    <h2>🎁 A sealed cache</h2>
    <p>Inside: <b style="color:#ffd75e">${gold} gold</b> and ${relic.icon}
    <b>${esc(relic.name)}</b> — ${esc(relic.text)}</p>
    <button class="big-btn" id="ov-take">Take it all</button>`);
  document.getElementById('ov-take').onclick = () => {
    run.gold += gold;
    if (!run.relics.includes(relic.id)) run.relics.push(relic.id);
    sfx.coin(); finishNode();
  };
}

const EVENTS = [
  { title: '🕯 The Candle Shrine', text: 'Three candles burn in three colours. Feed one your blood, and it will remember you.',
    choices: [
      { label: '🩸 Offer 8 HP — gain a relic', run() { run.hp = Math.max(1, run.hp - 8); const r = rng.pick(RELICS.filter((x) => !run.relics.includes(x.id))); if (r) run.relics.push(r.id); } },
      { label: '🪙 Offer 40 gold — heal 18 HP', run() { run.gold = Math.max(0, run.gold - 40); run.hp = Math.min(run.maxHp, run.hp + 18); } },
      { label: '🚶 Walk away', run() {} },
    ] },
  { title: '🎲 The Ash Gambler', text: 'A hooded figure rattles bone dice. “Double or ashes, Emberwalker?”',
    choices: [
      { label: '🎲 Gamble 50 gold', run() { if (run.gold >= 50) { run.gold -= 50; if (rng.chance(0.55)) run.gold += 115; } } },
      { label: '🂠 Trade a card for a rare', run() { run.deck.push(rng.pick(['wildfire', 'quake', 'icicle', 'deepfreeze'])); } },
      { label: '🚶 Walk away', run() {} },
    ] },
  { title: '🌋 The Cracked Forge', text: 'The forge still breathes. Something in your deck could be reborn hotter.',
    choices: [
      { label: '⚒ Reforge — gain 2 Heat cards', run() { run.deck.push(rng.pick(REWARD_POOL), rng.pick(REWARD_POOL)); } },
      { label: '❤ Warm yourself — heal 14 HP', run() { run.hp = Math.min(run.maxHp, run.hp + 14); } },
      { label: '🚶 Walk away', run() {} },
    ] },
];

function showEvent() {
  const ev = rng.pick(EVENTS);
  showOverlay(`<h2>${ev.title}</h2><p>${esc(ev.text)}</p>
    <div class="choice-row">${ev.choices.map((c, i) =>
      `<button class="shop-item" data-event="${i}">${esc(c.label)}</button>`).join('')}</div>`);
  document.querySelectorAll('[data-event]').forEach((el) => {
    el.onclick = () => { ev.choices[Number(el.dataset.event)].run(); sfx.coin(); finishNode(); };
  });
}

// ---------- keyboard ----------
document.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') { setMuted(!isMuted()); draw(); return; }
  if (phase !== 'combat' || !combat) {
    if ((e.key === 'Enter' || e.key === ' ') && phase === 'title') {
      document.getElementById('ov-start')?.click();
    }
    return;
  }
  if (e.key === ' ') { e.preventDefault(); document.getElementById('end-turn')?.click(); }
  const n = Number(e.key);
  if (n >= 1 && n <= 9) playFromHand(n - 1);
});

// ---------- screenshot scenes: real game states, staged for the cover ----------
function stageShot(scene) {
  rng = makeRng('emberfall-cover');
  newRun();
  hideOverlay();
  if (scene === 'title') { showTitle(); draw(); return; }
  // Walk a believable mid-run: floor 5, a drafted deck, relics, potions.
  run.floor = 5;
  run.hp = 62; run.maxHp = 80; run.gold = 132;
  run.deck = [...starterDeck(), 'wildfire', 'shatter', 'bedrock', 'emberdance', 'glacier', 'avalanche', 'kindle'];
  run.relics = ['embercore', 'lantern', 'anvil'];
  run.potions = ['fire', 'ice'];
  run.visited = run.floors.slice(0, 4).map((row) => row[0].id);
  run.floors[4][0].kind = 'fight';
  run.currentId = run.floors[4][0].id;
  pendingNode = run.floors[4][0];
  if (scene === 'map') {
    phase = 'map';
    ['fight', 'shop', 'elite'].forEach((k, i) => { if (run.floors[4][i]) run.floors[4][i].kind = k; });
    reachable = run.floors[4].map((n) => n.id);
    run.currentId = run.floors[3][0].id;
    run.heat = { ember: 4, frost: 3, stone: 2 };
    combat = null; draw(); return;
  }
  if (scene === 'boss') {
    run.floor = 12; run.hp = 68;
    run.currentId = 'boss'; pendingNode = findNode(run.floors, 'boss');
    run.visited = run.floors.slice(0, 11).map((row) => row[0].id);
    combat = newCombat(run, ['spireWarden'], rng);
  } else {
    combat = newCombat(run, ['emberWitch', 'stoneGolem'], rng);
  }
  phase = 'combat';
  // Stage the signature: Ember one card from Resonance, Frost and Stone warm,
  // a hand that shows all three schools, intents about to land.
  run.heat = { ember: 4, frost: 3, stone: 2 }; combat.heat = run.heat;
  combat.energy = 3;
  combat.block = 7;
  combat.hand = ['wildfire', 'shatter', 'avalanche', 'emberdance', 'glacier'];
  combat.drawPile = run.deck.slice(0, 9);
  combat.discard = run.deck.slice(9, 13);
  combat.enemies[0].hp = Math.round(combat.enemies[0].maxHp * 0.72);
  if (combat.enemies[1]) combat.enemies[1].block = 12;
  combat.log = ['🔥 Ember is one card from RESONANCE!',
    scene === 'boss' ? 'The Warden intends ⚔ 24 — freeze it or wall up.' : 'Ember Witch intends ⚔ — block or burn her first.',
    '— Turn 3 —'];
  combat.turn = 3;
  selectedTarget = combat.enemies[0].uid;
  draw();
  if (scene === 'reward') {
    phase = 'reward';
    showOverlay(`<h2>⚔ Victory! &nbsp;<span style="color:#ffd75e">+38 🪙</span></h2>
      <p>💀 Elite relic: <b>Ember Core</b> — start each fight with 2 Ember Heat.</p>
      <p>Add one card to your deck — feed a Heat school, or cover a weakness:</p>
      <div class="choice-row">${['supernova', 'absolute', 'tectonic'].map((id) => cardHtml(id)).join('')}</div>
      <button class="icon-btn" style="font-size:16px;padding:10px 26px">Skip card</button>`);
  }
}

newRun();
const shot = params.get('shot');
if (shot) stageShot(shot);
else { showTitle(); draw(); }

// Test hook for automated playtests (read-only state snapshot).
window.__emberfall = {
  state: () => ({
    phase, floor: run.floor, hp: run.hp, gold: run.gold, deck: run.deck.length,
    relics: run.relics.length, resonances: run.resonances, kills: run.kills,
    reachable: [...reachable],
    combat: combat ? {
      turn: combat.turn, energy: combat.energy, hand: [...combat.hand],
      heat: { ...combat.heat }, over: combat.over,
      enemies: combat.enemies.map((e) => ({ name: e.name, hp: e.hp })),
    } : null,
  }),
};
