import { Stats, makeStats } from '../../game/character/stats';
import { NodeType } from '../../game/stage/node';

export type EnemyType = Extract<NodeType, 'normal' | 'elite' | 'boss'>;

export interface EnemyTemplate {
  name: string;
  stats: Stats;
}

export function enemyForNode(type: EnemyType, stage: number): EnemyTemplate {
  if (type === 'boss') {
    return {
      name: `보스 ${stage}`,
      stats: makeStats({ maxHp: 80 + stage * 30, atk: 10 + stage * 4, def: 5 + stage * 2, spd: 8 }),
    };
  }
  if (type === 'elite') {
    return {
      name: `정예 ${stage}`,
      stats: makeStats({ maxHp: 60 + stage * 20, atk: 9 + stage * 3, def: 4 + stage * 2, spd: 8 }),
    };
  }
  return {
    name: `슬라임 ${stage}`,
    stats: makeStats({ maxHp: 40 + stage * 15, atk: 6 + stage * 2, def: 2 + stage, spd: 8 }),
  };
}
