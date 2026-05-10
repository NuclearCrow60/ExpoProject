import { Stats, makeStats } from '../src/game/character/stats';
import { Combatant } from '../src/game/battle/types';
import { runBattle } from '../src/game/battle/engine';
import { generateItem } from '../src/game/equipment/generator';
import {
  RunState,
  advanceStage,
  currentNode,
  effectiveStats,
  getChoices,
  healPlayer,
  moveTo,
  pickupReward,
  resolveBattle,
  resolveEvent,
  startRun,
} from '../src/game/run';

const makeRng = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

const enemyFor = (type: 'normal' | 'elite' | 'boss', stage: number): { name: string; stats: Stats } => {
  if (type === 'boss') {
    return {
      name: `🔥보스 ${stage}`,
      stats: makeStats({ maxHp: 80 + stage * 30, atk: 10 + stage * 4, def: 5 + stage * 2, spd: 8 }),
    };
  }
  if (type === 'elite') {
    return {
      name: `💀정예 ${stage}`,
      stats: makeStats({ maxHp: 60 + stage * 20, atk: 9 + stage * 3, def: 4 + stage * 2, spd: 8 }),
    };
  }
  return {
    name: `🟦슬라임 ${stage}`,
    stats: makeStats({ maxHp: 40 + stage * 15, atk: 6 + stage * 2, def: 2 + stage, spd: 8 }),
  };
};

const fight = (state: RunState, type: 'normal' | 'elite' | 'boss', rng: () => number) => {
  const stats = effectiveStats(state);
  const player: Combatant = {
    id: 'p',
    name: state.player.name,
    stats,
    hp: state.player.currentHp,
  };
  const enemyDef = enemyFor(type, state.stage);
  const enemy: Combatant = {
    id: 'e',
    name: enemyDef.name,
    stats: enemyDef.stats,
    hp: enemyDef.stats.maxHp,
  };

  let playerHp = player.hp;
  let winner: string | null = null;
  let ticks = 0;
  for (const ev of runBattle(player, enemy, { rng })) {
    if (ev.type === 'attack' && ev.targetId === 'p') playerHp = ev.targetHpAfter;
    if (ev.type === 'tick') ticks = ev.tick;
    if (ev.type === 'battle-end') winner = ev.winnerId;
  }
  return { winner, playerHpAfter: playerHp, ticks, enemyName: enemyDef.name };
};

const printState = (state: RunState) => {
  const node = currentNode(state);
  const max = effectiveStats(state).maxHp;
  const inv = state.loadout.inventory.filter((x) => x).length;
  console.log(
    `[S${state.stage}] @${node.id}(${node.type}) HP ${state.player.currentHp}/${max} inv ${inv}/6 | ${state.status}`,
  );
};

const rng = makeRng(2026);

let state = startRun({
  rng,
  baseStats: makeStats({ maxHp: 200, atk: 25, def: 12, spd: 10, critRate: 10, critDmg: 50 }),
});

console.log('=== Run 시작 ===');
printState(state);

let safety = 0;
while (state.status === 'active' && safety++ < 200) {
  const node = currentNode(state);

  if (node.type === 'boss' && state.resolved) {
    console.log(`  ⏩ 스테이지 ${state.stage} 클리어 → 다음 스테이지`);
    state = advanceStage(state, { rng });
    if (state.status === 'active') {
      state = healPlayer(state, 50);
      console.log('  💖 50 HP 회복');
    }
    printState(state);
    continue;
  }

  const choices = getChoices(state);
  if (choices.length === 0) break;

  const next = choices[Math.floor(rng() * choices.length)];
  console.log(`  → ${next.type} (${next.id})`);
  state = moveTo(state, next.id);

  if (next.type === 'event') {
    state = resolveEvent(state);
    state = healPlayer(state, 20);
    console.log('    ❓이벤트: 20 HP 회복');
  } else {
    const result = fight(state, next.type as 'normal' | 'elite' | 'boss', rng);
    console.log(
      `    ⚔️  vs ${result.enemyName}: ${result.ticks}t, 승자=${result.winner}, 내 HP ${result.playerHpAfter}`,
    );
    state = resolveBattle(state, result.playerHpAfter);

    if (state.status === 'active' && result.winner === 'p') {
      const grade = next.type === 'boss' ? 'legendary' : next.type === 'elite' ? 'epic' : undefined;
      const reward = generateItem({ rng, grade });
      const taken = pickupReward(state, reward);
      if (taken) {
        state = taken;
        console.log(`    🎁 보상: [${reward.grade}] ${reward.name}`);
      } else {
        console.log(`    🎁 보상 [${reward.grade}] ${reward.name} — 인벤토리 가득, 버림`);
      }
    }
  }
  printState(state);
}

console.log('\n=== Run 종료 ===');
console.log(`상태: ${state.status}, 도달 스테이지: ${state.stage}`);
console.log(`인벤토리: ${state.loadout.inventory.filter((x) => x).map((i) => `[${i!.grade}]${i!.name}`).join(', ') || '비어있음'}`);
console.log(`장비:`, Object.entries(state.loadout.equipment).map(([t, i]) => `${t}=${i ? `[${i.grade}]${i.name}` : '·'}`).join(', '));
