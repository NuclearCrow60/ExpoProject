import { makeStats, sumStats } from '../src/game/character/stats';
import { Item, itemStats } from '../src/game/equipment/item';

const baseStats = makeStats({ maxHp: 100, atk: 10, def: 5, spd: 10 });

const sword: Item = {
  id: 'sword-1',
  catalogId: 'rusty_sword',
  name: '녹슨 검',
  type: 'weapon',
  grade: 'rare',
  mainStat: { key: 'atk', value: 12 },
  subStats: [{ key: 'critRate', value: 5 }],
};

const armor: Item = {
  id: 'armor-1',
  catalogId: 'leather_armor',
  name: '가죽 갑옷',
  type: 'armor',
  grade: 'common',
  mainStat: { key: 'def', value: 8 },
  subStats: [],
};

const boots: Item = {
  id: 'boots-1',
  catalogId: 'swift_boots',
  name: '신속의 부츠',
  type: 'boots',
  grade: 'epic',
  mainStat: { key: 'spd', value: 6 },
  subStats: [
    { key: 'critRate', value: 3 },
    { key: 'atk', value: 4 },
  ],
};

console.log('=== 기본 스텟 ===');
console.log(baseStats);

console.log('\n=== 검 기여분 ===');
console.log(itemStats(sword));

console.log('\n=== 갑옷 기여분 ===');
console.log(itemStats(armor));

console.log('\n=== 부츠 기여분 ===');
console.log(itemStats(boots));

const finalStats = sumStats(baseStats, itemStats(sword), itemStats(armor), itemStats(boots));
console.log('\n=== 최종 스텟 ===');
console.log(finalStats);
