// Branching spire map: nine floors of nodes, each linked to the floor above.
// The player picks one reachable node per floor; HP and deck persist.
import { CONFIG } from "./config.js";

const ROW_SIZES = [3, 3, 4, 3, 4, 3, 4, 3, 1];

function rollType(rng, row) {
  if (row === 0) return "battle";
  const r = rng.next();
  if (row >= 3 && r < 0.16) return "elite";
  if (r < 0.30) return "event";
  if (r < 0.42) return "rest";
  if (r < 0.52) return "shop";
  return "battle";
}

export function generateMap(rng) {
  const rows = [];
  for (let row = 0; row < CONFIG.mapRows; row++) {
    const size = ROW_SIZES[row];
    const nodes = [];
    for (let col = 0; col < size; col++) {
      nodes.push({
        id: `n${row}-${col}`, row, col,
        type: row === CONFIG.mapRows - 1 ? "boss" : rollType(rng, row),
        x: size === 1 ? 0.5 : 0.12 + (0.76 * col) / (size - 1) + (rng.next() - 0.5) * 0.05,
        next: [],
      });
    }
    rows.push(nodes);
  }
  // Guarantee the run's beats: a shop early, an elite mid-spire, rest before boss.
  rows[2][rng.int(0, rows[2].length - 1)].type = "shop";
  rows[4][rng.int(0, rows[4].length - 1)].type = "elite";
  rows[6][rng.int(0, rows[6].length - 1)].type = "rest";
  rows[7][0].type = "rest";
  rows[7][rows[7].length - 1].type = "shop";
  if (!rows.flat().some((n) => n.type === "event")) rows[3][1].type = "event";

  for (let row = 0; row < rows.length - 1; row++) {
    const above = rows[row + 1];
    for (const node of rows[row]) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // No orphan rooms: every node above needs at least one path into it.
    for (const target of above) {
      if (!rows[row].some((n) => n.next.includes(target.id))) {
        const nearest = rows[row].slice()
          .sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return rows;
}

export function nodeById(rows, id) {
  return rows.flat().find((n) => n.id === id) || null;
}

export function reachableIds(run) {
  if (!run.currentNodeId) return run.map[0].map((n) => n.id);
  const current = nodeById(run.map, run.currentNodeId);
  return current ? current.next.slice() : [];
}
