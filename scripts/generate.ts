import { ItemGrade } from '../src/game/equipment/item';
import { generateItem } from '../src/game/equipment/generator';

const makeRng = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

const formatItem = (i: ReturnType<typeof generateItem>) => {
  const subs = i.subStats.map((s) => `${s.key}+${s.value}`).join(', ') || '—';
  return `[${i.grade.padEnd(9)}] ${i.name.padEnd(8)} (${i.type.padEnd(9)}) 주: ${i.mainStat.key}+${i.mainStat.value} / 부: ${subs}`;
};

console.log('=== 1. 시드 RNG로 1개 생성 (재현 가능) ===');
{
  const rng = makeRng(42);
  console.log(formatItem(generateItem({ rng })));
  console.log(formatItem(generateItem({ rng })));
}

console.log('\n=== 2. 같은 시드 → 같은 결과 (결정론 확인) ===');
{
  const rng = makeRng(42);
  console.log(formatItem(generateItem({ rng })));
  console.log(formatItem(generateItem({ rng })));
}

console.log('\n=== 3. 100개 굴려서 등급 분포 (가중치: C50/R30/E15/L5) ===');
{
  const rng = makeRng(1);
  const dist: Record<ItemGrade, number> = { common: 0, rare: 0, epic: 0, legendary: 0 };
  for (let i = 0; i < 100; i++) {
    dist[generateItem({ rng }).grade]++;
  }
  console.log(' ', dist);
}

console.log('\n=== 4. 종류/등급 강제 지정 ===');
{
  const rng = makeRng(7);
  console.log(formatItem(generateItem({ type: 'weapon', grade: 'legendary', rng })));
  console.log(formatItem(generateItem({ type: 'boots', grade: 'epic', rng })));
  console.log(formatItem(generateItem({ type: 'accessory', grade: 'common', rng })));
}

console.log('\n=== 5. 보스 보상 시뮬: 등급 보장 + 종류 랜덤 ===');
{
  const rng = makeRng(99);
  for (let i = 0; i < 3; i++) {
    console.log(formatItem(generateItem({ grade: 'legendary', rng })));
  }
}
