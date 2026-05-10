import { makeStats, sumStats } from '../src/game/character/stats';
import { Item, itemStats } from '../src/game/equipment/item';
import { runBattle } from '../src/game/battle/engine';
import { createCombatant } from '../src/game/battle/types';

const sword: Item = {
  id: 'sword-1',
  catalogId: 'rusty_sword',
  name: '녹슨 검',
  type: 'weapon',
  grade: 'rare',
  mainStat: { key: 'atk', value: 12 },
  subStats: [{ key: 'critRate', value: 20 }],
};

const playerBase = makeStats({ maxHp: 100, atk: 10, def: 5, spd: 10, critDmg: 50 });
const playerStats = sumStats(playerBase, itemStats(sword));
const player = createCombatant({ id: 'p', name: '플레이어', stats: playerStats });

const enemyStats = makeStats({ maxHp: 80, atk: 12, def: 3, spd: 8 });
const enemy = createCombatant({ id: 'e', name: '슬라임', stats: enemyStats });

let seed = 1;
const rng = () => {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
};

console.log(`${player.name} vs ${enemy.name}`);
console.log(`  ${player.name}: HP ${player.hp}, ATK ${player.stats.atk}, DEF ${player.stats.def}, SPD ${player.stats.spd}, CRIT ${player.stats.critRate}%/${player.stats.critDmg}%`);
console.log(`  ${enemy.name}:  HP ${enemy.hp}, ATK ${enemy.stats.atk}, DEF ${enemy.stats.def}, SPD ${enemy.stats.spd}`);
console.log('');

const nameOf = (id: string) => (id === 'p' ? player.name : enemy.name);

for (const event of runBattle(player, enemy, { rng })) {
  switch (event.type) {
    case 'battle-start':
      console.log('--- 전투 시작 ---');
      for (const g of event.gauges) {
        console.log(`  ${nameOf(g.id)} 턴 게이지 최대: ${g.max}`);
      }
      break;
    case 'tick':
      // 게이지 누적은 시각화용 — CLI에서는 생략
      break;
    case 'attack': {
      const tag = event.crit ? '💥치명타' : '공격';
      console.log(
        `[t=?] ${nameOf(event.attackerId)} → ${nameOf(event.targetId)}: ${tag} ${event.damage} 데미지 (남은 HP: ${event.targetHpAfter})`,
      );
      break;
    }
    case 'defeat':
      console.log(`  ${nameOf(event.combatantId)} 쓰러짐!`);
      break;
    case 'battle-end':
      console.log('\n--- 전투 종료 ---');
      console.log(event.winnerId ? `승자: ${nameOf(event.winnerId)}` : '무승부 (틱 한도 도달)');
      break;
  }
}
