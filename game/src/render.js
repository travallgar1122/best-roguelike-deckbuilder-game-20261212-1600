// All screens as HTML strings: start, branching map, card combat, reward,
// rest, shop, event, victory and defeat. main.js owns state and input;
// this file only turns state into a legible 1280x800 stage.
import { CONFIG, NODE_META } from "./config.js";
import { cardView, CARDS } from "./cards.js";
import { RELICS } from "./enemies.js";
import { intentText, canPlay } from "./combat.js";
import { reachableIds } from "./map.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function hpBar(hp, maxHp, cls = "") {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${Math.max(0, hp)} / ${maxHp}</span></div>`;
}

export function cardHtml(inst, opts = {}) {
  const v = cardView(inst);
  const classes = ["card", `type-${v.type}`, `rarity-${v.rarity}`, opts.cls || "",
    opts.unplayable ? "unplayable" : "", opts.selected ? "selected" : ""].join(" ");
  const style = opts.style ? ` style="${opts.style}"` : "";
  const action = opts.action ? ` data-action="${opts.action}" data-index="${opts.index}"` : "";
  return `<div class="${classes}"${style}${action} title="${esc(v.name)} — ${esc(v.text)}">
    <div class="card-cost">${v.cost}</div>
    <div class="card-name">${esc(v.name)}</div>
    <div class="card-art"><span>${v.icon}</span></div>
    <div class="card-type">${v.type.toUpperCase()} · ${v.rarity.toUpperCase()}</div>
    <div class="card-text">${esc(v.text)}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ""}
  </div>`;
}

function relicChips(run) {
  if (!run.relics.length) return `<span class="relic-none">no relics yet</span>`;
  return run.relics.map((id) =>
    `<span class="relic-chip" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].icon} ${esc(RELICS[id].name)}</span>`).join("");
}

export function hudHtml(state) {
  const run = state.run;
  const floor = run.currentNodeId ? Number(run.currentNodeId.split("-")[0].slice(1)) + 1 : 0;
  return `<header class="hud">
    <div class="hud-title">🔥 ${CONFIG.title}</div>
    <div class="hud-stat">♥ <b>${Math.max(0, run.hp)}/${run.maxHp}</b></div>
    <div class="hud-stat gold">◉ <b>${run.gold}</b> gold</div>
    <div class="hud-stat">Floor <b>${floor || "—"}/9</b></div>
    <button class="hud-btn" data-action="deck">🂠 Deck ${run.deck.length}</button>
    <div class="hud-relics">${relicChips(run)}</div>
    <button class="hud-btn" data-action="help">? Help</button>
    <button class="hud-btn" data-action="mute">${state.muted ? "🔇" : "🔊"} M</button>
  </header>`;
}

