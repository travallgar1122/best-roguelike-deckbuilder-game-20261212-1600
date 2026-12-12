// EMBERFALL DECK — run-wide tuning constants, kept in one place so balance
// changes never hide inside combat or rendering code.
export const CONFIG = {
  title: "EMBERFALL DECK",
  subtitle: "The Ashen Spire",
  playerName: "Kael, Ashen Duelist",
  maxHp: 78,
  startGold: 85,
  energyPerTurn: 3,
  drawPerTurn: 5,
  handLimit: 10,
  mapRows: 9, // eight branching floors, then the boss floor
  restHealFraction: 0.4,
  shopRemovePrice: 75,
  rewardGold: [14, 26],
  eliteGold: [38, 55],
  bossGold: 120,
};

export const NODE_META = {
  battle: { icon: "⚔", label: "Battle", color: "#ff9a3c" },
  elite: { icon: "♞", label: "Elite", color: "#ff5470" },
  rest: { icon: "✚", label: "Rest", color: "#7ee08a" },
  shop: { icon: "◉", label: "Shop", color: "#ffd166" },
  event: { icon: "?", label: "Event", color: "#b388ff" },
  boss: { icon: "♛", label: "BOSS", color: "#ff3b30" },
};
