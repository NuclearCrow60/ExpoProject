export const STAT_KEYS = ['maxHp', 'atk', 'def', 'spd', 'critRate', 'critDmg'] as const;
export type StatKey = (typeof STAT_KEYS)[number];

export type Stats = Record<StatKey, number>;

export const ZERO_STATS: Stats = {
  maxHp: 0,
  atk: 0,
  def: 0,
  spd: 0,
  critRate: 0,
  critDmg: 0,
};

export function makeStats(partial: Partial<Stats> = {}): Stats {
  return { ...ZERO_STATS, ...partial };
}

export function sumStats(...sources: Stats[]): Stats {
  const result: Stats = { ...ZERO_STATS };
  for (const source of sources) {
    for (const key of STAT_KEYS) {
      result[key] += source[key];
    }
  }
  return result;
}
