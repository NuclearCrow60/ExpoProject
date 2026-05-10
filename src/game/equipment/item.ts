import { StatKey, Stats, ZERO_STATS } from '../character/stats';

export const ITEM_TYPES = ['weapon', 'armor', 'accessory', 'boots'] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

export const ITEM_GRADES = ['common', 'rare', 'epic', 'legendary'] as const;
export type ItemGrade = (typeof ITEM_GRADES)[number];

export const MAIN_STAT_BY_TYPE: Record<ItemType, StatKey> = {
  weapon: 'atk',
  armor: 'def',
  accessory: 'maxHp',
  boots: 'spd',
};

export const SUB_STAT_COUNT: Record<ItemGrade, number> = {
  common: 0,
  rare: 1,
  epic: 2,
  legendary: 3,
};

export interface StatRoll {
  key: StatKey;
  value: number;
}

export interface Item {
  id: string;
  catalogId: string;
  name: string;
  type: ItemType;
  grade: ItemGrade;
  mainStat: StatRoll;
  subStats: StatRoll[];
}

export function itemStats(item: Item): Stats {
  const result: Stats = { ...ZERO_STATS };
  result[item.mainStat.key] += item.mainStat.value;
  for (const sub of item.subStats) {
    result[sub.key] += sub.value;
  }
  return result;
}
