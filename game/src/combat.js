// Turn-based card combat: energy, draw/discard/exhaust piles, block,
// status effects (Vulnerable / Weak / Poison / Strength / Thorns) and
// telegraphed enemy intents. Pure state transitions; render.js draws it.
import { CONFIG } from "./config.js";
import { cardView } from "./cards.js";
import { spawnEnemy } from "./enemies.js";

export function startCombat(run, rng, enemyIds, floor) {
  const combat = {
    enemies: enemyIds.map((id) => spawnEnemy(rng, id, Math.max(0, floor - 2))),
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: CONFIG.energyPerTurn, turn: 1,
    block: 0, str: 0, weak: 0, vuln: 0, thorns: 0,
    powers: [], selected: -1, log: [], floaters: [], shakeId: null,
    over: false, won: false,
  };
  // Relic hooks that fire at combat start.
  if (run.relics.includes("ember_locket")) combat.block += 8;
  if (run.relics.includes("war_banner")) combat.str += 1;
  if (run.relics.includes("thorn_crown")) combat.thorns += 2;
  if (run.relics.includes("storm_battery")) combat.energy += 1;
  drawCards(run, combat, rng, CONFIG.drawPerTurn + (run.relics.includes("swift_boots") ? 2 : 0));
  log(combat, `Turn 1 — ${combat.enemies.map((e) => e.name).join(" & ")} block${combat.enemies.length > 1 ? "" : "s"} the way!`);
  return combat;
}

export function log(combat, text) {
  combat.log.push(text);
  if (combat.log.length > 5) combat.log.shift();
}

export function drawCards(run, combat, rng, n) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= CONFIG.handLimit) return;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      log(combat, "Discard pile reshuffled into the deck.");
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

function dealDamage(combat, target, raw, sourceName) {
  const absorbed = Math.min(target.block, raw);
  target.block -= absorbed;
  const dealt = raw - absorbed;
  target.hp -= dealt;
  combat.floaters.push({ target: target.name, text: dealt > 0 ? `-${dealt}` : "BLOCKED", kind: dealt > 0 ? "dmg" : "block" });
  combat.shakeId = target.name;
  if (dealt > 0) log(combat, `${sourceName} hits ${target.name} for ${dealt}.`);
  return dealt;
}

export function cardNeedsTarget(view) {
  const fx = view.fx;
  return !fx.all && (fx.dmg || fx.vuln || fx.weak || fx.poison);
}

export function canPlay(combat, index) {
  const inst = combat.hand[index];
  return !!inst && cardView(inst).cost <= combat.energy && !combat.over;
}

export function playCard(run, combat, rng, index, targetIdx = -1) {
  const inst = combat.hand[index];
  if (!inst || !canPlay(combat, index)) return false;
  const view = cardView(inst);
  const fx = view.fx;
  const alive = combat.enemies.filter((e) => e.hp > 0);
  let targets = [];
  if (fx.all) targets = alive;
  else if (cardNeedsTarget(view)) {
    const t = targetIdx >= 0 ? combat.enemies[targetIdx] : alive[0];
    if (!t || t.hp <= 0) return false;
    targets = [t];
  }

  combat.energy -= view.cost;
  combat.hand.splice(index, 1);
  combat.selected = -1;
  if (fx.exhaust || view.type === "power") combat.exhaustPile.push(inst);
  else combat.discardPile.push(inst);
  if (view.type === "power") combat.powers.push(view.name);

  if (fx.loseHp) { run.hp = Math.max(1, run.hp - fx.loseHp); log(combat, `${view.name}: lose ${fx.loseHp} HP.`); }
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); combat.floaters.push({ target: "player", text: `+${fx.heal} HP`, kind: "heal" }); }
  if (fx.block) { combat.block += fx.block; combat.floaters.push({ target: "player", text: `+${fx.block} Block`, kind: "block" }); }
  if (fx.str) combat.str += fx.str;
  if (fx.thorns) combat.thorns += fx.thorns;
  if (fx.energy) combat.energy += fx.energy;

  for (const target of targets) {
    if (fx.vuln) target.vuln += fx.vuln;
    if (fx.weak) target.weak += fx.weak;
    if (fx.poison) target.poison += fx.poison;
    if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && target.hp > 0; h++) {
        let raw = fx.dmg + combat.str;
        if (combat.weak > 0) raw = Math.floor(raw * 0.75);
        if (target.vuln > 0) raw = Math.floor(raw * 1.5);
        dealDamage(combat, target, Math.max(0, raw), view.name);
      }
    }
  }
  if (fx.draw) drawCards(run, combat, rng, fx.draw);
  checkEnd(run, combat);
  return true;
}

