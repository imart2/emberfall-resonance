// DOM rendering: map rail, HUD, Heat bar, arena, hand and overlay panels.
import { CARDS, SCHOOLS, RELICS, POTIONS } from './cards.js';
import { NODE_META } from './map.js';
import { HEAT_MAX, currentMove } from './combat.js';
import { intentLabel } from './enemies.js';
import { heroSprite, enemySprite } from './sprites.js';

const $ = (id) => document.getElementById(id);
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function renderMap(run, reachable) {
  const rows = [...run.floors].reverse().map((row) => {
    const nodes = row.map((n) => {
      const cls = ['node'];
      if (n.kind === 'boss') cls.push('boss');
      if (run.visited.includes(n.id)) cls.push('done');
      if (run.currentId === n.id) cls.push('current');
      if (reachable.includes(n.id)) cls.push('reachable');
      return `<button class="${cls.join(' ')}" data-node="${n.id}" title="Floor ${n.floor}: ${NODE_META[n.kind].label}">${NODE_META[n.kind].icon}</button>`;
    }).join('');
    return `<div class="map-row"><div class="floor-no">${row[0].floor}</div><div class="map-nodes">${nodes}</div></div>`;
  }).join('');
  $('map').innerHTML = rows;
}

export function renderHud(run, muted) {
  const relics = run.relics.map((id) => {
    const r = RELICS.find((x) => x.id === id);
    return r ? `<span class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>` : '';
  }).join('');
  $('hud').innerHTML = `
    <span class="hud-item hud-floor">FLOOR ${run.floor}/12</span>
    <span class="hud-item hud-hp">❤ ${run.hp}/${run.maxHp}</span>
    <div class="hpbar"><div style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></div></div>
    <span class="hud-item hud-gold">🪙 ${run.gold}</span>
    <span class="hud-item hud-deck">🂠 Deck ${run.deck.length}</span>
    <span>${relics}</span>
    <span class="spacer"></span>
    <button class="icon-btn" id="btn-deck">View deck</button>
    <button class="icon-btn" id="btn-sound">${muted ? '🔇 Sound' : '🔊 Sound'}</button>
    <button class="icon-btn" id="btn-restart">↻ New run</button>`;
}

export const PRIMED_TEXT = {
  ember: 'BURNS ALL ENEMIES',
  frost: 'FREEZES EVERY INTENT',
  stone: 'RAISES A GREAT WALL',
};
export function primedSchool(combat) {
  if (!combat) return null;
  return ['ember', 'frost', 'stone'].find((s) => combat.heat[s] === HEAT_MAX - 1) || null;
}

export function renderHeat(combat, inCombat = true) {
  const meters = ['ember', 'frost', 'stone'].map((school) => {
    const heat = combat ? combat.heat[school] : 0;
    const primed = heat === HEAT_MAX - 1;
    const pips = Array.from({ length: HEAT_MAX }, (_, i) =>
      `<div class="pip ${school} ${i < heat ? 'on' : ''} ${primed && i === heat ? 'next' : ''}">${primed && i === heat ? '⚡' : ''}</div>`).join('');
    return `<div class="heat-meter ${primed ? 'primed ' + school : ''}">
      <span class="heat-name" style="color:${SCHOOLS[school].color}">${SCHOOLS[school].icon} ${SCHOOLS[school].name} ${heat}/${HEAT_MAX}${primed ? ' <b class="one-card">⚡ ONE CARD!</b>' : ''}</span>
      <div class="pips">${pips}</div></div>`;
  }).join('');
  $('heatbar').innerHTML = `
    <div class="heat-label">HEAT →<small>RESONANCE AT ${HEAT_MAX}</small></div>
    ${meters}
    <div class="resonance-note">🔥 burns all · ❄ freezes intents<br>◆ raises a great wall</div>`;
  const primed = inCombat ? primedSchool(combat) : null;
  const strip = $('primed-strip');
  strip.hidden = !primed;
  strip.className = primed || '';
  strip.innerHTML = primed
    ? `${SCHOOLS[primed].icon} ${SCHOOLS[primed].name} ${HEAT_MAX - 1}/${HEAT_MAX} — ONE CARD TO RESONANCE: ${PRIMED_TEXT[primed]}!`
    : '';
}

