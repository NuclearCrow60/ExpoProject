import { ItemGrade } from '../../game/equipment/item';
import { StatKey } from '../../game/character/stats';

export type Range = readonly [min: number, max: number];

export const GRADE_WEIGHTS: Record<ItemGrade, number> = {
  common: 50,
  rare: 30,
  epic: 15,
  legendary: 5,
};

export const MAIN_STAT_RANGE: Record<ItemGrade, Record<StatKey, Range>> = {
  common: {
    maxHp: [30, 50], atk: [4, 6], def: [4, 6], spd: [2, 3], critRate: [3, 5], critDmg: [10, 15],
  },
  rare: {
    maxHp: [55, 85], atk: [7, 10], def: [7, 10], spd: [3, 5], critRate: [5, 8], critDmg: [15, 25],
  },
  epic: {
    maxHp: [90, 130], atk: [11, 16], def: [11, 16], spd: [5, 7], critRate: [8, 12], critDmg: [25, 40],
  },
  legendary: {
    maxHp: [140, 200], atk: [17, 24], def: [17, 24], spd: [8, 12], critRate: [12, 18], critDmg: [40, 60],
  },
};

export const SUB_STAT_RANGE: Record<ItemGrade, Record<StatKey, Range>> = {
  common: {
    maxHp: [0, 0], atk: [0, 0], def: [0, 0], spd: [0, 0], critRate: [0, 0], critDmg: [0, 0],
  },
  rare: {
    maxHp: [15, 25], atk: [2, 4], def: [2, 4], spd: [1, 2], critRate: [2, 3], critDmg: [5, 10],
  },
  epic: {
    maxHp: [30, 50], atk: [4, 7], def: [4, 7], spd: [2, 3], critRate: [3, 5], critDmg: [10, 18],
  },
  legendary: {
    maxHp: [50, 80], atk: [7, 11], def: [7, 11], spd: [3, 5], critRate: [5, 8], critDmg: [18, 28],
  },
};
