import { describe, it, expect } from "vitest";
import { Battle } from "../src/features/Battle";
import creaturesData from "../src/data/creatures.json";
import type { Creature } from "../src/types";

const creatures = creaturesData as Creature[];
const sproutle = creatures[0]; // id 1, HP 45, attack 49
const cindrel = creatures[3]; // id 4, HP 39, attack 52
const voltrix = creatures[10]; // id 11, HP 60, attack 90

describe("Battle", () => {
  it("starts with full HP", () => {
    const battle = new Battle(cindrel, sproutle);
    expect(battle.getHp(cindrel.id)).toBe(39);
    expect(battle.getHp(sproutle.id)).toBe(45);
  });

  it("attack reduces the defender's HP", () => {
    const battle = new Battle(cindrel, sproutle);
    battle.attack(cindrel.id, sproutle.id);
    expect(battle.getHp(sproutle.id)).toBe(35); // 52 / 5 = 10 damage
    expect(battle.getHp(cindrel.id)).toBe(39); // the attacker is unharmed
  });

  it("HP never goes below 0", () => {
    const battle = new Battle(voltrix, sproutle);
    battle.attack(voltrix.id, sproutle.id); // 18 damage -> 27
    battle.attack(voltrix.id, sproutle.id); // -> 9
    battle.attack(voltrix.id, sproutle.id); // -> 0, not -9
    expect(battle.getHp(sproutle.id)).toBe(0);
  });

  it("undoLastMove restores the defender's HP", () => {
    const battle = new Battle(cindrel, sproutle);
    battle.attack(cindrel.id, sproutle.id);
    expect(battle.getHp(sproutle.id)).toBe(35);
    battle.undoLastMove();
    expect(battle.getHp(sproutle.id)).toBe(45);
  });

  it("undoLastMove returns the undone move", () => {
    const battle = new Battle(cindrel, sproutle);
    battle.attack(cindrel.id, sproutle.id);
    expect(battle.undoLastMove()).toEqual({
      attackerId: cindrel.id,
      defenderId: sproutle.id,
      damage: 10,
      defenderHpBefore: 45,
    });
  });

  it("undo with no history returns undefined and changes nothing", () => {
    const battle = new Battle(cindrel, sproutle);
    expect(battle.undoLastMove()).toBeUndefined();
    expect(battle.getHp(sproutle.id)).toBe(45);
  });

  it("undoes moves one at a time, latest first", () => {
    const battle = new Battle(voltrix, sproutle);
    battle.attack(voltrix.id, sproutle.id); // 45 -> 27
    battle.attack(voltrix.id, sproutle.id); // 27 -> 9
    battle.undoLastMove();
    expect(battle.getHp(sproutle.id)).toBe(27);
    battle.undoLastMove();
    expect(battle.getHp(sproutle.id)).toBe(45);
  });

  it("lastMove shows the latest move without removing it", () => {
    const battle = new Battle(cindrel, sproutle);
    battle.attack(cindrel.id, sproutle.id);
    expect(battle.lastMove()?.damage).toBe(10);
    expect(battle.lastMove()?.damage).toBe(10); // still there
  });

  it("turnsSinceLastMoveBy counts how many moves ago", () => {
    const battle = new Battle(cindrel, sproutle);
    battle.attack(cindrel.id, sproutle.id);
    battle.attack(sproutle.id, cindrel.id);
    battle.attack(cindrel.id, sproutle.id);
    expect(battle.turnsSinceLastMoveBy(cindrel.id)).toBe(1);
    expect(battle.turnsSinceLastMoveBy(sproutle.id)).toBe(2);
  });

  it("turnsSinceLastMoveBy returns -1 if the creature never attacked", () => {
    const battle = new Battle(cindrel, sproutle);
    battle.attack(cindrel.id, sproutle.id);
    expect(battle.turnsSinceLastMoveBy(sproutle.id)).toBe(-1);
  });

  it("turnsSinceLastMoveBy returns -1 on an empty history", () => {
    const battle = new Battle(cindrel, sproutle);
    expect(battle.turnsSinceLastMoveBy(cindrel.id)).toBe(-1);
  });

  it("turnsSinceLastMoveBy leaves the history unchanged", () => {
    const battle = new Battle(cindrel, sproutle);
    battle.attack(cindrel.id, sproutle.id);
    battle.attack(sproutle.id, cindrel.id);
    battle.attack(cindrel.id, sproutle.id);
    battle.turnsSinceLastMoveBy(sproutle.id);
    // the three moves must still undo in the right order
    expect(battle.undoLastMove()?.attackerId).toBe(cindrel.id);
    expect(battle.undoLastMove()?.attackerId).toBe(sproutle.id);
    expect(battle.undoLastMove()?.attackerId).toBe(cindrel.id);
    expect(battle.undoLastMove()).toBeUndefined();
  });
});
