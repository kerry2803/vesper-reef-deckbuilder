// Rewards, relics, shop stock and rest-site choices: the deckbuilding
// decisions between fights. Draft 1 of 3, or skip — every reward is a choice
// about the machine being built.
export const RELICS = [
  { id: 'brass-lung', icon: '◎', name: 'Brass Lung', text: '+10 Max HP, heal 10.' },
  { id: 'first-bell', icon: '♪', name: 'First Bell', text: '+1 Energy on turn 1.' },
  { id: 'wide-net', icon: '▦', name: 'Wide Net', text: 'Draw +1 on turn 1.' },
  { id: 'reef-plate', icon: '⬢', name: 'Reef Plate', text: 'Start fights with 8 Block.' },
  { id: 'iron-tide', icon: '↑', name: 'Iron Tide', text: 'Start fights with +1 Strength.' },
  { id: 'venom-vial', icon: '☠', name: 'Venom Vial', text: 'Enemies start with 3 Venom.' },
  { id: 'warm-current', icon: '✚', name: 'Warm Current', text: 'Heal 4 after each fight.' },
  { id: 'gilded-hook', icon: '◉', name: 'Gilded Hook', text: '+40% gold from fights.' },
  { id: 'echo-chamber', icon: '◆', name: 'Echo Chamber', text: 'Resonance Echo +3 damage.' },
  { id: 'lucky-shell', icon: '✦', name: 'Lucky Shell', text: 'Cards cost 1 less on turn 1 (min 0) — first card only.' },
];
export const relicById = (id) => RELICS.find((r) => r.id === id);
export function offerRelics(rng, owned, count = 1) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  return rng.shuffle(pool).slice(0, count);
}
export const EVENTS = [
  {
    id: 'glass-shrine', title: 'The Glass Shrine',
    text: 'A shrine of fused bottles hums at exactly the pitch of your heartbeat.',
    choices: [
      { label: 'Offer 8 HP — gain a relic', effect: 'relic-for-hp' },
      { label: 'Take the offering coins (+60 gold)', effect: 'gold' },
      { label: 'Leave quietly', effect: 'leave' },
    ],
  },
  {
    id: 'wrecked-cart', title: 'A Wrecked Cart',
    text: 'Crates of sailcloth, lamp oil and one very locked strongbox.',
    choices: [
      { label: 'Pry it open (lose 6 HP, gain a rare card)', effect: 'rare-for-hp' },
      { label: 'Salvage the crates (heal 10)', effect: 'heal' },
      { label: 'Leave it to the tide', effect: 'leave' },
    ],
  },
  {
    id: 'old-glassblower', title: 'The Old Glassblower',
    text: '"Your shards sing off-key, child. Let me tune one."',
    choices: [
      { label: 'Upgrade a random card', effect: 'upgrade' },
      { label: 'Ask for a lesson (+1 Strength next fight)', effect: 'strength' },
      { label: 'Thank her and go', effect: 'leave' },
    ],
  },
];
