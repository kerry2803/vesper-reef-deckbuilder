// Deck, hand, draw pile and discard pile — the visible machinery of a
// deckbuilder. Counts are always on screen; nothing hides in a menu.
export function createPiles(deck, rng) {
  return { draw: rng.shuffle(deck), hand: [], discard: [], exhaust: [] };
}
export function drawCards(piles, count, rng) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (piles.draw.length === 0) {
      if (piles.discard.length === 0) break;
      piles.draw = rng.shuffle(piles.discard);
      piles.discard = [];
    }
    piles.hand.push(piles.draw.pop());
    drawn++;
  }
  return drawn;
}
export function discardHand(piles) {
  piles.discard.push(...piles.hand);
  piles.hand = [];
}
export function pileCounts(piles) {
  return {
    draw: piles.draw.length, hand: piles.hand.length,
    discard: piles.discard.length, exhaust: piles.exhaust.length,
    total: piles.draw.length + piles.hand.length + piles.discard.length + piles.exhaust.length,
  };
}
