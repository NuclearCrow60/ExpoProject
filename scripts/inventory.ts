import { Item } from '../src/game/equipment/item';
import {
  emptyLoadout,
  pickup,
  equip,
  unequip,
  equippedStats,
  isInventoryFull,
} from '../src/game/equipment/inventory';

const sword: Item = {
  id: 'sword-1',
  catalogId: 'rusty_sword',
  name: '녹슨 검',
  type: 'weapon',
  grade: 'rare',
  mainStat: { key: 'atk', value: 12 },
  subStats: [{ key: 'critRate', value: 5 }],
};

const greatSword: Item = {
  id: 'sword-2',
  catalogId: 'great_sword',
  name: '대검',
  type: 'weapon',
  grade: 'epic',
  mainStat: { key: 'atk', value: 20 },
  subStats: [
    { key: 'critRate', value: 8 },
    { key: 'critDmg', value: 30 },
  ],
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

const print = (label: string, lo: ReturnType<typeof emptyLoadout> | null) => {
  console.log(`\n=== ${label} ===`);
  if (!lo) {
    console.log('  (실패 — null 반환)');
    return;
  }
  console.log(
    '  inventory:',
    lo.inventory.map((i) => i?.name ?? '·').join(' | '),
  );
  console.log(
    '  equipment:',
    Object.entries(lo.equipment)
      .map(([t, i]) => `${t}=${i?.name ?? '·'}`)
      .join(', '),
  );
  console.log('  equippedStats:', equippedStats(lo));
};

let lo = emptyLoadout();
print('초기 상태', lo);

lo = pickup(lo, sword)!;
lo = pickup(lo, armor)!;
lo = pickup(lo, greatSword)!;
print('아이템 3개 주움', lo);

lo = equip(lo, 0);
lo = equip(lo, 1);
print('녹슨검 + 갑옷 장착', lo);

lo = equip(lo, 2);
print('대검 장착 (녹슨검과 자동 스왑)', lo);

const afterUnequip = unequip(lo, 'armor');
print("'armor' 슬롯 해제", afterUnequip);

console.log('\n=== 인벤토리 가득 시 pickup 시도 ===');
let full = emptyLoadout();
for (let i = 0; i < 6; i++) {
  full = pickup(full, { ...sword, id: `dummy-${i}` })!;
}
console.log('  isInventoryFull:', isInventoryFull(full));
const overflow = pickup(full, greatSword);
console.log('  pickup 결과:', overflow === null ? 'null (거부됨)' : '성공');
