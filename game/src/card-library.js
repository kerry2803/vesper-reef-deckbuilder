// The card library: three buildable archetypes (Venom, Shell, Resonance)
// plus neutral tide cards. Every card is original to Vesper Reef.
export const ARCHETYPES = {
  venom: { label: 'Venom', colour: '#7ee787' },
  shell: { label: 'Shell', colour: '#6cb6ff' },
  resonance: { label: 'Resonance', colour: '#e3b341' },
  tide: { label: 'Tide', colour: '#f778ba' },
};
const C = (id, name, cost, type, arch, rarity, icon, fx, text, up = {}) =>
  ({ id, name, cost, type, arch, rarity, icon, fx, text, up });
export const CARDS = [
  C('shard-strike', 'Shard Strike', 1, 'attack', 'tide', 'starter', '◆', { dmg: 6 }, 'Deal 6 damage.', { dmg: 9 }),
  C('shell-guard', 'Shell Guard', 1, 'skill', 'shell', 'starter', '⬢', { block: 5 }, 'Gain 5 Block.', { block: 8 }),
  C('tide-needle', 'Tide Needle', 1, 'attack', 'venom', 'starter', '✦', { dmg: 3, poison: 2 }, 'Deal 3. Apply 2 Venom.', { dmg: 5, poison: 3 }),
  C('deep-breath', 'Deep Breath', 0, 'skill', 'resonance', 'starter', '◎', { draw: 1 }, 'Draw 1 card.', { draw: 2 }),
  C('hook-slash', 'Hook Slash', 1, 'attack', 'tide', 'common', '⚓', { dmg: 8 }, 'Deal 8 damage.', { dmg: 11 }),
  C('twin-hooks', 'Twin Hooks', 1, 'attack', 'resonance', 'common', '⚓⚓', { dmg: 4, hits: 2 }, 'Deal 4 damage twice.', { dmg: 6 }),
  C('venom-dart', 'Venom Dart', 1, 'attack', 'venom', 'common', '☠', { dmg: 3, poison: 4 }, 'Deal 3. Apply 4 Venom.', { poison: 6 }),
  C('riptide', 'Riptide', 1, 'attack', 'tide', 'common', '≈', { dmg: 5, all: true }, 'Deal 5 to ALL enemies.', { dmg: 8 }),
  C('barnacle-wall', 'Barnacle Wall', 1, 'skill', 'shell', 'common', '⬢', { block: 8 }, 'Gain 8 Block.', { block: 11 }),
  C('second-wind', 'Second Wind', 1, 'skill', 'resonance', 'common', '↻', { draw: 2 }, 'Draw 2 cards.', { draw: 3 }),
  C('brine-surge', 'Brine Surge', 0, 'skill', 'resonance', 'common', '⚡', { energy: 1, draw: 1, exhaust: true }, 'Gain 1 Energy. Draw 1. Exhaust.', { draw: 2 }),
  C('mend-net', 'Mend Net', 1, 'skill', 'shell', 'common', '✚', { heal: 6 }, 'Heal 6 HP.', { heal: 10 }),
  C('salt-ward', 'Salt Ward', 1, 'skill', 'shell', 'common', '✧', { block: 4, weak: 2 }, 'Gain 4 Block. Enemy Weak 2.', { block: 7 }),
  C('glass-lance', 'Glass Lance', 1, 'attack', 'tide', 'common', '➤', { dmg: 7, vuln: 2 }, 'Deal 7. Enemy Vulnerable 2.', { dmg: 10 }),
  C('heavy-anchor', 'Heavy Anchor', 2, 'attack', 'tide', 'uncommon', '⚓', { dmg: 15 }, 'Deal 15 damage.', { dmg: 20 }),
  C('venom-bloom', 'Venom Bloom', 1, 'power', 'venom', 'uncommon', '❀', { poisonPower: 2 }, 'Power: Venom ticks +2.', { poisonPower: 3 }),
  C('toxic-tide', 'Toxic Tide', 1, 'skill', 'venom', 'uncommon', '☠', { poison: 3, all: true }, 'Apply 3 Venom to ALL.', { poison: 5 }),
  C('catalyst-bell', 'Catalyst Bell', 1, 'skill', 'venom', 'uncommon', '♪', { doublePoison: true }, 'Double enemy Venom.', {}),
  C('barricade-shell', 'Barricade Shell', 2, 'power', 'shell', 'uncommon', '⬢', { keepBlock: true }, 'Power: Block no longer fades.', {}),
  C('spiked-shell', 'Spiked Shell', 1, 'power', 'shell', 'uncommon', '✸', { thorns: 3 }, 'Power: attackers take 3.', { thorns: 5 }),
  C('shield-bash', 'Shield Bash', 1, 'attack', 'shell', 'uncommon', '⬢', { dmgFromBlock: true }, 'Deal damage equal to Block.', {}),
  C('resonant-core', 'Resonant Core', 1, 'power', 'resonance', 'uncommon', '◎', { echoBonus: 4 }, 'Power: Resonance Echo +4.', { echoBonus: 7 }),
  C('echo-blade', 'Echo Blade', 1, 'attack', 'resonance', 'uncommon', '◆', { dmg: 5, perCard: 2 }, 'Deal 5, +2 per card played.', { dmg: 8 }),
  C('undertow', 'Undertow', 1, 'skill', 'resonance', 'uncommon', '≈', { draw: 1, energy: 1 }, 'Draw 1. Gain 1 Energy.', { draw: 2 }),
  C('iron-stance', 'Iron Stance', 1, 'power', 'tide', 'uncommon', '↑', { strength: 2 }, 'Power: +2 Strength.', { strength: 3 }),
  C('leviathan-bell', 'Leviathan Bell', 2, 'attack', 'resonance', 'rare', '♪', { dmg: 13, all: true }, 'Deal 13 to ALL enemies.', { dmg: 18 }),
  C('perfect-storm', 'Perfect Storm', 2, 'attack', 'tide', 'rare', '✸', { dmg: 7, hits: 3 }, 'Deal 7 damage 3 times.', { dmg: 9 }),
  C('glass-cathedral', 'Glass Cathedral', 2, 'skill', 'shell', 'rare', '⬢', { block: 16, draw: 1 }, 'Gain 16 Block. Draw 1.', { block: 22 }),
  C('widow-kiss', "Widow's Kiss", 1, 'attack', 'venom', 'rare', '☠', { dmg: 6, poison: 7 }, 'Deal 6. Apply 7 Venom.', { dmg: 9, poison: 10 }),
  C('chorus-of-bells', 'Chorus of Bells', 1, 'power', 'resonance', 'rare', '♪♪', { strength: 1, drawPerTurn: 1 }, 'Power: +1 Strength, draw +1/turn.', { strength: 2 }),
];
export const cardById = (id) => CARDS.find((c) => c.id === id);
export function makeCardInstance(id, upgraded = false) {
  return { uid: `${id}-${Math.random().toString(36).slice(2, 8)}`, id, upgraded };
}
let uidCounter = 0;
export function freshInstance(id, upgraded = false) {
  return { uid: `c${++uidCounter}`, id, upgraded };
}
export function cardFx(instance) {
  const card = cardById(instance.id);
  return instance.upgraded ? { ...card.fx, ...card.up } : { ...card.fx };
}
export function cardText(instance) {
  const card = cardById(instance.id);
  if (!instance.upgraded) return card.text;
  const fx = cardFx(instance);
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg}${fx.hits ? ` ×${fx.hits}` : ''}${fx.all ? ' to ALL' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.poison) parts.push(`Apply ${fx.poison} Venom${fx.all ? ' to ALL' : ''}.`);
  if (fx.draw) parts.push(`Draw ${fx.draw}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.strength) parts.push(`+${fx.strength} Strength.`);
  if (fx.poisonPower) parts.push(`Venom ticks +${fx.poisonPower}.`);
  if (fx.echoBonus) parts.push(`Echo +${fx.echoBonus}.`);
  if (fx.thorns) parts.push(`Attackers take ${fx.thorns}.`);
  return parts.length ? parts.join(' ') : card.text;
}
export function starterDeck() {
  return [
    ...Array(4).fill('shard-strike'), ...Array(4).fill('shell-guard'),
    'tide-needle', 'deep-breath',
  ].map((id) => freshInstance(id));
}
export function draftPool(rng, count = 3) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const weighted = [];
  for (const card of pool) {
    const w = card.rarity === 'rare' ? 1 : card.rarity === 'uncommon' ? 3 : 5;
    for (let i = 0; i < w; i++) weighted.push(card);
  }
  const chosen = [];
  while (chosen.length < count) {
    const card = rng.pick(weighted);
    if (!chosen.includes(card.id)) chosen.push(card.id);
  }
  return chosen.map((id) => freshInstance(id));
}
