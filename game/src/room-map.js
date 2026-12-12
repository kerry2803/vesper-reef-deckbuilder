// The branching map of rooms: nine floors of choices that end at the boss.
// Pathing is a risk-versus-reward decision the player can see coming.
export const NODE_META = {
  fight: { icon: '⚔', label: 'Fight' },
  elite: { icon: '☠', label: 'Elite' },
  rest: { icon: '✚', label: 'Rest' },
  shop: { icon: '◉', label: 'Shop' },
  event: { icon: '?', label: 'Event' },
  boss: { icon: '♛', label: 'BOSS' },
};
export function generateRoomMap(rng) {
  const rows = [];
  const plan = [
    ['fight', 'fight'],
    ['fight', 'event', 'fight'],
    ['fight', 'shop', 'fight'],
    ['elite', 'rest', 'fight'],
    ['fight', 'event', 'shop'],
    ['fight', 'elite', 'rest'],
    ['fight', 'shop', 'fight'],
    ['rest', 'shop'],
    ['boss'],
  ];
  plan.forEach((types, row) => {
    const shuffled = row === 0 || row === 8 ? types : rng.shuffle(types);
    rows.push(shuffled.map((type, col) => ({
      id: `r${row}c${col}`, row, col, type,
      x: shuffled.length === 1 ? 0.5 : 0.18 + (0.64 * col) / (shuffled.length - 1) + rng.int(-3, 3) / 100,
      visited: false, next: [],
    })));
  });
  for (let row = 0; row < rows.length - 1; row++) {
    for (const node of rows[row]) {
      const targets = rows[row + 1]
        .map((t) => ({ t, d: Math.abs(t.x - node.x) }))
        .sort((a, b) => a.d - b.d);
      node.next = [targets[0].t.id];
      if (targets[1] && targets[1].d < 0.2 && rng.chance(0.55)) node.next.push(targets[1].t.id);
    }
    // Guarantee every node above is reachable from somewhere below.
    for (const target of rows[row + 1]) {
      if (!rows[row].some((n) => n.next.includes(target.id))) {
        const nearest = [...rows[row]].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return rows;
}
export function reachableNodes(map, currentId) {
  if (!currentId) return map[0];
  const current = map.flat().find((n) => n.id === currentId);
  return current ? map.flat().filter((n) => current.next.includes(n.id)) : [];
}
export function nodeById(map, id) {
  return map.flat().find((n) => n.id === id);
}
