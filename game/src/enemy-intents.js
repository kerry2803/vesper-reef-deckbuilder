// Enemies announce their next move as a readable intent (icon + number +
// label) before it lands — the planning puzzle at the heart of the genre.
// Intent kinds: attack, guard, buff, hex (weaken the player), venom.
const E = (id, name, hp, kind, colour, pattern, blurb) =>
  ({ id, name, hp, kind, colour, pattern, blurb });
export const ENEMIES = [
  E('reef-crab', 'Reef Crab', 34, 'crab', '#f47067',
    [{ k: 'attack', v: 7 }, { k: 'guard', v: 8 }, { k: 'attack', v: 10 }], 'Pinches first, hides second.'),
  E('lantern-eel', 'Lantern Eel', 30, 'eel', '#e3b341',
    [{ k: 'attack', v: 6 }, { k: 'attack', v: 6 }, { k: 'buff', v: 2 }], 'Its light grows teeth.'),
  E('drowned-scribe', 'Drowned Scribe', 38, 'scribe', '#a5d6ff',
    [{ k: 'hex', v: 2 }, { k: 'attack', v: 9 }, { k: 'guard', v: 10 }], 'Writes your name in brine.'),
  E('barnacle-knight', 'Barnacle Knight', 48, 'knight', '#8b949e',
    [{ k: 'guard', v: 12 }, { k: 'attack', v: 11 }, { k: 'attack', v: 8 }], 'A reef that learned chivalry.'),
  E('gloom-jelly', 'Gloom Jelly', 32, 'jelly', '#d2a8ff',
    [{ k: 'venom', v: 2 }, { k: 'attack', v: 7 }, { k: 'venom', v: 3 }], 'Beautiful, briefly.'),
  E('rust-gull', 'Rust Gull', 28, 'gull', '#ffa657',
    [{ k: 'attack', v: 5 }, { k: 'attack', v: 5 }, { k: 'attack', v: 12 }], 'Steals chips. And blood.'),
  E('coral-hound', 'Coral Hound', 42, 'hound', '#ff7b72',
    [{ k: 'attack', v: 9 }, { k: 'buff', v: 2 }, { k: 'attack', v: 9 }], 'It fetches shipwrecks.'),
  E('bell-wraith', 'Bell Wraith', 40, 'wraith', '#79c0ff',
    [{ k: 'attack', v: 8 }, { k: 'hex', v: 2 }, { k: 'attack', v: 13 }], 'You hear it before it hits.'),
];
export const ELITES = [
  E('tolling-widow', 'The Tolling Widow', 78, 'wraith', '#f778ba',
    [{ k: 'attack', v: 12 }, { k: 'venom', v: 3 }, { k: 'attack', v: 16 }, { k: 'guard', v: 14 }],
    'Every bell she rings is a debt.'),
  E('wreck-captain', 'Captain of Wrecks', 88, 'knight', '#e3b341',
    [{ k: 'buff', v: 3 }, { k: 'attack', v: 14 }, { k: 'guard', v: 16 }, { k: 'attack', v: 18 }],
    'His crew is the reef now.'),
];
export const BOSS = E('vesper-leviathan', 'The Vesper Leviathan', 168, 'leviathan', '#56d4dd',
  [{ k: 'attack', v: 14 }, { k: 'guard', v: 18 }, { k: 'attack', v: 10 },
   { k: 'buff', v: 3 }, { k: 'attack', v: 20 }, { k: 'hex', v: 2 }],
  'The reef itself, awake and hungry.');
export const INTENT_LABEL = {
  attack: (v) => ({ icon: '⚔', text: `Attack ${v}` }),
  guard: (v) => ({ icon: '⬢', text: `Guard +${v}` }),
  buff: (v) => ({ icon: '↑', text: `Strength +${v}` }),
  hex: (v) => ({ icon: '✧', text: `Hex: Weak ${v}` }),
  venom: (v) => ({ icon: '☠', text: `Venom ${v}` }),
};
export function spawnEnemy(template, rng, floorScale = 0) {
  const hp = template.hp + floorScale * 3 + rng.int(0, 4);
  return {
    ...template, maxHp: hp, hp, block: 0, poison: 0, strength: 0,
    vulnerable: 0, intentIndex: rng.int(0, template.pattern.length - 1),
    flash: 0, phaseTwo: false,
  };
}
export function currentIntent(enemy) {
  const step = enemy.pattern[enemy.intentIndex % enemy.pattern.length];
  const value = step.k === 'attack' ? step.v + enemy.strength : step.v;
  return { kind: step.k, value, ...INTENT_LABEL[step.k](value) };
}
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return [spawnEnemy(BOSS, rng, 0)];
  if (kind === 'elite') return [spawnEnemy(rng.pick(ELITES), rng, 0)];
  const count = floor >= 3 && rng.chance(0.45) ? 2 : 1;
  const foes = [];
  for (let i = 0; i < count; i++) foes.push(spawnEnemy(rng.pick(ENEMIES), rng, Math.floor(floor / 2)));
  return foes;
}
