// Enemy roster and relics. An enemy's `pattern` is its intent script: the
// next move is always shown above it, so every turn is a planning puzzle.
export const ENEMIES = {
  cinder_imp: { name: "Cinder Imp", hp: [19, 25], glyph: "♨", hue: 18,
    desc: "Quick, spiteful, flammable.",
    pattern: [
      { kind: "attack", n: 6, label: "Scratch" },
      { kind: "attack", n: 5, hits: 2, label: "Double Scratch" },
      { kind: "buff", str: 2, label: "Stoke" },
    ] },
  ash_hound: { name: "Ash Hound", hp: [24, 31], glyph: "♞", hue: 32,
    desc: "It smells fear and old smoke.",
    pattern: [
      { kind: "attack", n: 8, label: "Lunge" },
      { kind: "debuff", weak: 2, label: "Growl" },
      { kind: "attack", n: 10, label: "Maul" },
    ] },
  slag_golem: { name: "Slag Golem", hp: [31, 38], glyph: "⬢", hue: 210,
    desc: "Slow as cooling lava, just as hard.",
    pattern: [
      { kind: "defend", n: 12, label: "Harden" },
      { kind: "attack", n: 11, label: "Slam" },
      { kind: "attack", n: 8, label: "Backhand" },
      { kind: "defend", n: 8, label: "Harden" },
    ] },
  hex_weaver: { name: "Hex Weaver", hp: [26, 33], glyph: "☽", hue: 275,
    desc: "She knits curses from your shadow.",
    pattern: [
      { kind: "debuff", vuln: 2, label: "Unravel" },
      { kind: "attack", n: 8, label: "Needle" },
      { kind: "poison", n: 4, label: "Venom Thread" },
      { kind: "attack", n: 9, label: "Shears" },
    ] },
  bell_wraith: { name: "Bell Wraith", hp: [31, 38], glyph: "♫", hue: 170,
    desc: "Every toll is a promise.",
    pattern: [
      { kind: "attack", n: 6, hits: 3, label: "Triple Toll" },
      { kind: "defend", n: 10, label: "Shroud" },
      { kind: "buff", str: 3, label: "Resonance" },
    ] },
  magma_brute: { name: "Magma Brute", hp: [52, 62], glyph: "♜", hue: 8,
    desc: "Elite. Its fists are weather events.",
    pattern: [
      { kind: "attack", n: 14, label: "Crater Fist" },
      { kind: "defend", n: 14, label: "Crust Over" },
      { kind: "attack", n: 10, hits: 2, label: "Twin Eruption" },
      { kind: "buff", str: 3, label: "Overheat" },
    ] },
  thorn_matriarch: { name: "Thorn Matriarch", hp: [56, 66], glyph: "❀", hue: 130,
    desc: "Elite. The garden fights back.",
    pattern: [
      { kind: "poison", n: 5, label: "Spore Burst" },
      { kind: "attack", n: 12, label: "Lash" },
      { kind: "debuff", weak: 2, vuln: 1, label: "Wither" },
      { kind: "attack", n: 9, hits: 2, label: "Briar Flurry" },
    ] },
  ashen_warden: { name: "THE ASHEN WARDEN", hp: [122, 122], glyph: "♛", hue: 0,
    desc: "Boss. Keeper of the spire's last ember.",
    pattern: [
      { kind: "attack", n: 12, label: "Warden's Verdict" },
      { kind: "defend", n: 18, label: "Ashen Aegis" },
      { kind: "attack", n: 8, hits: 3, label: "Ember Rain" },
      { kind: "debuff", weak: 2, vuln: 2, label: "Sentence" },
      { kind: "buff", str: 4, label: "Kindle the Crown" },
      { kind: "attack", n: 19, label: "FALL OF EMBERS" },
    ] },
};

export const RELICS = {
  ember_locket: { name: "Ember Locket", icon: "♥", text: "Start each combat with 8 Block." },
  swift_boots: { name: "Swift Boots", icon: "»", text: "Draw 2 extra cards on turn 1." },
  war_banner: { name: "War Banner", icon: "⚑", text: "Start each combat with 1 Strength." },
  blood_chalice: { name: "Blood Chalice", icon: "♦", text: "Heal 6 HP after every victory." },
  golden_idol: { name: "Golden Idol", icon: "◉", text: "Enemies drop 50% more gold." },
  iron_heart: { name: "Iron Heart", icon: "⬢", text: "+12 Max HP. Heal 12 now." },
  storm_battery: { name: "Storm Battery", icon: "⚡", text: "+1 Energy on turn 1 of each combat." },
  thorn_crown: { name: "Thorn Crown", icon: "♛", text: "Start each combat with 2 Thorns." },
};

export function spawnEnemy(rng, id, floorScale = 0) {
  const def = ENEMIES[id];
  const hp = rng.int(def.hp[0], def.hp[1]) + floorScale * 2;
  return {
    id, name: def.name, glyph: def.glyph, hue: def.hue, desc: def.desc,
    hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, poison: 0,
    pattern: def.pattern, intentIdx: rng.int(0, def.pattern.length - 1),
  };
}

export function encounterFor(rng, nodeType, floor) {
  if (nodeType === "boss") return ["ashen_warden"];
  if (nodeType === "elite") return [rng.pick(["magma_brute", "thorn_matriarch"])];
  const early = ["cinder_imp", "ash_hound", "hex_weaver"];
  const late = ["cinder_imp", "ash_hound", "slag_golem", "hex_weaver", "bell_wraith"];
  const pool = floor <= 2 ? early : late;
  const count = floor <= 2 ? rng.pick([1, 1, 2]) : floor <= 5 ? rng.pick([1, 2, 2]) : rng.pick([2, 2, 3]);
  return Array.from({ length: count }, () => rng.pick(pool));
}
