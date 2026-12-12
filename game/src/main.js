// Orchestration: input (mouse + keyboard), shop/rest actions, screenshot
// staging and a headless autotest that plays whole runs with a greedy bot.
import { seedFromUrl } from './seeded-random.js';
import { cardById, freshInstance } from './card-library.js';
import {
  createRun, enterNode, playCard, endTurn, takeRewardCard,
  applyEventChoice, gainRelic, effectiveCost,
} from './combat-turns.js';
import { renderRun } from './game-renderer.js';
import { stageScreenshot } from './screenshot-scenes.js';
import { sfx, setMuted, isMuted } from './sound-effects.js';
import { reachableNodes } from './room-map.js';
import { currentIntent } from './enemy-intents.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
let run = createRun(seedFromUrl());
let showMap = false;
if (params.get('shot')) { document.body.classList.add('shot'); stageScreenshot(run, params.get('shot')); }

function render() {
  stage.innerHTML = renderRun(run, isMuted(), showMap);
  document.title = `Vesper Reef — ${run.screen}`;
  if (run.lastSfx && sfx[run.lastSfx]) {
    try { sfx[run.lastSfx](); } catch { /* audio needs a gesture first */ }
    run.lastSfx = null;
  }
}
function needsTarget(instance) {
  const card = cardById(instance.id);
  return (card.type === 'attack' || card.fx.poison || card.fx.weak || card.fx.vuln) && !card.fx.all;
}
function clickCard(uid) {
  const c = run.combat;
  if (!c) return;
  const instance = c.piles.hand.find((i) => i.uid === uid);
  if (!instance) return;
  const alive = c.enemies.filter((e) => e.hp > 0);
  if (needsTarget(instance) && alive.length > 1 && c.selectedUid !== uid) {
    c.selectedUid = uid;
    run.message = `${cardById(instance.id).name} raised — click an enemy to strike it.`;
    render();
    return;
  }
  const target = c.enemies.findIndex((e) => e.hp > 0);
  playCard(run, uid, target);
  render();
}
const actions = {
  'start-run': () => { run.screen = 'map'; run.message = 'Choose your first room. Fights draft cards; elites drop relics.'; },
  'restart-run': () => { run = createRun(Math.floor(Math.random() * 900000) + 1000); showMap = false; run.screen = 'map'; run.message = 'A new reef, a new draw. Choose your first room.'; },
  'pick-node': (el) => enterNode(run, el.dataset.id),
  'play-card': (el) => clickCard(el.dataset.uid),
  'target-enemy': (el) => {
    const c = run.combat;
    if (c && c.selectedUid) { playCard(run, c.selectedUid, Number(el.dataset.index)); }
  },
  'end-turn': () => endTurn(run),
  'take-reward': (el) => takeRewardCard(run, el.dataset.uid),
  'skip-reward': () => takeRewardCard(run, null),
  'leave-room': () => { run.screen = 'map'; run.message = 'Choose your next room — glowing rooms are reachable.'; },
  'event-choice': (el) => applyEventChoice(run, el.dataset.effect),
  'buy-card': (el) => {
    const item = run.shop.cards.find((i) => i.inst.uid === el.dataset.uid);
    if (item && !item.sold && run.player.gold >= item.price) {
      run.player.gold -= item.price;
      item.sold = true;
      run.deck.push(item.inst);
      run.message = `${cardById(item.inst.id).name} bought and added to your deck (${run.deck.length} cards).`;
      run.lastSfx = 'coin';
    }
  },
  'buy-relic': () => {
    const s = run.shop;
    if (s.relic && !s.relicSold && run.player.gold >= s.relicPrice) {
      run.player.gold -= s.relicPrice;
      s.relicSold = true;
      gainRelic(run, s.relic);
      run.lastSfx = 'coin';
    }
  },
  'remove-card': () => {
    const s = run.shop;
    if (!s.removed && run.player.gold >= s.removePrice) {
      const starters = run.deck.filter((i) => cardById(i.id).rarity === 'starter');
      const victim = starters.length ? run.rng.pick(starters) : run.rng.pick(run.deck);
      run.deck = run.deck.filter((i) => i.uid !== victim.uid);
      run.player.gold -= s.removePrice;
      s.removed = true;
      run.message = `${cardById(victim.id).name} removed. Deck is now ${run.deck.length} cards — leaner draws, stronger turns.`;
      run.lastSfx = 'coin';
    }
  },
  'rest-heal': () => {
    if (run.rest.done) return;
    const heal = Math.floor(run.player.maxHp * 0.3);
    run.player.hp = Math.min(run.player.maxHp, run.player.hp + heal);
    run.rest.done = true;
    run.message = `Rested. +${heal} HP — now ${run.player.hp}/${run.player.maxHp}.`;
    run.lastSfx = 'coin';
  },
  'rest-upgrade': () => {
    if (run.rest.done) return;
    const plain = run.deck.filter((i) => !i.upgraded);
    if (!plain.length) return;
    const card = run.rng.pick(plain);
    card.upgraded = true;
    run.rest.done = true;
    run.message = `Forged ${cardById(card.id).name}+ — stronger every time you draw it.`;
    run.lastSfx = 'echo';
  },
  'toggle-map': () => { showMap = !showMap; },
  'toggle-mute': () => setMuted(!isMuted()),
};
stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (!handler) return;
  handler(el);
  render();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') { setMuted(!isMuted()); render(); return; }
  if (run.screen !== 'combat') {
    if (event.key === 'Enter' && run.screen === 'title') { actions['start-run'](); render(); }
    return;
  }
  if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
    event.preventDefault();
    endTurn(run);
    render();
    return;
  }
  const index = Number(event.key) - 1;
  const instance = run.combat.piles.hand[index];
  if (instance) clickCard(instance.uid);
});
function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();
render();
window.__vesperReef = { get run() { return run; }, playCard, endTurn, enterNode };

