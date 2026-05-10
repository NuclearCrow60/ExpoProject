import { BattleEvent, Combatant, GaugeSnapshot, maxGaugeFor } from './types';

const MAX_TICKS = 100000;

export interface BattleOptions {
  rng?: () => number;
  maxTicks?: number;
}

export function* runBattle(
  a: Combatant,
  b: Combatant,
  options: BattleOptions = {},
): Generator<BattleEvent, void, void> {
  const rng = options.rng ?? Math.random;
  const maxTicks = options.maxTicks ?? MAX_TICKS;

  const combatants: Combatant[] = [cloneCombatant(a), cloneCombatant(b)];
  const gauges = new Map<string, number>(combatants.map((c) => [c.id, 0]));

  const snapshot = (): GaugeSnapshot[] =>
    combatants.map((c) => ({
      id: c.id,
      current: gauges.get(c.id) ?? 0,
      max: maxGaugeFor(c),
    }));

  yield {
    type: 'battle-start',
    combatants: combatants.map(cloneCombatant),
    gauges: snapshot(),
  };

  for (let tick = 1; tick <= maxTicks; tick++) {
    for (const c of combatants) {
      if (c.hp > 0) gauges.set(c.id, (gauges.get(c.id) ?? 0) + 1);
    }
    yield { type: 'tick', tick, gauges: snapshot() };

    const ready = combatants
      .filter((c) => c.hp > 0 && (gauges.get(c.id) ?? 0) >= maxGaugeFor(c))
      .sort((x, y) => y.stats.spd - x.stats.spd);

    for (const actor of ready) {
      if (actor.hp <= 0) continue;
      const target = combatants.find((c) => c !== actor && c.hp > 0);
      if (!target) break;

      const base = Math.max(1, actor.stats.atk - target.stats.def);
      const crit = rng() * 100 < actor.stats.critRate;
      const mult = crit ? 1.5 + actor.stats.critDmg / 100 : 1;
      const damage = Math.floor(base * mult);

      target.hp = Math.max(0, target.hp - damage);
      gauges.set(actor.id, 0);

      yield {
        type: 'attack',
        attackerId: actor.id,
        targetId: target.id,
        damage,
        crit,
        targetHpAfter: target.hp,
        gauges: snapshot(),
      };

      if (target.hp === 0) {
        yield { type: 'defeat', combatantId: target.id };
      }
    }

    const alive = combatants.filter((c) => c.hp > 0);
    if (alive.length <= 1) {
      yield {
        type: 'battle-end',
        winnerId: alive[0]?.id ?? null,
        combatants: combatants.map(cloneCombatant),
      };
      return;
    }
  }

  yield {
    type: 'battle-end',
    winnerId: null,
    combatants: combatants.map(cloneCombatant),
  };
}

function cloneCombatant(c: Combatant): Combatant {
  return { ...c, stats: { ...c.stats } };
}
