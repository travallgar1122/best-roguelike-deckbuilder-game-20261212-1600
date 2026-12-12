// EMBERFALL DECK — game state and input. Owns the run (HP, gold, deck,
// relics, map), routes node visits to combat/rest/shop/event screens, and
// hands every state change to render.js. Keyboard + mouse, fully offline.
import { CONFIG } from "./config.js";
import { makeRng, seedFromUrl } from "./random.js";
import { STARTER_DECK, rollRewardCards, cardPrice, cardView, CARDS } from "./cards.js";
import { RELICS, encounterFor } from "./enemies.js";
import { generateMap, nodeById, reachableIds } from "./map.js";
import { startCombat, playCard, endTurn, cardNeedsTarget } from "./combat.js";
import { renderApp } from "./render.js";
import { sfx, toggleMute, isMuted, startAmbient } from "./audio.js";
import { applyShot } from "./shots.js";

const stage = document.getElementById("stage");
const params = new URLSearchParams(location.search);
const seed = seedFromUrl();
let rng = makeRng(seed);

export const state = {
  screen: "start", seed, muted: false, overlay: null, message: "",
  run: null, combat: null, reward: null, shop: null, event: null, nodeType: null,
};

export function newRun() {
  rng = makeRng(seed);
  state.run = {
    hp: CONFIG.maxHp, maxHp: CONFIG.maxHp, gold: CONFIG.startGold,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], map: generateMap(rng), currentNodeId: null,
    visited: [], kills: 0, floorReached: 1,
  };
  state.combat = null; state.reward = null; state.shop = null; state.event = null;
  state.message = ""; state.overlay = null;
  return state.run;
}

export function draw() {
  stage.innerHTML = renderApp(state);
  fitStage();
}

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener("resize", fitStage);

function gainRelic(id) {
  if (!id || state.run.relics.includes(id)) return null;
  state.run.relics.push(id);
  if (id === "iron_heart") {
    state.run.maxHp += 12;
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + 12);
  }
  return id;
}

function randomRelic() {
  const unowned = Object.keys(RELICS).filter((id) => !state.run.relics.includes(id));
  return unowned.length ? rng.pick(unowned) : null;
}

function enterNode(node) {
  const run = state.run;
  run.currentNodeId = node.id;
  run.visited.push(node.id);
  run.floorReached = Math.max(run.floorReached, node.row + 1);
  state.nodeType = node.type;
  state.message = "";
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    state.combat = startCombat(run, rng, encounterFor(rng, node.type, node.row + 1), node.row + 1);
    state.screen = "combat";
  } else if (node.type === "rest") {
    state.screen = "rest";
  } else if (node.type === "shop") {
    const relicId = randomRelic();
    state.shop = {
      cards: rollRewardCards(rng, 3).map((id) => ({ id, price: cardPrice(id), sold: false })),
      relic: relicId ? { id: relicId, price: 150, sold: false } : null,
      removed: false,
    };
    state.screen = "shop";
  } else if (node.type === "event") {
    state.event = rollEvent();
    state.screen = "event";
  }
  draw();
}

const EVENTS = [
  { title: "The Ember Shrine", text: "A shrine of banked coals whispers your name. Offer blood, or take its warmth?",
    choices: [
      { label: "♥ Offer 8 HP", hint: "Gain a random relic", apply: () => { state.run.hp = Math.max(1, state.run.hp - 8); const r = gainRelic(randomRelic()); return r ? `The coals flare — you claim ${RELICS[r].icon} ${RELICS[r].name}.` : "The shrine is spent; nothing remains to give."; } },
      { label: "✚ Bask in the warmth", hint: "Heal 14 HP", apply: () => { state.run.hp = Math.min(state.run.maxHp, state.run.hp + 14); return "Warmth knits your wounds. +14 HP."; } },
    ] },
  { title: "A Fallen Duelist", text: "Her deck lies scattered, one card still glowing. Her purse is heavy, too.",
    choices: [
      { label: "🂠 Take the glowing card", hint: "Add a random card to your deck", apply: () => { const id = rollRewardCards(rng, 1)[0]; state.run.deck.push({ id, up: false }); return `${CARDS[id].icon} ${CARDS[id].name} joins your deck.`; } },
      { label: "◉ Take the purse", hint: "Gain 60 gold", apply: () => { state.run.gold += 60; return "60 gold, and a moment of silence."; } },
    ] },
  { title: "The Wishing Well of Ash", text: "Coins glint far below. Something glints back.",
    choices: [
      { label: "◉ Toss in 30 gold", hint: "Upgrade a random card", apply: () => {
          if (state.run.gold < 30) return "Your purse is too light. The well ignores you.";
          state.run.gold -= 30;
          const plain = state.run.deck.filter((c) => !c.up);
          if (!plain.length) return "Every card already shines. The well keeps the gold.";
          const c = rng.pick(plain); c.up = true;
          return `${CARDS[c.id].name}+ rises from the ash, reforged.`;
        } },
      { label: "➜ Walk away", hint: "Nothing happens", apply: () => "Some wells are best left unwished." },
    ] },
];