function fighterHtml(run, combat) {
  const weak = combat.playerWeak > 0 ? `▼ Weak ${combat.playerWeak}` : '';
  const floaters = combat.floaters.filter((f) => f.target === 'player')
    .map((f) => `<div class="floater ${f.cls}">${esc(f.text)}</div>`).join('');
  return `<div class="fighter player" id="fighter-player">${floaters}
    <div class="body">${heroSprite()}</div>
    <div class="name">YOU · the Emberwalker</div>
    <div class="status">${weak}</div>
    ${combat.block > 0 ? `<div class="block-chip">🛡 Block ${combat.block}</div>` : ''}
  </div>`;
}

function enemyHtml(enemy, combat) {
  const [kind, n] = currentMove(enemy);
  const intent = enemy.stunned
    ? { icon: '❄', text: 'FROZEN', title: 'Frozen: loses its turn' }
    : intentLabel([kind, n]);
  const cls = enemy.stunned ? 'frozen' : kind;
  const status = [
    enemy.weak > 0 ? `▼ Weak ${enemy.weak}` : '',
    enemy.strength > 0 ? `▲ Str +${enemy.strength}` : '',
  ].filter(Boolean).join(' · ');
  const floaters = combat.floaters.filter((f) => f.target === enemy.uid)
    .map((f) => `<div class="floater ${f.cls}">${esc(f.text)}</div>`).join('');
  return `<div class="fighter enemy ${enemy.hp <= 0 ? 'dead' : ''}" data-enemy="${enemy.uid}" title="${esc(intent.title)} — click to target">
    ${floaters}
    <div><span class="intent ${cls}">${intent.icon} ${esc(intent.text)}</span></div>
    <div class="body">${enemySprite(enemy.id)}</div>
    <div class="name">${esc(enemy.name)}</div>
    <div class="enemy-hp"><div style="width:${(enemy.hp / enemy.maxHp) * 100}%"></div><span>❤ ${enemy.hp}/${enemy.maxHp}</span></div>
    <div class="status">${status}</div>
    ${enemy.block > 0 ? `<div class="block-chip">🛡 Block ${enemy.block}</div>` : ''}
  </div>`;
}

