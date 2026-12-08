import type { Creature } from "../types";
import { Stack } from "../data-structures/Stack";

export type Move = {
  attackerId: number;
  defenderId: number;
  damage: number;
  defenderHpBefore: number;
};

export class Battle {
  private creatures: Record<number, Creature> = {};
  private hp: Record<number, number> = {};
  private history = new Stack<Move>();

  constructor(a: Creature, b: Creature) {
    this.creatures[a.id] = a;
    this.creatures[b.id] = b;
    this.hp[a.id] = a.hp;
    this.hp[b.id] = b.hp;
  }

  getHp(id: number): number {
    return this.hp[id];
  }

  attack(attackerId: number, defenderId: number): void {
    const attacker = this.creatures[attackerId];
    const damage = Math.max(1, Math.floor(attacker.attack / 5));
    const defenderHpBefore = this.hp[defenderId];

    this.hp[defenderId] = Math.max(0, this.hp[defenderId] - damage);
    this.history.push({ attackerId, defenderId, damage, defenderHpBefore });
  }

  undoLastMove(): Move | undefined {
    const move = this.history.pop();
    if (!move) return;
    this.hp[move.defenderId] = move.defenderHpBefore;
    return move;
  }

  lastMove(): Move | undefined {
    return this.history.peek();
  }

  turnsSinceLastMoveBy(creatureId: number): number {
    const temp = new Stack<Move>();
    let count = 0;
    let found = false;

    while (!this.history.isEmpty()) {
      const move = this.history.pop();
      if (!move) break;

      temp.push(move);
      count++;

      if (move.attackerId === creatureId) {
        found = true;
        break;
      }
    }

    while (!temp.isEmpty()) {
      const move = temp.pop();

      if (move) this.history.push(move);
    }

    if (found) return count;
    else return -1;
  }
}