function rollEvent() {
  const ev = rng.pick(EVENTS);
  return { title: ev.title, text: ev.text, choices: ev.choices, result: null };
}

function afterCombat() {
  const run = state.run;
  const combat = state.combat;
  if (!combat.won) {
    state.screen = "defeat";
    sfx.defeat();
    draw();
    return;
  }
  run.kills += 1;
  const isBoss = state.nodeType === "boss";
  const isElite = state.nodeType === "elite";
  let gold = isBoss ? CONFIG.bossGold
    : rng.int(...(isElite ? CONFIG.eliteGold : CONFIG.rewardGold));
  if (run.relics.includes("golden_idol")) gold = Math.floor(gold * 1.5);
  // Ember warmth: a small heal after each victory keeps a good run alive
  // without removing the cost of sloppy turns.
  run.hp = Math.min(run.maxHp, run.hp + 3);
  if (run.relics.includes("blood_chalice")) run.hp = Math.min(run.maxHp, run.hp + 6);
  run.gold += gold;
  const relic = isElite || isBoss ? gainRelic(randomRelic()) : null;
  state.reward = { cards: rollRewardCards(rng, 3), gold, relic, boss: isBoss };
  state.screen = "reward";
  sfx.reward();
  draw();
}

function leaveReward() {
  if (state.reward && state.reward.boss) {
    state.screen = "victory";
    sfx.victory();
  } else {
    state.screen = "map";
    state.message = "Spoils claimed. The road forks again.";
  }
  state.reward = null;
  state.combat = null;
  draw();
}

function tryPlayCard(index) {
  const combat = state.combat;
  if (!combat || combat.over) return;
  const inst = combat.hand[index];
  if (!inst) return;
  const view = cardView(inst);
  if (view.cost > combat.energy) { sfx.click(); return; }
  const alive = combat.enemies.filter((e) => e.hp > 0);
  if (cardNeedsTarget(view) && alive.length > 1) {
    combat.selected = combat.selected === index ? -1 : index;
    sfx.click();
    draw();
    return;
  }
  const before = combat.enemies.map((e) => e.hp);
  if (playCard(state.run, combat, rng, index, combat.enemies.findIndex((e) => e.hp > 0))) {
    sfx.card();
    if (combat.enemies.some((e, i) => e.hp < before[i])) sfx.hit();
    if (combat.over) { draw(); setTimeout(afterCombat, 650); return; }
    draw();
  }
}

