export type ElementType = "fire" | "water" | "grass" | "electric";

export interface Creature {
  id: number;
  name: string;
  types: ElementType[]; // one or two types
  hp: number;
  attack: number;
  speed: number;
  evolvesTo: number[]; // ids of the next evolutions (empty = final form)
}
