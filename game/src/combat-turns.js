// Combat turns and run flow: energy, hand, intents resolving, the
// Resonance echo every third card, and what happens when a fight ends.
import { makeRng } from './seeded-random.js';
import { cardById, cardFx, starterDeck, draftPool, freshInstance } from './card-library.js';
import { encounterFor, currentIntent } from './enemy-intents.js';
import { createPiles, drawCards, discardHand } from './deck-and-hand.js';
import { generateRoomMap, nodeById } from './room-map.js';
import { offerRelics, EVENTS } from './reward-draft.js';

let floaterId = 0;
export function pushFloater(run, text, kind, x = 50, y = 38) {
  run.floaters.push({ id: ++floaterId, text, kind, x, y });
  if (run.floaters.length > 14) run.floaters.shift();
}
export function createRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, screen: 'title',
    player: { name: 'Maren, Glassblower', hp: 72, maxHp: 72, gold: 55, block: 0, strength: 0, weak: 0, venom: 0 },
    deck: starterDeck(), relics: [], map: generateRoomMap(rng),
    currentNodeId: null, floor: 0, combat: null, reward: null, shop: null,
    event: null, rest: null, floaters: [], message: '', pendingStrength: 0,
    stats: { fights: 0, cardsPlayed: 0, damage: 0, turns: 0, goldEarned: 0 },
    lastSfx: null,
  };
}
const has = (run, relic) => run.relics.includes(relic);
export function gainRelic(run, relic) {
  if (!relic || has(run, relic.id)) return;
  run.relics.push(relic.id);
  if (relic.id === 'brass-lung') {
    run.player.maxHp += 10;
    run.player.hp = Math.min(run.player.maxHp, run.player.hp + 10);
  }
  run.message = `Relic gained: ${relic.icon} ${relic.name} — ${relic.text}`;
}
export function enterNode(run, nodeId) {
  const node = nodeById(run.map, nodeId);
  if (!node) return;
  node.visited = true;
  run.currentNodeId = nodeId;
  run.floor = node.row + 1;
  run.floaters = [];
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
  } else if (node.type === 'shop') {
    run.screen = 'shop';
    run.shop = {
      cards: draftPool(run.rng, 3).map((inst) => ({
        inst, price: cardById(inst.id).rarity === 'rare' ? 85 : cardById(inst.id).rarity === 'uncommon' ? 65 : 45,
        sold: false,
      })),
      relic: offerRelics(run.rng, run.relics, 1)[0] || null, relicPrice: 110, relicSold: false,
      removePrice: 50, removed: false,
    };
    run.message = 'The tide-market sells what the reef took.';
  } else if (node.type === 'rest') {
    run.screen = 'rest';
    run.rest = { done: false };
    run.message = 'A dry ledge. The bells sound far away here.';
  } else {
    run.screen = 'event';
    run.event = { ...run.rng.pick(EVENTS), resolved: '' };
    run.message = '';
  }
}
export function startCombat(run, kind) {
  const enemies = encounterFor(run.rng, run.floor, kind);
  if (has(run, 'venom-vial')) enemies.forEach((e) => { e.poison += 3; });
  run.player.block = has(run, 'reef-plate') ? 8 : 0;
  run.player.strength = (has(run, 'iron-tide') ? 1 : 0) + run.pendingStrength;
  run.pendingStrength = 0;
  run.player.weak = 0; run.player.venom = 0;
  run.combat = {
    kind, enemies, piles: createPiles(run.deck, run.rng),
    energy: 3, maxEnergy: 3, turn: 0, cardsThisTurn: 0, selectedUid: null,
    powers: { poisonPower: 0, keepBlock: false, thorns: 0, echoBonus: 0, drawPerTurn: 0 },
    over: false,
  };
  run.screen = 'combat';
  run.stats.fights++;
  beginPlayerTurn(run, true);
  run.message = kind === 'boss' ? 'The Vesper Leviathan rises. End the run — or it ends you.'
    : kind === 'elite' ? 'An elite blocks the reef path. Its intent is already showing.'
    : 'Read the intent above each enemy, then spend your energy.';
}
function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  run.stats.turns++;
  c.cardsThisTurn = 0;
  c.selectedUid = null;
  if (!first && !c.powers.keepBlock) run.player.block = 0;
  c.energy = c.maxEnergy + (first && has(run, 'first-bell') ? 1 : 0);
  const draw = 5 + c.powers.drawPerTurn + (first && has(run, 'wide-net') ? 1 : 0);
  drawCards(c.piles, draw, run.rng);
}
export function effectiveCost(run, instance) {
  const card = cardById(instance.id);
  if (run.combat && run.combat.turn === 1 && run.combat.cardsThisTurn === 0 && has(run, 'lucky-shell')) {
    return Math.max(0, card.cost - 1);
  }
  return card.cost;
}
function dealDamage(run, enemy, raw, label = '') {
  if (!enemy || enemy.hp <= 0) return 0;
  let amount = raw;
  if (run.player.weak > 0 && label !== 'venom' && label !== 'echo' && label !== 'thorns') {
    amount = Math.floor(amount * 0.75);
  }
  if (enemy.vulnerable > 0 && label !== 'venom') amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = Date.now();
  run.stats.damage += dealt;
  const idx = run.combat.enemies.indexOf(enemy);
  const x = run.combat.enemies.length === 1 ? 63 : idx === 0 ? 52 : 76;
  pushFloater(run, dealt > 0 ? `-${dealt}` : 'BLOCKED', label === 'echo' ? 'echo' : 'damage', x + run.rng.int(-3, 3), 30);
  if (enemy.hp <= 0) pushFloater(run, `${enemy.name} shatters!`, 'kill', x, 22);
  return dealt;
}
function hurtPlayer(run, raw, source) {
  const blocked = Math.min(run.player.block, raw);
  run.player.block -= blocked;
  const dealt = raw - blocked;
  run.player.hp -= dealt;
  pushFloater(run, dealt > 0 ? `-${dealt} HP` : 'BLOCKED', dealt > 0 ? 'hurt' : 'block', 24, 34);
  if (run.combat.powers.thorns > 0 && source && source.hp > 0) {
    dealDamage(run, source, run.combat.powers.thorns, 'thorns');
  }
  return dealt;
}
export function playCard(run, uid, targetIndex = 0) {
  const c = run.combat;
  if (!c || c.over) return { ok: false, reason: 'no combat' };
  const at = c.piles.hand.findIndex((i) => i.uid === uid);
  if (at < 0) return { ok: false, reason: 'card not in hand' };
  const instance = c.piles.hand[at];
  const card = cardById(instance.id);
  const cost = effectiveCost(run, instance);
  if (cost > c.energy) {
    run.message = `Not enough energy for ${card.name} (needs ${cost}, you have ${c.energy}).`;
    return { ok: false, reason: 'energy' };
  }
  const alive = c.enemies.filter((e) => e.hp > 0);
  const target = c.enemies[targetIndex] && c.enemies[targetIndex].hp > 0
    ? c.enemies[targetIndex] : alive[0];
  c.energy -= cost;
  c.piles.hand.splice(at, 1);
  const fx = cardFx(instance);
  c.cardsThisTurn++;
  run.stats.cardsPlayed++;
  run.lastSfx = card.type === 'attack' ? 'hit' : fx.block ? 'block' : fx.poison ? 'poison' : 'card';
  if (fx.dmg || fx.dmgFromBlock) {
    const base = fx.dmgFromBlock ? run.player.block : fx.dmg + run.player.strength + (fx.perCard ? fx.perCard * (c.cardsThisTurn - 1) : 0);
    const targets = fx.all ? alive : [target];
    for (let hit = 0; hit < (fx.hits || 1); hit++) {
      for (const enemy of targets) dealDamage(run, enemy, base);
    }
  }
  if (fx.poison) {
    const targets = fx.all ? alive : [target];
    targets.forEach((e) => { e.poison += fx.poison; pushFloater(run, `☠ +${fx.poison}`, 'poison', 63, 24); });
  }
  if (fx.doublePoison && target) target.poison *= 2;
  if (fx.vuln && target) target.vulnerable += fx.vuln;
  if (fx.weak && target) target.weak = (target.weak || 0) + fx.weak;
  if (fx.block) { run.player.block += fx.block; pushFloater(run, `⬢ +${fx.block}`, 'block', 24, 42); }
  if (fx.heal) run.player.hp = Math.min(run.player.maxHp, run.player.hp + fx.heal);
  if (fx.energy) c.energy += fx.energy;
  if (fx.strength) run.player.strength += fx.strength;
  if (fx.poisonPower) c.powers.poisonPower += fx.poisonPower;
  if (fx.keepBlock) c.powers.keepBlock = true;
  if (fx.thorns) c.powers.thorns += fx.thorns;
  if (fx.echoBonus) c.powers.echoBonus += fx.echoBonus;
  if (fx.drawPerTurn) c.powers.drawPerTurn += fx.drawPerTurn;
  if (fx.draw) drawCards(c.piles, fx.draw, run.rng);
  // Resonance: every third card played in a turn echoes as bonus damage.
  if (c.cardsThisTurn % 3 === 0) {
    const echo = 6 + c.powers.echoBonus + (has(run, 'echo-chamber') ? 3 : 0);
    const echoTarget = c.enemies.find((e) => e.hp > 0);
    pushFloater(run, `RESONANCE ECHO −${echo}!`, 'echo-big', 50, 18);
    if (echoTarget) dealDamage(run, echoTarget, echo, 'echo');
    run.lastSfx = 'echo';
  }
  if (card.type === 'power' || fx.exhaust) c.piles.exhaust.push(instance);
  else c.piles.discard.push(instance);
  c.selectedUid = null;
  run.message = `${card.name} played. Energy ${c.energy}/${c.maxEnergy} · Resonance ${c.cardsThisTurn % 3}/3.`;
  checkCombatEnd(run);
  return { ok: true };
}
export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  discardHand(c.piles);
  run.lastSfx = 'turn';
  // Venom ticks before enemies act; then each intent resolves in the open.
  for (const enemy of c.enemies) {
    if (enemy.hp > 0 && enemy.poison > 0) {
      dealDamage(run, enemy, enemy.poison + c.powers.poisonPower, 'venom');
      enemy.poison = Math.max(0, enemy.poison - 1);
    }
  }
  if (checkCombatEnd(run)) return;
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0 || run.player.hp <= 0) continue;
    enemy.block = 0;
    const intent = currentIntent(enemy);
    const weakCut = enemy.weak > 0 && intent.kind === 'attack' ? Math.floor(intent.value * 0.75) : intent.value;
    if (intent.kind === 'attack') { hurtPlayer(run, weakCut, enemy); run.lastSfx = 'hurt'; }
    else if (intent.kind === 'guard') enemy.block += intent.value;
    else if (intent.kind === 'buff') enemy.strength += intent.value;
    else if (intent.kind === 'hex') run.player.weak += intent.value;
    else if (intent.kind === 'venom') run.player.venom += intent.value;
    if (enemy.weak > 0) enemy.weak--;
    enemy.intentIndex++;
    if (enemy.id === 'vesper-leviathan' && !enemy.phaseTwo && enemy.hp <= enemy.maxHp / 2) {
      enemy.phaseTwo = true;
      enemy.strength += 3;
      pushFloater(run, 'THE LEVIATHAN ENRAGES! +3 Strength', 'echo-big', 63, 16);
    }
  }
  if (run.player.venom > 0) {
    run.player.hp -= run.player.venom;
    pushFloater(run, `☠ Venom -${run.player.venom} HP`, 'hurt', 24, 28);
    run.player.venom = Math.max(0, run.player.venom - 1);
  }
  if (run.player.weak > 0) run.player.weak--;
  for (const enemy of c.enemies) if (enemy.vulnerable > 0) enemy.vulnerable--;
  if (run.player.hp <= 0) {
    run.player.hp = 0;
    c.over = true;
    run.screen = 'defeat';
    run.lastSfx = 'lose';
    return;
  }
  if (checkCombatEnd(run)) return;
  beginPlayerTurn(run);
  run.message = `Turn ${c.turn}. New hand drawn — read the intents, then plan.`;
}
function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.enemies.some((e) => e.hp > 0)) return false;
  c.over = true;
  if (c.kind === 'boss') {
    run.screen = 'victory';
    run.lastSfx = 'win';
    return true;
  }
  let gold = c.kind === 'elite' ? run.rng.int(45, 65) : run.rng.int(18, 32);
  if (has(run, 'gilded-hook')) gold = Math.floor(gold * 1.4);
  run.player.gold += gold;
  run.stats.goldEarned += gold;
  if (has(run, 'warm-current')) {
    run.player.hp = Math.min(run.player.maxHp, run.player.hp + 4);
  }
  const relic = c.kind === 'elite' ? offerRelics(run.rng, run.relics, 1)[0] : null;
  if (relic) gainRelic(run, relic);
  run.reward = { choices: draftPool(run.rng, 3), gold, relic, taken: false };
  run.screen = 'reward';
  run.lastSfx = 'coin';
  run.message = `Victory! +${gold} gold. Choose a card for your deck — or skip to keep it lean.`;
  return true;
}
export function takeRewardCard(run, uid) {
  if (!run.reward || run.reward.taken) return;
  const chosen = run.reward.choices.find((i) => i.uid === uid);
  if (chosen) {
    run.deck.push(chosen);
    run.message = `${cardById(chosen.id).name} added to your deck (${run.deck.length} cards).`;
  } else {
    run.message = 'Skipped. A lean deck draws its best cards more often.';
  }
  run.reward.taken = true;
  run.screen = 'map';
}
export function applyEventChoice(run, effect) {
  const ev = run.event;
  if (!ev || ev.resolved) return;
  if (effect === 'relic-for-hp') {
    run.player.hp = Math.max(1, run.player.hp - 8);
    gainRelic(run, offerRelics(run.rng, run.relics, 1)[0]);
    ev.resolved = run.message;
  } else if (effect === 'gold') {
    run.player.gold += 60;
    ev.resolved = '+60 gold. The shrine hums a flatter note behind you.';
  } else if (effect === 'rare-for-hp') {
    run.player.hp = Math.max(1, run.player.hp - 6);
    const rare = run.rng.pick(['leviathan-bell', 'perfect-storm', 'glass-cathedral', 'widow-kiss', 'chorus-of-bells']);
    run.deck.push(freshInstance(rare));
    ev.resolved = `Inside: ${cardById(rare).name}, added to your deck.`;
  } else if (effect === 'heal') {
    run.player.hp = Math.min(run.player.maxHp, run.player.hp + 10);
    ev.resolved = 'Sailcloth bandages and hot lamp-oil tea. Heal 10.';
  } else if (effect === 'upgrade') {
    const plain = run.deck.filter((i) => !i.upgraded);
    if (plain.length) {
      const card = run.rng.pick(plain);
      card.upgraded = true;
      ev.resolved = `${cardById(card.id).name}+ now sings in tune.`;
    } else ev.resolved = 'Every card already sings. She nods, impressed.';
  } else if (effect === 'strength') {
    run.pendingStrength += 1;
    ev.resolved = '+1 Strength in your next fight.';
  } else {
    ev.resolved = 'You walk on. The tide keeps its secrets.';
  }
  run.lastSfx = 'coin';
}
