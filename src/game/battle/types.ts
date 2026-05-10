import { Stats } from '../character/stats';

export interface Combatant {
  id: string;
  name: string;
  stats: Stats;
  hp: number;
}

export interface GaugeSnapshot {
  id: string;
  current: number;
  max: number;
}

export type BattleEvent =
  | { type: 'battle-start'; combatants: Combatant[]; gauges: GaugeSnapshot[] }
  | { type: 'tick'; tick: number; gauges: GaugeSnapshot[] }
  | {
      type: 'attack';
      attackerId: string;
      targetId: string;
      damage: number;
      crit: boolean;
      targetHpAfter: number;
      gauges: GaugeSnapshot[];
    }
  | { type: 'defeat'; combatantId: string }
  | { type: 'battle-end'; winnerId: string | null; combatants: Combatant[] };

export function createCombatant(input: Omit<Combatant, 'hp'>): Combatant {
  return { ...input, hp: input.stats.maxHp };
}

export const BASE_TURN_GAUGE = 100;

export function maxGaugeFor(c: Combatant): number {
  return Math.max(1, BASE_TURN_GAUGE - c.stats.spd);
}
