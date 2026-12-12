// Screenshot autopilot: ?shot=start|play|end&seed=1 builds a representative
// mid-run state deterministically, so the three dossier screenshots always
// show the real game — title + map + deck, live combat, boss reward.
import { startCombat } from "./combat.js";
import { rollRewardCards } from "./cards.js";

export function applyShot(state, shot, api) {
  const rng = api.rng();
  const run = state.run;

  if (shot === "start") {
    state.screen = "start";
    api.draw();
    return;
  }

  if (shot === "play") {
    // A floor-5 elite fight, two turns in: relics claimed, deck grown,
    // one enemy branded Vulnerable, block up, damage numbers in the air.
    run.hp = 54; run.maxHp = 84; run.gold = 132; run.kills = 4;
    run.relics = ["ember_locket", "war_banner", "swift_boots"];
    run.deck = [
      { id: "ember_slash", up: true }, { id: "ember_slash", up: false },
      { id: "ash_guard", up: true }, { id: "ash_guard", up: false },
      { id: "kindle", up: false }, { id: "magma_cleave", up: false },
      { id: "hex_brand", up: true }, { id: "twin_fangs", up: false },
      { id: "smoke_step", up: false }, { id: "venom_needle", up: false },
      { id: "furnace_heart", up: false }, { id: "cinder_arc", up: true },
      { id: "battle_rhythm", up: false }, { id: "obsidian_wall", up: false },
    ];
    run.currentNodeId = "n4-1";
    run.visited = ["n0-1", "n1-1", "n2-2", "n3-1", "n4-1"];
    run.floorReached = 5;
    state.nodeType = "elite";
    const combat = startCombat(run, rng, ["magma_brute", "hex_weaver"], 5);
    combat.turn = 3;
    combat.energy = 3;
    combat.block = 11;
    combat.str = 2;
    combat.hand = [
      { id: "magma_cleave", up: false }, { id: "twin_fangs", up: false },
      { id: "ash_guard", up: true }, { id: "kindle", up: false },
      { id: "cinder_arc", up: true },
    ];
    combat.drawPile = run.deck.slice(0, 6);
    combat.discardPile = run.deck.slice(6, 9);
    combat.enemies[0].hp = 41; combat.enemies[0].maxHp = 68;
    combat.enemies[0].vuln = 2; combat.enemies[0].poison = 4;
    combat.enemies[0].intentIdx = 0; // Crater Fist 16 — block or bleed
    combat.enemies[1].hp = 27; combat.enemies[1].maxHp = 36;
    combat.enemies[1].weak = 1;
    combat.enemies[1].intentIdx = 2; // Venom Thread
    combat.floaters = [
      { target: "Magma Brute", text: "-21", kind: "dmg" },
      { target: "player", text: "+11 Block", kind: "block" },
    ];
    combat.log = [
      "Hex Brand+ brands Magma Brute: 2 Vulnerable.",
      "Magma Cleave hits Magma Brute for 21.",
      "Turn 3 — the Brute winds up a Crater Fist.",
    ];
    state.combat = combat;
    state.screen = "combat";
    api.draw();
    return;
  }

  if (shot === "end") {
    // The boss is down: victory spoils and the final card choice.
    run.hp = 31; run.maxHp = 84; run.gold = 214; run.kills = 8;
    run.relics = ["ember_locket", "war_banner", "blood_chalice", "iron_heart", "storm_battery"];
    run.deck = Array.from({ length: 17 }, (_, i) => ({ id: "ember_slash", up: i < 5 }));
    run.currentNodeId = "n8-0";
    run.visited = ["n0-1", "n1-1", "n2-2", "n3-1", "n4-1", "n5-1", "n6-2", "n7-0", "n8-0"];
    run.floorReached = 9;
    state.reward = {
      cards: ["meteorfall", "phoenix_form", "storm_of_blades"],
      gold: 120, relic: "thorn_crown", boss: true,
    };
    if (!run.relics.includes("thorn_crown")) run.relics.push("thorn_crown");
    state.screen = "reward";
    api.draw();
    return;
  }

  state.screen = "start";
  api.draw();
}

export { rollRewardCards };