export function intentOf(enemy) {
  const move = enemy.pattern[enemy.intentIdx % enemy.pattern.length];
  if (move.kind === "attack") {
    let n = move.n + enemy.str;
    if (enemy.weak > 0) n = Math.floor(n * 0.75);
    return { ...move, shown: n };
  }
  return { ...move, shown: move.n || 0 };
}

export function intentText(enemy) {
  const move = intentOf(enemy);
  switch (move.kind) {
    case "attack": return `⚔ ${move.label}: ${move.shown}${move.hits ? ` × ${move.hits}` : ""}`;
    case "defend": return `🛡 ${move.label}: +${move.shown} Block`;
    case "buff": return `▲ ${move.label}: +${move.str} Strength`;
    case "debuff": return `☠ ${move.label}: ${[move.weak && `Weak ${move.weak}`, move.vuln && `Vulnerable ${move.vuln}`].filter(Boolean).join(", ")}`;
    case "poison": return `☣ ${move.label}: Poison ${move.shown}`;
    default: return move.label;
  }
}

function hurtPlayer(run, combat, raw, sourceName) {
  let amount = raw;
  if (combat.vuln > 0) amount = Math.floor(amount * 1.5);
  const absorbed = Math.min(combat.block, amount);
  combat.block -= absorbed;
  const dealt = amount - absorbed;
  run.hp -= dealt;
  combat.floaters.push({ target: "player", text: dealt > 0 ? `-${dealt}` : "BLOCKED", kind: dealt > 0 ? "hurt" : "block" });
  log(combat, dealt > 0 ? `${sourceName} hits you for ${dealt}.` : `${sourceName} is fully blocked!`);
  return dealt;
}

export function endTurn(run, combat, rng) {
  if (combat.over) return;
  combat.selected = -1;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];

  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      combat.floaters.push({ target: enemy.name, text: `☣ -${enemy.poison}`, kind: "poison" });
      log(combat, `Poison burns ${enemy.name} for ${enemy.poison}.`);
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) continue;
    }
    enemy.block = 0;
    const move = intentOf(enemy);
    if (move.kind === "attack") {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        hurtPlayer(run, combat, move.shown, enemy.name);
        if (combat.thorns > 0 && enemy.hp > 0) dealDamage(combat, enemy, combat.thorns, "Thorns");
        if (run.hp <= 0) break;
      }
    } else if (move.kind === "defend") {
      enemy.block += move.shown;
      log(combat, `${enemy.name} gains ${move.shown} Block.`);
    } else if (move.kind === "buff") {
      enemy.str += move.str;
      log(combat, `${enemy.name} gains ${move.str} Strength!`);
    } else if (move.kind === "debuff") {
      if (move.weak) combat.weak += move.weak;
      if (move.vuln) combat.vuln += move.vuln;
      log(combat, `${enemy.name} curses you: ${move.label}.`);
    } else if (move.kind === "poison") {
      hurtPlayer(run, combat, move.shown, `${enemy.name}'s venom`);
    }
    enemy.intentIdx += 1;
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (run.hp <= 0) break;
  }

  if (checkEnd(run, combat)) return;
  combat.turn += 1;
  combat.energy = CONFIG.energyPerTurn;
  combat.block = 0;
  if (combat.weak > 0) combat.weak -= 1;
  if (combat.vuln > 0) combat.vuln -= 1;
  drawCards(run, combat, rng, CONFIG.drawPerTurn);
  log(combat, `Turn ${combat.turn} — your move.`);
}

export function checkEnd(run, combat) {
  if (run.hp <= 0) { combat.over = true; combat.won = false; return true; }
  if (combat.enemies.every((e) => e.hp <= 0)) { combat.over = true; combat.won = true; return true; }
  return false;
}
