import { NodeType } from '../src/game/stage/node';
import { generateStageMap, getNodesByRow, getReachable } from '../src/game/stage/map';

const makeRng = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

const ICON: Record<NodeType, string> = {
  start: '🟢',
  normal: '⚔️ ',
  elite: '💀',
  event: '❓',
  boss: '👑',
};

const printMap = (map: ReturnType<typeof generateStageMap>) => {
  console.log(`\n=== Stage ${map.stage} 맵 (rows: ${map.rowCount}) ===`);
  for (let r = 0; r < map.rowCount; r++) {
    const row = getNodesByRow(map, r);
    const labels = row.map((n) => `${ICON[n.type]}${n.col}`).join('   ');
    console.log(`row ${r}:  ${labels}`);
    for (const n of row) {
      console.log(`         ${n.id} → [${n.nextIds.join(', ') || '(end)'}]`);
    }
  }
};

const stage1 = generateStageMap(1, { rng: makeRng(42) });
printMap(stage1);

console.log('\n--- 한 경로 시뮬 (항상 첫 선택지 선택) ---');
{
  let current = stage1.startId;
  const path: string[] = [current];
  while (true) {
    const next = getReachable(stage1, current);
    if (next.length === 0) break;
    current = next[0].id;
    path.push(current);
  }
  console.log('  ', path.map((id) => `${ICON[stage1.nodes[id].type]}`).join(' → '));
}

console.log('\n--- 또 다른 경로 시뮬 (항상 마지막 선택지 선택) ---');
{
  let current = stage1.startId;
  const path: string[] = [current];
  while (true) {
    const next = getReachable(stage1, current);
    if (next.length === 0) break;
    current = next[next.length - 1].id;
    path.push(current);
  }
  console.log('  ', path.map((id) => `${ICON[stage1.nodes[id].type]}`).join(' → '));
}

console.log('\n=== 스테이지별 elite 비율 (스테이지 100개씩 생성, 비-시작/비-보스 노드 기준) ===');
for (const stage of [1, 2, 3, 4, 5]) {
  const rng = makeRng(stage * 1000);
  let total = 0;
  let elites = 0;
  for (let i = 0; i < 100; i++) {
    const map = generateStageMap(stage, { rng });
    for (const n of Object.values(map.nodes)) {
      if (n.type === 'start' || n.type === 'boss') continue;
      total++;
      if (n.type === 'elite') elites++;
    }
  }
  const pct = ((elites / total) * 100).toFixed(1);
  console.log(`  Stage ${stage}: elite ${elites}/${total} (${pct}%)`);
}

const stage5 = generateStageMap(5, { rng: makeRng(7) });
printMap(stage5);