function onAction(action, el) {
  const run = state.run;
  startAmbient();
  switch (action) {
    case "begin": sfx.click(); state.screen = "map"; draw(); break;
    case "restart": {
      const url = new URL(location.href);
      url.searchParams.set("seed", String(seed + 1));
      url.searchParams.delete("shot");
      location.href = url.toString();
      break;
    }
    case "mute": state.muted = toggleMute(); draw(); break;
    case "deck": state.overlay = "deck"; draw(); break;
    case "help": state.overlay = "help"; draw(); break;
    case "close-overlay": state.overlay = null; draw(); break;
    case "node": {
      const node = nodeById(run.map, el.dataset.id);
      if (node && reachableIds(run).includes(node.id)) { sfx.click(); enterNode(node); }
      break;
    }
    case "card": tryPlayCard(Number(el.dataset.index)); break;
    case "enemy": {
      const combat = state.combat;
      if (combat && combat.selected >= 0) {
        const index = combat.selected;
        const before = combat.enemies.map((e) => e.hp);
        if (playCard(run, combat, rng, index, Number(el.dataset.index))) {
          sfx.card();
          if (combat.enemies.some((e, i) => e.hp < before[i])) sfx.hit();
          if (combat.over) { draw(); setTimeout(afterCombat, 650); return; }
          draw();
        }
      }
      break;
    }
    case "end-turn": {
      const combat = state.combat;
      if (!combat || combat.over) break;
      const hpBefore = run.hp;
      endTurn(run, combat, rng);
      sfx.endTurn();
      if (run.hp < hpBefore) sfx.hurt(); else sfx.block();
      if (combat.over) { draw(); setTimeout(afterCombat, 750); return; }
      draw();
      break;
    }
    case "reward-card": {
      const id = state.reward.cards[Number(el.dataset.index)];
      run.deck.push({ id, up: false });
      sfx.reward();
      leaveReward();
      break;
    }
    case "reward-skip": leaveReward(); break;
    case "rest-heal": {
      const heal = Math.floor(run.maxHp * CONFIG.restHealFraction);
      run.hp = Math.min(run.maxHp, run.hp + heal);
      state.screen = "map";
      state.message = `You rest and recover ${heal} HP.`;
      sfx.reward();
      draw();
      break;
    }
    case "rest-upgrade": {
      const card = run.deck[Number(el.dataset.index)];
      if (card && !card.up) {
        card.up = true;
        state.screen = "map";
        state.message = `${CARDS[card.id].name}+ reforged by firelight.`;
        sfx.reward();
        draw();
      }
      break;
    }
    case "shop-buy": {
      const item = state.shop.cards[Number(el.dataset.index)];
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price;
        item.sold = true;
        run.deck.push({ id: item.id, up: false });
        state.message = `${CARDS[item.id].name} added to your deck.`;
        sfx.reward();
      } else { state.message = "Not enough gold."; sfx.click(); }
      draw();
      break;
    }
    case "shop-relic": {
      const item = state.shop.relic;
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price;
        item.sold = true;
        gainRelic(item.id);
        state.message = `${RELICS[item.id].name} claimed.`;
        sfx.reward();
      } else { state.message = "Not enough gold."; sfx.click(); }
      draw();
      break;
    }
    case "shop-remove": state.screen = "remove"; draw(); break;
    case "shop-back": state.screen = "shop"; draw(); break;
    case "remove-card": {
      const idx = Number(el.dataset.index);
      if (run.gold >= CONFIG.shopRemovePrice && run.deck[idx]) {
        run.gold -= CONFIG.shopRemovePrice;
        const [gone] = run.deck.splice(idx, 1);
        state.shop.removed = true;
        state.message = `${CARDS[gone.id].name} burns away. Deck: ${run.deck.length} cards.`;
        sfx.hit();
      }
      state.screen = "shop";
      draw();
      break;
    }
    case "event-choice": {
      const choice = state.event.choices[Number(el.dataset.index)];
      state.event.result = choice.apply();
      sfx.reward();
      draw();
      break;
    }
    case "leave":
      state.screen = "map";
      state.message = "";
      draw();
      break;
  }
}

stage.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (el) onAction(el.dataset.action, el);
});

addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "m") { state.muted = toggleMute(); draw(); return; }
  if (state.overlay) { if (key === "escape") { state.overlay = null; draw(); } return; }
  if (state.screen === "start" && (key === "enter" || key === " ")) { onAction("begin", stage); return; }
  if (state.screen !== "combat") return;
  if (key === "escape" && state.combat) { state.combat.selected = -1; draw(); return; }
  if (key === "e") { onAction("end-turn", stage); return; }
  const n = Number(key);
  if (n >= 1 && n <= 9) tryPlayCard(n - 1);
});

newRun();
const shot = params.get("shot");
if (shot) applyShot(state, shot, { rng: () => rng, newRun, enterNode, draw });
else draw();
