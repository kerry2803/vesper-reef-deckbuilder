// Rendering every screen as legible DOM: big cards, intent bubbles above
// enemies, an energy orb, draw/discard piles and a relic shelf — perfect
// information, nothing nested, readable when shrunk to a contact sheet.
import { cardById, cardText, ARCHETYPES } from './card-library.js';
import { currentIntent } from './enemy-intents.js';
import { pileCounts } from './deck-and-hand.js';
import { NODE_META, reachableNodes, nodeById } from './room-map.js';
import { relicById } from './reward-draft.js';
import { effectiveCost } from './combat-turns.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (v, max) => Math.max(0, Math.min(100, (100 * v) / Math.max(1, max)));

export function enemyArt(enemy) {
  const c = enemy.colour;
  const eye = '<circle cx="88" cy="78" r="7" fill="#fff"/><circle cx="112" cy="78" r="7" fill="#fff"/><circle cx="88" cy="79" r="3.5" fill="#10131a"/><circle cx="112" cy="79" r="3.5" fill="#10131a"/>';
  const bodies = {
    crab: `<ellipse cx="100" cy="105" rx="62" ry="42" fill="${c}"/><circle cx="34" cy="62" r="26" fill="${c}"/><circle cx="166" cy="62" r="26" fill="${c}"/><path d="M40 140 l-28 22 M70 148 l-14 26 M160 140 l28 22 M130 148 l14 26" stroke="${c}" stroke-width="10" stroke-linecap="round"/>${eye}<path d="M82 108 q18 12 36 0" stroke="#10131a" stroke-width="5" fill="none"/>`,
    eel: `<path d="M18 140 Q60 60 105 105 T188 55" stroke="${c}" stroke-width="34" fill="none" stroke-linecap="round"/><circle cx="186" cy="52" r="17" fill="#fff3b0"/><circle cx="186" cy="52" r="8" fill="#e3b341"/>${eye}`,
    scribe: `<path d="M55 170 L70 70 Q100 45 130 70 L145 170 Z" fill="${c}"/><rect x="62" y="118" width="76" height="52" rx="6" fill="#f4ecd8"/><path d="M100 118 v52 M72 132 h20 M72 146 h20 M108 132 h20 M108 146 h20" stroke="#5b4a2f" stroke-width="4"/>${eye}`,
    knight: `<path d="M58 172 L64 84 Q100 40 136 84 L142 172 Z" fill="${c}"/><path d="M100 34 v44 M72 62 h56" stroke="#d7dee8" stroke-width="10" stroke-linecap="round"/><rect x="128" y="96" width="48" height="66" rx="10" fill="#6e7b8b"/><path d="M152 106 v46 M136 128 h32" stroke="#d7dee8" stroke-width="6"/>${eye}`,
    jelly: `<path d="M38 104 Q40 38 100 36 Q160 38 162 104 Q130 88 100 104 Q70 88 38 104Z" fill="${c}" opacity="0.92"/><path d="M58 104 q-8 34 4 62 M84 108 q-6 36 2 64 M112 108 q6 36 -2 64 M140 104 q8 34 -4 62" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>${eye}`,
    gull: `<ellipse cx="102" cy="112" rx="58" ry="38" fill="${c}"/><path d="M52 96 Q8 58 20 30 Q66 44 84 84Z" fill="${c}"/><circle cx="150" cy="76" r="24" fill="${c}"/><path d="M172 76 l30 8 -30 10Z" fill="#e3b341"/><circle cx="156" cy="72" r="5" fill="#10131a"/><path d="M88 148 v24 M116 148 v24" stroke="#e3b341" stroke-width="7" stroke-linecap="round"/>`,
    hound: `<ellipse cx="98" cy="116" rx="64" ry="40" fill="${c}"/><circle cx="156" cy="88" r="30" fill="${c}"/><path d="M138 66 l-8 -30 26 16 M168 64 l10 -28 14 26" fill="${c}"/><path d="M38 104 Q6 84 14 52" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M62 150 v26 M126 150 v26" stroke="${c}" stroke-width="11" stroke-linecap="round"/><circle cx="164" cy="84" r="5" fill="#10131a"/><path d="M176 100 q10 6 4 14" stroke="#10131a" stroke-width="5" fill="none"/>`,
    wraith: `<path d="M52 176 L62 78 Q100 34 138 78 L148 176 L124 156 L100 178 L76 156Z" fill="${c}" opacity="0.94"/><path d="M100 22 a20 20 0 1 1 -0.1 0 M100 42 v18" stroke="#e3b341" stroke-width="8" fill="none"/>${eye}<ellipse cx="100" cy="112" rx="11" ry="16" fill="#10131a"/>`,
    leviathan: `<path d="M14 150 Q50 52 118 62 Q186 72 190 140 Q150 118 118 142 Q70 176 14 150Z" fill="${c}"/><path d="M60 66 L84 22 L102 62 M112 60 L142 20 L152 66" fill="${c}"/><path d="M150 118 l10 20 10 -20 10 20" stroke="#fff" stroke-width="6" fill="none"/><circle cx="150" cy="92" r="9" fill="#fff"/><circle cx="150" cy="92" r="4.5" fill="#10131a"/><path d="M30 132 q40 22 84 8" stroke="#0b3b4a" stroke-width="7" fill="none"/>`,
  };
  return `<svg viewBox="0 0 200 190" class="enemy-svg" aria-hidden="true">${bodies[enemy.kind] || bodies.crab}</svg>`;
}
export function playerArt() {
  return `<svg viewBox="0 0 200 210" class="player-svg" aria-hidden="true">
    <path d="M62 196 L76 96 Q100 78 124 96 L140 196Z" fill="#2456a6"/>
    <path d="M76 96 Q100 116 124 96 L130 140 Q100 156 70 140Z" fill="#e3b341"/>
    <circle cx="100" cy="62" r="30" fill="#f2c9a0"/>
    <path d="M68 58 Q72 22 104 24 Q136 28 132 62 Q118 40 100 42 Q80 42 68 58Z" fill="#3a2a1c"/>
    <circle cx="89" cy="62" r="4" fill="#10131a"/><circle cx="111" cy="62" r="4" fill="#10131a"/>
    <path d="M90 76 q10 7 20 0" stroke="#8a5a3b" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M126 104 L168 66" stroke="#f2c9a0" stroke-width="13" stroke-linecap="round"/>
    <path d="M168 66 l14 -30 10 26 -16 16Z" fill="#56d4dd"/>
    <path d="M74 106 L42 138" stroke="#f2c9a0" stroke-width="13" stroke-linecap="round"/>
    <circle cx="40" cy="142" r="15" fill="none" stroke="#e3b341" stroke-width="6"/>
  </svg>`;
}
export function cardHtml(run, instance, { action = 'play-card', keyHint = '', big = false, price = null, sold = false } = {}) {
  const card = cardById(instance.id);
  const cost = run.combat && action === 'play-card' ? effectiveCost(run, instance) : card.cost;
  const afford = !run.combat || cost <= run.combat.energy;
  const selected = run.combat && run.combat.selectedUid === instance.uid;
  const arch = ARCHETYPES[card.arch];
  return `<button type="button" class="card card-${card.type} ${big ? 'card-big' : ''} ${afford ? 'affordable' : 'unaffordable'} ${selected ? 'selected' : ''}"
    data-action="${action}" data-uid="${instance.uid}" ${sold ? 'disabled' : ''}
    aria-label="${esc(card.name)}, cost ${cost}, ${esc(cardText(instance))}">
    <span class="card-cost" title="Energy cost">${cost}</span>
    <span class="card-name">${esc(card.name)}${instance.upgraded ? '+' : ''}</span>
    <span class="card-art" style="--arch:${arch.colour}"><span class="card-icon">${card.icon}</span></span>
    <span class="card-type">${card.type.toUpperCase()} · <span style="color:${arch.colour}">${arch.label}</span>${card.rarity === 'rare' ? ' · ★ RARE' : ''}</span>
    <span class="card-text">${esc(cardText(instance))}</span>
    ${keyHint ? `<span class="card-key">${keyHint}</span>` : ''}
    ${price !== null ? `<span class="card-price">${sold ? 'SOLD' : `◉ ${price} gold`}</span>` : ''}
  </button>`;
}
function relicShelf(run) {
  if (!run.relics.length) return '<span class="relic-empty">Relics: none yet — elites carry them</span>';
  return run.relics.map((id) => {
    const r = relicById(id);
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}<span class="relic-name">${esc(r.name)}</span></span>`;
  }).join('');
}
export function topHud(run, muted) {
  const p = run.player;
  return `<header class="top-hud">
    <div class="hud-title">◆ VESPER REEF <span>Episode One</span></div>
    <div class="hud-hp"><span class="hud-label">♥ HP</span>
      <span class="hp-bar"><span style="width:${pct(p.hp, p.maxHp)}%"></span></span>
      <strong class="num">${p.hp}/${p.maxHp}</strong></div>
    <div class="hud-stat num" title="Gold">◉ ${p.gold}</div>
    <div class="hud-stat num" title="Floor">Floor ${Math.max(1, run.floor)}/9</div>
    <div class="hud-stat num" title="Deck size">▦ Deck ${run.deck.length}</div>
    <div class="relic-shelf">${relicShelf(run)}</div>
    <button type="button" class="hud-btn" data-action="toggle-map" title="View the room map">🗺 Map</button>
    <button type="button" class="hud-btn" data-action="toggle-mute" title="Sound on/off (M)">${muted ? '🔇' : '🔊'}</button>
  </header>`;
}
function floatersHtml(run) {
  return run.floaters.map((f) =>
    `<div class="floater floater-${f.kind}" style="left:${f.x}%;top:${f.y}%">${esc(f.text)}</div>`).join('');
}
function statusChips(run, enemy) {
  const chips = [];
  if (enemy.block > 0) chips.push(`<span class="chip chip-block">⬢ Block ${enemy.block}</span>`);
  if (enemy.poison > 0) chips.push(`<span class="chip chip-poison">☠ Venom ${enemy.poison}</span>`);
  if (enemy.strength !== 0) chips.push(`<span class="chip chip-buff">↑ Strength ${enemy.strength > 0 ? '+' : ''}${enemy.strength}</span>`);
  if (enemy.vulnerable > 0) chips.push(`<span class="chip chip-vuln">✦ Vulnerable ${enemy.vulnerable}</span>`);
  if (enemy.weak > 0) chips.push(`<span class="chip chip-weak">✧ Weak ${enemy.weak}</span>`);
  return chips.join('');
}
export function combatScreen(run) {
  const c = run.combat;
  const piles = pileCounts(c.piles);
  const resonance = c.cardsThisTurn % 3;
  const enemies = c.enemies.map((enemy, i) => {
    if (enemy.hp <= 0) return `<div class="enemy enemy-dead"><div class="enemy-name">${esc(enemy.name)}</div><div class="shattered">✦ shattered ✦</div></div>`;
    const intent = currentIntent(enemy);
    const targeting = c.selectedUid ? ' targetable' : '';
    return `<div class="enemy${targeting}" data-action="target-enemy" data-index="${i}" role="button" tabindex="0"
        aria-label="${esc(enemy.name)}, HP ${enemy.hp} of ${enemy.maxHp}, intent ${esc(intent.text)}">
      <div class="intent intent-${intent.kind}"><span class="intent-icon">${intent.icon}</span> ${esc(intent.text)}<span class="intent-next">next turn</span></div>
      ${enemyArt(enemy)}
      <div class="enemy-name">${esc(enemy.name)}${c.kind === 'boss' ? ' ♛' : c.kind === 'elite' ? ' ☠ ELITE' : ''}</div>
      <div class="enemy-hp"><span style="width:${pct(enemy.hp, enemy.maxHp)}%"></span><strong class="num">♥ ${enemy.hp}/${enemy.maxHp}</strong></div>
      <div class="chips">${statusChips(run, enemy)}</div>
    </div>`;
  }).join('');
  const hand = c.piles.hand.length
    ? c.piles.hand.map((inst, i) => cardHtml(run, inst, { keyHint: String(i + 1) })).join('')
    : '<div class="empty-hand">Hand empty — End Turn to draw a fresh hand.</div>';
  const p = run.player;
  return `<section class="screen combat-screen">
    <div class="combat-banner">${c.kind === 'boss' ? '♛ BOSS — last room' : c.kind === 'elite' ? '☠ ELITE — win a relic' : `⚔ Fight · Floor ${run.floor}`} · Turn ${c.turn}</div>
    <div class="arena">
      <div class="player-side">
        ${playerArt()}
        <div class="enemy-name">Maren, Glassblower</div>
        <div class="enemy-hp player-hp"><span style="width:${pct(p.hp, p.maxHp)}%"></span><strong class="num">♥ ${p.hp}/${p.maxHp}</strong></div>
        <div class="chips">
          ${p.block > 0 ? `<span class="chip chip-block">⬢ Block ${p.block}</span>` : ''}
          ${p.strength ? `<span class="chip chip-buff">↑ Strength +${p.strength}</span>` : ''}
          ${p.weak ? `<span class="chip chip-weak">✧ Weak ${p.weak}</span>` : ''}
          ${p.venom ? `<span class="chip chip-poison">☠ Venom ${p.venom}</span>` : ''}
          ${c.powers.poisonPower ? `<span class="chip chip-poison">❀ Venom ticks +${c.powers.poisonPower}</span>` : ''}
          ${c.powers.thorns ? `<span class="chip chip-buff">✸ Thorns ${c.powers.thorns}</span>` : ''}
          ${c.powers.keepBlock ? '<span class="chip chip-block">⬢ Block persists</span>' : ''}
        </div>
      </div>
      <div class="enemy-side enemies-${c.enemies.length}">${enemies}</div>
    </div>
    <div class="message" role="status">${esc(run.message)}</div>
    <div class="hand-row">
      <div class="pile pile-draw" title="Draw pile"><div class="pile-stack">▦</div><strong class="num">${piles.draw}</strong><span>DRAW PILE</span></div>
      <div class="energy-box">
        <div class="energy-orb num" title="Energy">${c.energy}<span>/${c.maxEnergy}</span></div>
        <div class="energy-label">⚡ ENERGY</div>
        <div class="resonance" title="Every 3rd card echoes for bonus damage">
          <span>◆ RESONANCE</span><span class="resonance-pips">${[0, 1, 2].map((i) => `<i class="${i < resonance ? 'on' : ''}"></i>`).join('')}</span>
          <strong class="num">${resonance}/3</strong>
        </div>
      </div>
      <div class="hand">${hand}</div>
      <div class="turn-box">
        <button type="button" class="end-turn" data-action="end-turn">END TURN ➤<span>enemy intents resolve</span></button>
        <div class="pile pile-discard" title="Discard pile"><div class="pile-stack discard-stack">▤</div><strong class="num">${piles.discard}</strong><span>DISCARD</span></div>
      </div>
    </div>
    ${floatersHtml(run)}
  </section>`;
}
export function mapScreen(run, overlay = false) {
  const reachable = new Set(reachableNodes(run.map, run.currentNodeId).map((n) => n.id));
  const rows = run.map.length;
  const pos = (node) => ({ x: node.x * 100, y: 92 - (node.row / (rows - 1)) * 84 });
  let lines = '';
  for (const node of run.map.flat()) {
    for (const nextId of node.next) {
      const target = nodeById(run.map, nextId);
      const a = pos(node); const b = pos(target);
      const walked = node.visited && target.visited;
      const open = run.currentNodeId === node.id && reachable.has(nextId);
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-line ${walked ? 'walked' : ''} ${open ? 'open' : ''}"/>`;
    }
  }
  const nodes = run.map.flat().map((node) => {
    const meta = NODE_META[node.type];
    const { x, y } = pos(node);
    const canPick = !overlay && reachable.has(node.id);
    const here = run.currentNodeId === node.id;
    return `<button type="button" class="map-node node-${node.type} ${canPick ? 'reachable' : ''} ${node.visited ? 'visited' : ''} ${here ? 'here' : ''}"
      style="left:${x}%;top:${y}%" data-action="pick-node" data-id="${node.id}" ${canPick ? '' : 'disabled'}
      aria-label="${meta.label} room, floor ${node.row + 1}${canPick ? ', choose this room' : ''}">
      <span class="node-icon">${here ? '◆' : node.visited ? '✓' : meta.icon}</span>
      <span class="node-label">${meta.label}</span>
    </button>`;
  }).join('');
  return `<section class="screen map-screen">
    <h2 class="screen-title">🗺 The Reef Road — choose your next room</h2>
    <p class="screen-sub">Nine floors of branching rooms. Glowing rooms are reachable now; the ♛ BOSS at the top ends the run.</p>
    <div class="map-board">
      <svg class="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
      ${nodes}
      <div class="map-legend">⚔ Fight · ☠ Elite (relic) · ✚ Rest · ◉ Shop · ? Event · ♛ Boss</div>
    </div>
    ${overlay ? '<button type="button" class="big-btn" data-action="toggle-map">← Back</button>' : ''}
    <div class="message" role="status">${esc(run.message)}</div>
  </section>`;
}
export function rewardScreen(run) {
  const r = run.reward;
  return `<section class="screen reward-screen">
    <h2 class="screen-title">✦ Victory! +${r.gold} gold ${r.relic ? `· Relic: ${r.relic.icon} ${esc(r.relic.name)}` : ''}</h2>
    <p class="screen-sub">Choose a card to grow your deck (${run.deck.length} cards) — Venom, Shell and Resonance builds all start here. Or skip to stay lean.</p>
    <div class="draft-row">${r.choices.map((inst) => cardHtml(run, inst, { action: 'take-reward', big: true })).join('')}</div>
    <button type="button" class="big-btn skip-btn" data-action="skip-reward">Skip — keep the deck lean ➤</button>
    <div class="deck-summary">${Object.entries(ARCHETYPES).map(([key, arch]) => {
      const count = run.deck.filter((i) => cardById(i.id).arch === key).length;
      return `<span style="color:${arch.colour}">◆ ${arch.label} ×${count}</span>`;
    }).join('')}<span>▦ Deck ${run.deck.length} cards</span><span>♥ HP ${run.player.hp}/${run.player.maxHp}</span></div>
    <div class="message" role="status">${esc(run.message)}</div>
  </section>`;
}
export function shopScreen(run) {
  const s = run.shop;
  return `<section class="screen shop-screen">
    <h2 class="screen-title">◉ The Tide-Market</h2>
    <p class="screen-sub">You have <strong class="num">◉ ${run.player.gold} gold</strong>. Buy a card, a relic, or pay to remove a card from your deck (${run.deck.length} cards).</p>
    <div class="draft-row">${s.cards.map((item) => cardHtml(run, item.inst, { action: 'buy-card', big: true, price: item.price, sold: item.sold || run.player.gold < item.price })).join('')}</div>
    <div class="shop-actions">
      ${s.relic ? `<button type="button" class="big-btn" data-action="buy-relic" ${s.relicSold || run.player.gold < s.relicPrice ? 'disabled' : ''}>${s.relic.icon} ${esc(s.relic.name)} — ${esc(s.relic.text)} · ◉ ${s.relicPrice}</button>` : ''}
      <button type="button" class="big-btn" data-action="remove-card" ${s.removed || run.player.gold < s.removePrice ? 'disabled' : ''}>✕ Remove a random starter card · ◉ ${s.removePrice}</button>
      <button type="button" class="big-btn primary" data-action="leave-room">Leave shop ➤ map</button>
    </div>
    <div class="message" role="status">${esc(run.message)}</div>
  </section>`;
}
export function restScreen(run) {
  const heal = Math.floor(run.player.maxHp * 0.3);
  const upgradable = run.deck.filter((i) => !i.upgraded);
  return `<section class="screen rest-screen">
    <h2 class="screen-title">✚ A Dry Ledge — Rest Site</h2>
    <p class="screen-sub">HP <strong class="num">${run.player.hp}/${run.player.maxHp}</strong> · Deck ${run.deck.length} cards. Choose one:</p>
    <div class="choice-row">
      <button type="button" class="choice-card" data-action="rest-heal" ${run.rest.done ? 'disabled' : ''}>
        <span class="choice-icon">✚</span><strong>Rest</strong><span>Heal ${heal} HP (30%)</span></button>
      <button type="button" class="choice-card" data-action="rest-upgrade" ${run.rest.done || !upgradable.length ? 'disabled' : ''}>
        <span class="choice-icon">↑</span><strong>Forge</strong><span>Upgrade a random card (${upgradable.length} upgradable)</span></button>
    </div>
    <button type="button" class="big-btn primary" data-action="leave-room">Onward ➤ map</button>
    <div class="message" role="status">${esc(run.message)}</div>
  </section>`;
}
export function eventScreen(run) {
  const ev = run.event;
  return `<section class="screen event-screen">
    <h2 class="screen-title">? ${esc(ev.title)}</h2>
    <p class="event-text">${esc(ev.text)}</p>
    ${ev.resolved
      ? `<p class="event-resolved">${esc(ev.resolved)}</p>
         <button type="button" class="big-btn primary" data-action="leave-room">Onward ➤ map</button>`
      : `<div class="choice-col">${ev.choices.map((ch) =>
          `<button type="button" class="big-btn choice-btn" data-action="event-choice" data-effect="${ch.effect}">${esc(ch.label)}</button>`).join('')}</div>`}
    <div class="message" role="status">${esc(run.message)}</div>
  </section>`;
}
export function titleScreen(run) {
  return `<section class="screen title-screen">
    <div class="title-art">${playerArt()}</div>
    <h1 class="game-title">VESPER REEF</h1>
    <p class="game-subtitle">Episode One: The Glassblower of Vesper Reef</p>
    <p class="title-blurb">Maren blows glass shards into cards and climbs nine floors of
      branching reef rooms to face the Vesper Leviathan. Read every enemy intent,
      spend 3 energy a turn, draft Venom, Shell or Resonance cards — and make
      every third card <strong>echo</strong>.</p>
    <div class="title-rules">
      <span>▦ Deck + hand</span><span>⚡ Energy 3/turn</span><span>⚔ Enemy intents</span>
      <span>🗺 Map of rooms</span><span>◆ Resonance echo ×3</span>
    </div>
    <button type="button" class="big-btn primary start-btn" data-action="start-run">▶ Start the run (seed ${run.seed})</button>
    <p class="title-controls">Click a card to play it · click an enemy to target · keys 1–9 play cards · E ends turn · M sound</p>
  </section>`;
}
export function endScreen(run, won) {
  const s = run.stats;
  return `<section class="screen end-screen">
    <h2 class="screen-title ${won ? 'win-title' : 'lose-title'}">${won ? '♛ THE REEF SINGS — VICTORY!' : '✦ The tide takes another glassblower'}</h2>
    <p class="screen-sub">${won
      ? 'The Vesper Leviathan shatters into a thousand singing shards. Maren walks home across a quiet reef.'
      : `Maren fell on floor ${run.floor} of 9. The bells toll, then the reef reshuffles.`}</p>
    <div class="run-stats">
      <span>Fights <strong class="num">${s.fights}</strong></span>
      <span>Cards played <strong class="num">${s.cardsPlayed}</strong></span>
      <span>Damage dealt <strong class="num">${s.damage}</strong></span>
      <span>Turns <strong class="num">${s.turns}</strong></span>
      <span>Deck <strong class="num">${run.deck.length} cards</strong></span>
      <span>Relics <strong class="num">${run.relics.length}</strong></span>
      <span>HP left <strong class="num">${run.player.hp}/${run.player.maxHp}</strong></span>
      <span>Seed <strong class="num">${run.seed}</strong></span>
    </div>
    <button type="button" class="big-btn primary start-btn" data-action="restart-run">↻ New run — new reef, new draw</button>
  </section>`;
}
export function renderRun(run, muted, showMapOverlay) {
  if (showMapOverlay && run.screen !== 'map' && run.screen !== 'title') {
    return topHud(run, muted) + mapScreen(run, true);
  }
  const screens = {
    title: () => titleScreen(run),
    map: () => mapScreen(run),
    combat: () => combatScreen(run),
    reward: () => rewardScreen(run),
    shop: () => shopScreen(run),
    rest: () => restScreen(run),
    event: () => eventScreen(run),
    victory: () => endScreen(run, true),
    defeat: () => endScreen(run, false),
  };
  const body = (screens[run.screen] || screens.title)();
  return (run.screen === 'title' ? '' : topHud(run, muted)) + body;
}
