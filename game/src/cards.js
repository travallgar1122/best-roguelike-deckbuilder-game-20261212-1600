// The card pool. Each card is data only: combat.js interprets `fx` keys
// (dmg, hits, block, draw, energy, vuln, weak, poison, str, heal, all,
// exhaust, loseHp, thorns). `up` is the upgraded version's fx/text override.
export const CARDS = {
  ember_slash: { name: "Ember Slash", cost: 1, type: "attack", rarity: "starter", icon: "🗡",
    text: "Deal 6 damage.", fx: { dmg: 6 },
    upText: "Deal 9 damage.", up: { dmg: 9 } },
  ash_guard: { name: "Ash Guard", cost: 1, type: "skill", rarity: "starter", icon: "🛡",
    text: "Gain 5 Block.", fx: { block: 5 },
    upText: "Gain 8 Block.", up: { block: 8 } },
  kindle: { name: "Kindle", cost: 0, type: "skill", rarity: "starter", icon: "✦",
    text: "Draw 1 card. Gain 1 Energy.", fx: { draw: 1, energy: 1 },
    upText: "Draw 2 cards. Gain 1 Energy.", up: { draw: 2, energy: 1 } },

  cinder_arc: { name: "Cinder Arc", cost: 1, type: "attack", rarity: "common", icon: "☄",
    text: "Deal 4 damage to ALL enemies.", fx: { dmg: 4, all: true },
    upText: "Deal 6 damage to ALL enemies.", up: { dmg: 6, all: true } },
  twin_fangs: { name: "Twin Fangs", cost: 1, type: "attack", rarity: "common", icon: "⚔",
    text: "Deal 4 damage twice.", fx: { dmg: 4, hits: 2 },
    upText: "Deal 5 damage twice.", up: { dmg: 5, hits: 2 } },
  smoke_step: { name: "Smoke Step", cost: 1, type: "skill", rarity: "common", icon: "☁",
    text: "Gain 7 Block. Draw 1 card.", fx: { block: 7, draw: 1 },
    upText: "Gain 10 Block. Draw 1 card.", up: { block: 10, draw: 1 } },
  hex_brand: { name: "Hex Brand", cost: 1, type: "skill", rarity: "common", icon: "☠",
    text: "Apply 2 Vulnerable.", fx: { vuln: 2 },
    upText: "Apply 3 Vulnerable.", up: { vuln: 3 } },
  sapping_gust: { name: "Sapping Gust", cost: 1, type: "skill", rarity: "common", icon: "≋",
    text: "Apply 2 Weak. Gain 4 Block.", fx: { weak: 2, block: 4 },
    upText: "Apply 3 Weak. Gain 6 Block.", up: { weak: 3, block: 6 } },
  venom_needle: { name: "Venom Needle", cost: 1, type: "attack", rarity: "common", icon: "➶",
    text: "Deal 3 damage. Apply 4 Poison.", fx: { dmg: 3, poison: 4 },
    upText: "Deal 4 damage. Apply 6 Poison.", up: { dmg: 4, poison: 6 } },
  battle_rhythm: { name: "Battle Rhythm", cost: 1, type: "skill", rarity: "common", icon: "♫",
    text: "Draw 2 cards.", fx: { draw: 2 },
    upText: "Draw 3 cards.", up: { draw: 3 } },

  magma_cleave: { name: "Magma Cleave", cost: 2, type: "attack", rarity: "uncommon", icon: "♨",
    text: "Deal 14 damage. Apply 1 Vulnerable.", fx: { dmg: 14, vuln: 1 },
    upText: "Deal 19 damage. Apply 2 Vulnerable.", up: { dmg: 19, vuln: 2 } },
  obsidian_wall: { name: "Obsidian Wall", cost: 2, type: "skill", rarity: "uncommon", icon: "⬛",
    text: "Gain 14 Block.", fx: { block: 14 },
    upText: "Gain 19 Block.", up: { block: 19 } },
  furnace_heart: { name: "Furnace Heart", cost: 1, type: "power", rarity: "uncommon", icon: "♥",
    text: "Power: gain 2 Strength.", fx: { str: 2 },
    upText: "Power: gain 3 Strength.", up: { str: 3 } },
  thorn_mantle: { name: "Thorn Mantle", cost: 1, type: "power", rarity: "uncommon", icon: "❀",
    text: "Power: gain 3 Thorns. Gain 5 Block.", fx: { thorns: 3, block: 5 },
    upText: "Power: gain 5 Thorns. Gain 7 Block.", up: { thorns: 5, block: 7 } },
  blood_pact: { name: "Blood Pact", cost: 0, type: "skill", rarity: "uncommon", icon: "♦",
    text: "Lose 3 HP. Gain 2 Energy. Draw 1.", fx: { loseHp: 3, energy: 2, draw: 1 },
    upText: "Lose 2 HP. Gain 2 Energy. Draw 2.", up: { loseHp: 2, energy: 2, draw: 2 } },
  pyre_wave: { name: "Pyre Wave", cost: 2, type: "attack", rarity: "uncommon", icon: "≪",
    text: "Deal 9 damage to ALL. Apply 2 Weak to ALL.", fx: { dmg: 9, weak: 2, all: true },
    upText: "Deal 12 damage to ALL. Apply 3 Weak to ALL.", up: { dmg: 12, weak: 3, all: true } },
  second_wind: { name: "Second Wind", cost: 1, type: "skill", rarity: "uncommon", icon: "✚",
    text: "Heal 6 HP. Exhaust.", fx: { heal: 6, exhaust: true },
    upText: "Heal 10 HP. Exhaust.", up: { heal: 10, exhaust: true } },

  meteorfall: { name: "Meteorfall", cost: 3, type: "attack", rarity: "rare", icon: "★",
    text: "Deal 26 damage. Exhaust.", fx: { dmg: 26, exhaust: true },
    upText: "Deal 34 damage. Exhaust.", up: { dmg: 34, exhaust: true } },
  phoenix_form: { name: "Phoenix Form", cost: 2, type: "power", rarity: "rare", icon: "♆",
    text: "Power: gain 4 Strength, 8 Block, heal 4.", fx: { str: 4, block: 8, heal: 4 },
    upText: "Power: gain 6 Strength, 12 Block, heal 6.", up: { str: 6, block: 12, heal: 6 } },
  plague_bloom: { name: "Plague Bloom", cost: 2, type: "skill", rarity: "rare", icon: "☣",
    text: "Apply 7 Poison and 2 Vulnerable to ALL.", fx: { poison: 7, vuln: 2, all: true },
    upText: "Apply 10 Poison and 3 Vulnerable to ALL.", up: { poison: 10, vuln: 3, all: true } },
  storm_of_blades: { name: "Storm of Blades", cost: 2, type: "attack", rarity: "rare", icon: "✂",
    text: "Deal 3 damage 4 times.", fx: { dmg: 3, hits: 4 },
    upText: "Deal 4 damage 4 times.", up: { dmg: 4, hits: 4 } },
};

export const STARTER_DECK = [
  "ember_slash", "ember_slash", "ember_slash", "ember_slash", "ember_slash",
  "ash_guard", "ash_guard", "ash_guard", "ash_guard",
  "kindle",
];

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== "starter");

export function cardView(inst) {
  const def = CARDS[inst.id];
  return {
    ...def,
    name: def.name + (inst.up ? "+" : ""),
    text: inst.up ? def.upText : def.text,
    fx: inst.up ? def.up : def.fx,
    up: !!inst.up,
  };
}

export function rollRewardCards(rng, count = 3) {
  const weighted = [];
  for (const id of REWARD_POOL) {
    const w = CARDS[id].rarity === "rare" ? 1 : CARDS[id].rarity === "uncommon" ? 3 : 6;
    for (let i = 0; i < w; i++) weighted.push(id);
  }
  const chosen = [];
  while (chosen.length < count) {
    const id = rng.pick(weighted);
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen;
}

export function cardPrice(id) {
  return { common: 45, uncommon: 75, rare: 130, starter: 35 }[CARDS[id].rarity];
}