export function renderArena(run, combat, message) {
  const primed = primedSchool(combat);
  $('arena').className = primed ? `primed-${primed}` : '';
  if (!combat) {
    // The spire itself fills the arena: every floor, room and road ahead,
    // with the hero standing on the current floor — the map is the game.
    const rows = [...run.floors].reverse().map((row) => {
      const nodes = row.map((n) => {
        const cls = ['spire-node'];
        if (n.kind === 'boss') cls.push('boss');
        if (run.visited.includes(n.id)) cls.push('done');
        if (run.currentId === n.id) cls.push('current');
        return `<span class="${cls.join(' ')}" title="Floor ${n.floor}: ${NODE_META[n.kind].label}">${NODE_META[n.kind].icon}</span>`;
      }).join('<span class="spire-link"></span>');
      return `<div class="spire-row"><span class="spire-floor">${row[0].floor}</span>${nodes}</div>`;
    }).join('');
    $('arena').innerHTML = `<div class="spire-wrap">
      <div class="spire-title">${esc(message || 'Choose your road up the spire')}</div>
      <div class="spire-map">${rows}</div>
      <p class="spire-note">Click a glowing room — Heat carries between fights. Floor 12 holds the Spire Warden.</p>
    </div>`;
    return;
  }
  $('arena').innerHTML = `
    ${primed ? '' : `<div id="combat-log">${combat.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>`}
    ${fighterHtml(run, combat)}
    <div id="enemies">${combat.enemies.map((e) => enemyHtml(e, combat)).join('')}</div>`;
}

export function cardHtml(cardId, opts = {}) {
  const card = CARDS[cardId];
  const school = SCHOOLS[card.school];
  const heatTag = card.school === 'neutral' ? '✦ ASH' : `${school.icon} +1 ${school.name} HEAT`;
  return `<button class="card ${card.school} ${opts.resonating ? 'resonating' : ''}"
      ${opts.disabled ? 'disabled' : ''} ${opts.attrs || ''} title="${esc(card.name)}">
    ${opts.resonating ? '<span class="resonate-ribbon">⚡ RESONATES!</span>' : ''}
    <span class="cost">${card.cost}</span>
    <div class="cname">${esc(card.name)}</div>
    <div class="art">${card.icon}</div>
    <div class="ctype">${school.name} · ${card.kind.toUpperCase()}${card.exhaust ? ' · EXHAUST' : ''}</div>
    <div class="ctext">${esc(card.text)}</div>
    <div class="heat-tag">${heatTag}</div>
  </button>`;
}

export function renderHand(run, combat, selectedTarget) {
  if (!combat) {
    // On the map the hand zone teaches the signature instead of sitting
    // empty: Heat carried between fights, and what each Resonance pays.
    const heat = run.heat || { ember: 0, frost: 0, stone: 0 };
    $('handzone').innerHTML = `<div id="heat-strip">
      <div class="heat-strip-title">HEAT CARRIES<br>BETWEEN FIGHTS →</div>
      ${['ember', 'frost', 'stone'].map((s) => `
        <div class="heat-card ${s} ${heat[s] === HEAT_MAX - 1 ? 'primed' : ''}">
          <div class="heat-card-name">${SCHOOLS[s].icon} ${SCHOOLS[s].name} ${heat[s]}/${HEAT_MAX}</div>
          <div class="pips">${Array.from({ length: HEAT_MAX }, (_, i) =>
            `<div class="pip ${s} ${i < heat[s] ? 'on' : ''}"></div>`).join('')}</div>
          <div class="heat-card-pay">at ${HEAT_MAX}: <b>${PRIMED_TEXT[s]}</b></div>
        </div>`).join('')}
      <div class="heat-strip-title">🂠 DECK ${run.deck.length}<br>❤ ${run.hp}/${run.maxHp}</div>
    </div>`;
    return;
  }
  const cards = combat.hand.map((id, i) => {
    const card = CARDS[id];
    const resonating = card.school !== 'neutral' && combat.heat[card.school] === HEAT_MAX - 1;
    return cardHtml(id, {
      disabled: card.cost > combat.energy || !!combat.over,
      resonating,
      attrs: `data-hand="${i}"`,
    });
  }).join('');
  const potions = run.potions.map((id, i) => {
    const p = POTIONS.find((x) => x.id === id);
    return `<button class="potion-btn" data-potion="${i}" title="${esc(p.text)}">${p.icon} ${esc(p.name)}</button>`;
  }).join('');
  $('handzone').innerHTML = `
    <div class="pile"><div class="stack">🂠</div><b>${combat.drawPile.length}</b>DRAW PILE</div>
    <div id="energy-orb"><div><b>${combat.energy}/${combat.maxEnergy}</b><br><small>ENERGY</small></div></div>
    <div id="hand">${cards || '<div style="align-self:center;font-weight:800;color:#b6aad9">Hand empty — end your turn.</div>'}</div>
    <div class="pile"><div class="stack">♻</div><b>${combat.discard.length}</b>DISCARD</div>
    <div id="side-actions">
      <div class="target-hint">${selectedTarget ? '🎯 Target locked — play a card' : 'Click enemy to target · keys 1–9 play'}</div>
      ${potions}
      <button id="end-turn">END TURN ▶</button>
    </div>`;
}

export function showOverlay(html) {
  const overlay = $('overlay');
  overlay.innerHTML = `<div class="panel">${html}</div>`;
  overlay.hidden = false;
}
export function hideOverlay() { $('overlay').hidden = true; $('overlay').innerHTML = ''; }

let toastTimer = null;
export function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 1900);
}