// ---- Headless autotest: a greedy bot plays whole runs end to end. ----
function botRun(seed) {
  const r = createRun(seed);
  r.screen = 'map';
  let guard = 0;
  while (!['victory', 'defeat'].includes(r.screen) && guard++ < 4000) {
    if (r.screen === 'map') {
      const options = reachableNodes(r.map, r.currentNodeId);
      if (!options.length) return { seed, result: 'stuck-map', floor: r.floor };
      const hurt = r.player.hp < r.player.maxHp * 0.45;
      const pick = options.find((n) => hurt && n.type === 'rest')
        || options.find((n) => n.type === 'elite' && r.player.hp > 45)
        || options[0];
      enterNode(r, pick.id);
    } else if (r.screen === 'combat') {
      let inner = 0;
      while (r.screen === 'combat' && inner++ < 60) {
        const c = r.combat;
        const incoming = c.enemies.filter((e) => e.hp > 0)
          .reduce((sum, e) => sum + (currentIntent(e).kind === 'attack' ? currentIntent(e).value : 0), 0);
        const playable = c.piles.hand.filter((i) => effectiveCost(r, i) <= c.energy);
        if (!playable.length) { endTurn(r); continue; }
        const sorted = [...playable].sort((a, b) => {
          const score = (i) => {
            const card = cardById(i.id);
            let s = (card.fx.dmg || 0) * (card.fx.hits || 1) + (card.fx.poison || 0) * 1.6
              + (card.fx.draw || 0) * 3 + (card.fx.energy || 0) * 3;
            if (card.fx.block) s += incoming > r.player.block ? card.fx.block * 1.3 : card.fx.block * 0.4;
            if (card.type === 'power') s += 7;
            if (card.fx.heal) s += r.player.hp < 40 ? 8 : 1;
            return s - card.cost;
          };
          return score(b) - score(a);
        });
        const target = c.enemies.reduce((best, e, i) =>
          e.hp > 0 && (best < 0 || e.hp < c.enemies[best].hp) ? i : best, -1);
        if (!playCard(r, sorted[0].uid, target).ok) endTurn(r);
      }
    } else if (r.screen === 'reward') {
      takeRewardCard(r, r.reward.choices[0].uid);
    } else if (r.screen === 'shop') {
      const affordable = r.shop.cards.find((i) => !i.sold && r.player.gold >= i.price);
      if (affordable) {
        r.player.gold -= affordable.price;
        affordable.sold = true;
        r.deck.push(affordable.inst);
      }
      r.screen = 'map';
    } else if (r.screen === 'rest') {
      r.player.hp = Math.min(r.player.maxHp, r.player.hp + Math.floor(r.player.maxHp * 0.3));
      r.screen = 'map';
    } else if (r.screen === 'event') {
      applyEventChoice(r, 'leave');
      r.screen = 'map';
    } else break;
  }
  return { seed, result: r.screen, floor: r.floor, hp: r.player.hp, deck: r.deck.length, relics: r.relics.length, turns: r.stats.turns };
}
if (params.get('autotest')) {
  const results = [];
  for (let seed = 1; seed <= 40; seed++) results.push(botRun(seed * 137));
  const wins = results.filter((r) => r.result === 'victory').length;
  const stuck = results.filter((r) => !['victory', 'defeat'].includes(r.result));
  const summary = `AUTOTEST ${stuck.length === 0 ? 'PASS' : 'FAIL'} runs=40 wins=${wins} losses=${40 - wins - stuck.length} stuck=${stuck.length} floors=${results.map((r) => r.floor).join(',')}`;
  document.title = summary;
  document.body.dataset.autotest = summary;
  const pre = document.createElement('pre');
  pre.id = 'autotest-result';
  pre.textContent = `${summary}\n${JSON.stringify(results, null, 1)}`;
  document.body.appendChild(pre);
  console.log(summary);
}
export { botRun, freshInstance };