function mapSvg(state, interactive) {
  const run = state.run;
  const W = 760, H = 600;
  const pos = (n) => [n.x * W, H - 44 - (n.row / (CONFIG.mapRows - 1)) * (H - 96)];
  const reach = interactive ? reachableIds(run) : [];
  let edges = "";
  for (const row of run.map) for (const n of row) for (const nextId of n.next) {
    const target = run.map.flat().find((m) => m.id === nextId);
    const [x1, y1] = pos(n), [x2, y2] = pos(target);
    const travelled = run.visited.includes(n.id) && run.visited.includes(nextId);
    edges += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="edge${travelled ? " travelled" : ""}"/>`;
  }
  let nodes = "";
  for (const row of run.map) for (const n of row) {
    const [x, y] = pos(n);
    const meta = NODE_META[n.type];
    const cls = ["map-node", n.type,
      run.visited.includes(n.id) ? "visited" : "",
      run.currentNodeId === n.id ? "current" : "",
      reach.includes(n.id) ? "reachable" : ""].join(" ");
    const action = interactive && reach.includes(n.id) ? ` data-action="node" data-id="${n.id}"` : "";
    nodes += `<div class="${cls}" style="left:${x}px;top:${y}px;--node:${meta.color}"${action}
      title="Floor ${n.row + 1} — ${meta.label}"><span class="node-icon">${meta.icon}</span>
      <span class="node-label">${meta.label}</span></div>`;
  }
  return `<div class="map-board" style="width:${W}px;height:${H}px">
    <svg width="${W}" height="${H}">${edges}</svg>${nodes}
    <div class="map-floor-label top">♛ Floor 9 — THE ASHEN WARDEN</div>
    <div class="map-floor-label bottom">Floor 1 — the climb begins</div>
  </div>`;
}

export function startScreen(state) {
  const run = state.run;
  const starter = run.deck.slice(0, 10).map((c, i) =>
    cardHtml(c, { cls: "mini", style: `transform:rotate(${(i - 4.5) * 2.2}deg) translateY(${Math.abs(i - 4.5) * 2}px)` })).join("");
  return `<section class="screen start-screen">
    <div class="start-left">
      <div class="kicker">A ROGUELIKE DECKBUILDER</div>
      <h1>EMBERFALL<br><span>DECK</span></h1>
      <div class="subtitle">— ${CONFIG.subtitle} —</div>
      <p class="pitch">Climb nine branching floors. Read every enemy's intent,
      spend <b>3 Energy</b> a turn, and grow a deck of ember, venom and thorns
      until you face <b>The Ashen Warden</b>.</p>
      <div class="howto">
        <div>🗺 <b>Pick a path</b> — battle, elite, rest, shop, event</div>
        <div>🂠 <b>Play cards</b> — click a card, click its target</div>
        <div>⚔ <b>Read intents</b> — block the hits that matter</div>
        <div>♥ <b>HP persists</b> — every floor costs something</div>
      </div>
      <button class="big-btn" data-action="begin">▶ &nbsp;BEGIN THE CLIMB</button>
      <div class="seed-line">Seed ${state.seed} · HP ${run.hp}/${run.maxHp} · ${run.gold} gold · deck of ${run.deck.length}</div>
    </div>
    <div class="start-right">
      <div class="map-caption">THE ASHEN SPIRE — choose your road</div>
      <div class="start-map">${mapSvg(state, false)}</div>
    </div>
    <div class="start-deck"><div class="deck-caption">YOUR STARTING DECK</div><div class="mini-row">${starter}</div></div>
  </section>`;
}

export function mapScreen(state) {
  const run = state.run;
  return `<section class="screen map-screen">
    ${hudHtml(state)}
    <div class="map-main">
      <div class="map-side">
        <h2>Choose your road</h2>
        <p>${run.currentNodeId ? "The spire narrows above you. Pick the next room." : "Three doors smoulder at the spire's foot. Pick one."}</p>
        <div class="legend">${Object.entries(NODE_META).map(([k, m]) =>
          `<div><span style="color:${m.color}">${m.icon}</span> ${m.label}${k === "elite" ? " — relic reward" : k === "rest" ? " — heal or upgrade" : k === "boss" ? " — end the run" : ""}</div>`).join("")}
        </div>
        <div class="side-stats">
          <div>♥ HP <b>${run.hp}/${run.maxHp}</b></div>
          <div>◉ Gold <b>${run.gold}</b></div>
          <div>🂠 Deck <b>${run.deck.length} cards</b></div>
          <div>⚔ Victories <b>${run.kills}</b></div>
        </div>
        ${state.message ? `<div class="message">${esc(state.message)}</div>` : ""}
      </div>
      ${mapSvg(state, true)}
    </div>
  </section>`;
}

function statusChips(unit, isPlayer = false) {
  const chips = [];
  if (unit.block > 0) chips.push(`<span class="chip block">🛡 ${unit.block}</span>`);
  if (unit.str > 0) chips.push(`<span class="chip str">▲ ${unit.str} Str</span>`);
  if (unit.vuln > 0) chips.push(`<span class="chip vuln">◎ ${unit.vuln} Vuln</span>`);
  if (unit.weak > 0) chips.push(`<span class="chip weak">≋ ${unit.weak} Weak</span>`);
  if (!isPlayer && unit.poison > 0) chips.push(`<span class="chip poison">☣ ${unit.poison} Poison</span>`);
  if (isPlayer && unit.thorns > 0) chips.push(`<span class="chip thorns">❀ ${unit.thorns} Thorns</span>`);
  return chips.length ? `<div class="chips">${chips.join("")}</div>` : "";
}

function enemyHtml(state, enemy, index) {
  const combat = state.combat;
  const dead = enemy.hp <= 0;
  const targetable = combat.selected >= 0 && !dead;
  const floaters = combat.floaters.filter((f) => f.target === enemy.name)
    .map((f, i) => `<div class="floater ${f.kind}" style="left:${38 + i * 16}%">${esc(f.text)}</div>`).join("");
  return `<div class="enemy${dead ? " dead" : ""}${targetable ? " targetable" : ""}${combat.shakeId === enemy.name ? " shake" : ""}"
      data-action="enemy" data-index="${index}">
    ${dead ? `<div class="intent dead-intent">✕ DEFEATED</div>` : `<div class="intent">${esc(intentText(enemy))}</div>`}
    <div class="enemy-art" style="--hue:${enemy.hue}"><span class="enemy-glyph">${enemy.glyph}</span>
      <span class="enemy-eye left"></span><span class="enemy-eye right"></span>${floaters}</div>
    <div class="enemy-name">${esc(enemy.name)}</div>
    ${hpBar(enemy.hp, enemy.maxHp, "enemy-hp")}
    ${statusChips(enemy)}
  </div>`;
}

export function combatScreen(state) {
  const { run, combat } = state;
  const hand = combat.hand.map((inst, i) => {
    const mid = (combat.hand.length - 1) / 2;
    return cardHtml(inst, {
      action: "card", index: i, key: i + 1,
      unplayable: !canPlay(combat, i),
      selected: combat.selected === i,
      style: `transform:rotate(${(i - mid) * 3.4}deg) translateY(${Math.abs(i - mid) * 7}px);z-index:${i + 1}`,
    });
  }).join("");
  const playerFloaters = combat.floaters.filter((f) => f.target === "player")
    .map((f, i) => `<div class="floater ${f.kind}" style="left:${30 + i * 18}%">${esc(f.text)}</div>`).join("");
  const energyOrbs = Array.from({ length: Math.max(3, combat.energy) }, (_, i) =>
    `<span class="orb${i < combat.energy ? " full" : ""}">◆</span>`).join("");
  return `<section class="screen combat-screen">
    ${hudHtml(state)}
    <div class="arena">
      <div class="player-side">
        <div class="player-art">♟${playerFloaters}</div>
        <div class="player-name">${CONFIG.playerName}</div>
        ${hpBar(run.hp, run.maxHp, "player-hp")}
        ${statusChips(combat, true)}
        ${combat.powers.length ? `<div class="powers">Powers: ${combat.powers.map(esc).join(", ")}</div>` : ""}
        <div class="energy-box"><div class="energy-num">${combat.energy}</div>
          <div><div class="energy-label">ENERGY</div><div class="orbs">${energyOrbs}</div></div></div>
        <div class="piles">
          <div class="pile">🂠<b>${combat.drawPile.length}</b><span>Draw</span></div>
          <div class="pile">🗑<b>${combat.discardPile.length}</b><span>Discard</span></div>
          <div class="pile">✕<b>${combat.exhaustPile.length}</b><span>Exhaust</span></div>
        </div>
      </div>
      <div class="enemy-row">${combat.enemies.map((e, i) => enemyHtml(state, e, i)).join("")}</div>
      <div class="combat-side">
        <div class="turn-badge">TURN ${combat.turn}</div>
        <button class="end-turn" data-action="end-turn">END TURN ⏭<span>key E</span></button>
        <div class="combat-hint">${combat.selected >= 0 ? "Now click an enemy target 🎯" : "Click a card to play it.<br>Keys 1–9 play cards."}</div>
        <div class="combat-log">${combat.log.map((l) => `<div>${esc(l)}</div>`).join("")}</div>
      </div>
    </div>
    <div class="hand">${hand || `<div class="empty-hand">No cards in hand — end your turn.</div>`}</div>
  </section>`;
}

export function rewardScreen(state) {
  const { run, reward } = state;
  const cards = reward.cards.map((id, i) =>
    cardHtml({ id, up: false }, { cls: "big", action: "reward-card", index: i })).join("");
  return `<section class="screen reward-screen">
    ${hudHtml(state)}
    <div class="banner ${reward.boss ? "boss-banner" : ""}">${reward.boss ? "♛ THE WARDEN FALLS ♛" : "⚔ VICTORY ⚔"}</div>
    <div class="reward-sub">Spoils: <b class="gold">◉ +${reward.gold} gold</b>
      ${reward.relic ? ` · Relic claimed: <b>${RELICS[reward.relic].icon} ${esc(RELICS[reward.relic].name)}</b> — ${esc(RELICS[reward.relic].text)}` : ""}
      · HP ${run.hp}/${run.maxHp}</div>
    <h2 class="choose-title">Choose 1 card to add to your deck</h2>
    <div class="reward-row">${cards}</div>
    <button class="ghost-btn" data-action="reward-skip">Skip — keep the deck lean</button>
    <div class="reward-runline">Run so far: ${run.kills} victories · deck of ${run.deck.length} cards ·
      ${run.relics.length} relics · floor ${run.floorReached}/9${reward.boss ? " · the spire is yours" : ""}</div>
  </section>`;
}

export function restScreen(state) {
  const run = state.run;
  const heal = Math.floor(run.maxHp * CONFIG.restHealFraction);
  const upgradable = run.deck.map((c, i) => ({ c, i })).filter(({ c }) => !c.up);
  return `<section class="screen panel-screen">
    ${hudHtml(state)}
    <div class="panel">
      <div class="panel-icon">✚</div>
      <h2>A quiet landing</h2>
      <p>Embers bank low. Rest, or hone one card by firelight.</p>
      <div class="panel-choices">
        <button class="choice-btn" data-action="rest-heal">♥ Rest — heal ${heal} HP<span>${run.hp}/${run.maxHp} → ${Math.min(run.maxHp, run.hp + heal)}/${run.maxHp}</span></button>
      </div>
      <h3>…or upgrade a card</h3>
      <div class="upgrade-row">${upgradable.slice(0, 10).map(({ c, i }) =>
        cardHtml(c, { cls: "mini", action: "rest-upgrade", index: i })).join("") || "<p>Every card is already upgraded.</p>"}</div>
    </div>
  </section>`;
}

export function shopScreen(state) {
  const { run, shop } = state;
  const items = shop.cards.map((item, i) => `
    <div class="shop-item${item.sold ? " sold" : ""}">
      ${cardHtml({ id: item.id, up: false }, { cls: "shop-card", action: item.sold ? "" : "shop-buy", index: i })}
      <div class="price ${run.gold < item.price ? "cant" : ""}">${item.sold ? "SOLD" : `◉ ${item.price}`}</div>
    </div>`).join("");
  const relicItem = shop.relic ? `
    <div class="shop-item${shop.relic.sold ? " sold" : ""}">
      <div class="relic-card" ${shop.relic.sold ? "" : `data-action="shop-relic"`}>
        <div class="relic-big-icon">${RELICS[shop.relic.id].icon}</div>
        <div class="card-name">${esc(RELICS[shop.relic.id].name)}</div>
        <div class="card-type">RELIC</div>
        <div class="card-text">${esc(RELICS[shop.relic.id].text)}</div>
      </div>
      <div class="price ${run.gold < shop.relic.price ? "cant" : ""}">${shop.relic.sold ? "SOLD" : `◉ ${shop.relic.price}`}</div>
    </div>` : "";
  return `<section class="screen panel-screen">
    ${hudHtml(state)}
    <div class="panel wide">
      <div class="panel-icon">◉</div>
      <h2>The Cinder Market</h2>
      <p>“No refunds, climber.” You carry <b class="gold">◉ ${run.gold} gold</b>. Click to buy.</p>
      <div class="shop-row">${items}${relicItem}</div>
      <div class="panel-choices">
        <button class="choice-btn" data-action="shop-remove" ${run.gold < CONFIG.shopRemovePrice || shop.removed ? "disabled" : ""}>
          ✕ Remove a card — ◉ ${CONFIG.shopRemovePrice}<span>${shop.removed ? "Already used this visit" : "Thins the deck, sharpens every draw"}</span></button>
        <button class="choice-btn" data-action="leave">➜ Leave the market<span>Back to the map</span></button>
      </div>
      ${state.message ? `<div class="message">${esc(state.message)}</div>` : ""}
    </div>
  </section>`;
}

export function removeScreen(state) {
  const run = state.run;
  return `<section class="screen panel-screen">
    ${hudHtml(state)}
    <div class="panel wide">
      <h2>Choose a card to remove</h2>
      <p>It burns away for good. (◉ ${CONFIG.shopRemovePrice} already paid on removal.)</p>
      <div class="upgrade-row wrap">${run.deck.map((c, i) =>
        cardHtml(c, { cls: "mini", action: "remove-card", index: i })).join("")}</div>
      <button class="ghost-btn" data-action="shop-back">← Back</button>
    </div>
  </section>`;
}

export function eventScreen(state) {
  const ev = state.event;
  return `<section class="screen panel-screen">
    ${hudHtml(state)}
    <div class="panel">
      <div class="panel-icon">?</div>
      <h2>${esc(ev.title)}</h2>
      <p class="event-text">${esc(ev.text)}</p>
      ${ev.result ? `<div class="message">${esc(ev.result)}</div>
        <div class="panel-choices"><button class="choice-btn" data-action="leave">➜ Climb on<span>Back to the map</span></button></div>`
      : `<div class="panel-choices">${ev.choices.map((c, i) =>
          `<button class="choice-btn" data-action="event-choice" data-index="${i}">${esc(c.label)}<span>${esc(c.hint)}</span></button>`).join("")}</div>`}
    </div>
  </section>`;
}

export function endScreen(state) {
  const run = state.run;
  const won = state.screen === "victory";
  return `<section class="screen end-screen ${won ? "won" : "lost"}">
    <div class="end-glyph">${won ? "♛" : "☠"}</div>
    <h1>${won ? "THE SPIRE IS YOURS" : "THE EMBERS CLAIM YOU"}</h1>
    <p class="pitch">${won
      ? "The Ashen Warden kneels. Dawn breaks over a deck you built card by card."
      : `You fell on floor ${run.floorReached} with ${run.deck.length} cards in your deck. The spire keeps the rest.`}</p>
    <div class="end-stats">
      <div><b>${run.kills}</b><span>victories</span></div>
      <div><b>${run.deck.length}</b><span>cards in deck</span></div>
      <div><b>${run.relics.length}</b><span>relics</span></div>
      <div><b>◉ ${run.gold}</b><span>gold</span></div>
      <div><b>${run.hp}/${run.maxHp}</b><span>HP left</span></div>
      <div><b>${state.seed}</b><span>seed</span></div>
    </div>
    <div class="end-relics">${relicChips(run)}</div>
    <button class="big-btn" data-action="restart">↻ &nbsp;NEW RUN</button>
  </section>`;
}

export function overlayHtml(state) {
  if (!state.overlay) return "";
  if (state.overlay === "deck") {
    const counts = {};
    for (const c of state.run.deck) {
      const key = c.id + (c.up ? "+" : "");
      counts[key] = (counts[key] || 0) + 1;
    }
    const rows = Object.entries(counts).sort().map(([key, n]) => {
      const id = key.replace("+", "");
      return `<div class="deck-row">${cardHtml({ id, up: key.endsWith("+") }, { cls: "mini" })}<span class="deck-count">× ${n}</span></div>`;
    }).join("");
    return `<div class="overlay"><div class="overlay-panel">
      <h2>Your deck — ${state.run.deck.length} cards</h2>
      <div class="deck-grid">${rows}</div>
      <button class="ghost-btn" data-action="close-overlay">Close</button></div></div>`;
  }
  return `<div class="overlay"><div class="overlay-panel help-panel">
    <h2>How to play</h2>
    <ul>
      <li><b>Map:</b> click a glowing room. HP, gold and deck persist between floors.</li>
      <li><b>Combat:</b> you have 3 Energy and draw 5 cards each turn. Click a card to play it; single-target cards then ask you to click an enemy.</li>
      <li><b>Intents:</b> the pill above each enemy is its next move — block big hits, race small ones.</li>
      <li><b>Block</b> absorbs damage and resets each turn. <b>Vulnerable</b> +50% damage taken, <b>Weak</b> −25% damage dealt, <b>Poison</b> ticks every enemy turn, <b>Strength</b> adds to every hit.</li>
      <li><b>Rewards:</b> pick 1 of 3 cards after battle; elites also drop a relic. Rest to heal or upgrade; shops sell cards, relics and card removal.</li>
      <li><b>Keys:</b> 1–9 play a card, E ends the turn, M mutes, Esc cancels targeting.</li>
    </ul>
    <button class="ghost-btn" data-action="close-overlay">Close</button></div></div>`;
}

export function renderApp(state) {
  const screens = {
    start: startScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    rest: restScreen, shop: shopScreen, remove: removeScreen, event: eventScreen,
    victory: endScreen, defeat: endScreen,
  };
  return (screens[state.screen] || startScreen)(state) + overlayHtml(state);
}

export { CARDS };
