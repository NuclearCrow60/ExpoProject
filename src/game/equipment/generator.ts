import { StatKey, STAT_KEYS } from '../character/stats';
import {
  Item,
  ItemGrade,
  ItemType,
  ITEM_GRADES,
  ITEM_TYPES,
  MAIN_STAT_BY_TYPE,
  StatRoll,
  SUB_STAT_COUNT,
} from './item';
import { NAMES_BY_TYPE } from '../../data/equipment/templates';
import {
  GRADE_WEIGHTS,
  MAIN_STAT_RANGE,
  Range,
  SUB_STAT_RANGE,
} from '../../data/equipment/balance';

export interface GenerateOptions {
  type?: ItemType;
  grade?: ItemGrade;
  rng?: () => number;
  idFactory?: () => string;
}

let _autoCounter = 0;
const defaultIdFactory = () => `item-${++_autoCounter}`;

export function generateItem(options: GenerateOptions = {}): Item {
  const rng = options.rng ?? Math.random;
  const idFactory = options.idFactory ?? defaultIdFactory;

  const type = options.type ?? pick(ITEM_TYPES, rng);
  const grade = options.grade ?? rollGrade(rng);

  const name = pick(NAMES_BY_TYPE[type], rng);
  const mainStatKey = MAIN_STAT_BY_TYPE[type];
  const mainStat: StatRoll = {
    key: mainStatKey,
    value: rollInRange(MAIN_STAT_RANGE[grade][mainStatKey], rng),
  };

  const subStats = rollSubStats(grade, mainStatKey, SUB_STAT_COUNT[grade], rng);

  return {
    id: idFactory(),
    catalogId: type,
    name,
    type,
    grade,
    mainStat,
    subStats,
  };
}

function rollGrade(rng: () => number): ItemGrade {
  const total = ITEM_GRADES.reduce((sum, g) => sum + GRADE_WEIGHTS[g], 0);
  let r = rng() * total;
  for (const grade of ITEM_GRADES) {
    r -= GRADE_WEIGHTS[grade];
    if (r <= 0) return grade;
  }
  return ITEM_GRADES[ITEM_GRADES.length - 1];
}

function rollSubStats(
  grade: ItemGrade,
  mainStatKey: StatKey,
  count: number,
  rng: () => number,
): StatRoll[] {
  if (count === 0) return [];
  const pool = STAT_KEYS.filter((k) => k !== mainStatKey);
  const result: StatRoll[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = Math.floor(rng() * pool.length);
    const key = pool.splice(idx, 1)[0];
    result.push({ key, value: rollInRange(SUB_STAT_RANGE[grade][key], rng) });
  }
  return result;
}

function rollInRange(range: Range, rng: () => number): number {
  const [min, max] = range;
  return Math.floor(min + rng() * (max - min + 1));
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}
