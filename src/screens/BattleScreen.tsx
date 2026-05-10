import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { runBattle } from '../game/battle/engine';
import { Combatant, GaugeSnapshot } from '../game/battle/types';
import { currentNode, effectiveStats } from '../game/run';
import { generateItem } from '../game/equipment/generator';
import { enemyForNode, EnemyType } from '../data/enemies/templates';
import { useRunStore } from '../state/runStore';
import { colors } from './theme';

const TICK_MS = 30;
const ACTION_MS = 600;

export function BattleScreen() {
  const run = useRunStore((s) => s.run)!;
  const goTo = useRunStore((s) => s.goTo);
  const doResolveBattle = useRunStore((s) => s.doResolveBattle);

  const node = currentNode(run);
  const enemyType = node.type as EnemyType;
  const enemyDef = useRef(enemyForNode(enemyType, run.stage)).current;

  const playerStats = effectiveStats(run);
  const player: Combatant = {
    id: 'p',
    name: run.player.name,
    stats: playerStats,
    hp: run.player.currentHp,
  };
  const enemy: Combatant = {
    id: 'e',
    name: enemyDef.name,
    stats: enemyDef.stats,
    hp: enemyDef.stats.maxHp,
  };

  const [playerHp, setPlayerHp] = useState(player.hp);
  const [enemyHp, setEnemyHp] = useState(enemy.hp);
  const [gauges, setGauges] = useState<Record<string, GaugeSnapshot>>({
    p: { id: 'p', current: 0, max: Math.max(1, 100 - playerStats.spd) },
    e: { id: 'e', current: 0, max: Math.max(1, 100 - enemy.stats.spd) },
  });
  const [log, setLog] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const winnerRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const gen = runBattle(player, enemy);
    const tick = () => {
      if (cancelled) return;
      const next = gen.next();
      if (next.done) {
        setDone(true);
        return;
      }
      const ev = next.value;
      const nameOf = (id: string) => (id === 'p' ? player.name : enemy.name);
      let delay = TICK_MS;

      if (ev.type === 'battle-start') {
        setGauges(toGaugeMap(ev.gauges));
      } else if (ev.type === 'tick') {
        setGauges(toGaugeMap(ev.gauges));
      } else if (ev.type === 'attack') {
        if (ev.targetId === 'p') setPlayerHp(ev.targetHpAfter);
        else setEnemyHp(ev.targetHpAfter);
        setGauges(toGaugeMap(ev.gauges));
        const tag = ev.crit ? '💥치명타' : '⚔️';
        setLog((l) => [
          ...l,
          `${tag} ${nameOf(ev.attackerId)} → ${nameOf(ev.targetId)}: ${ev.damage}`,
        ]);
        delay = ACTION_MS;
      } else if (ev.type === 'defeat') {
        setLog((l) => [...l, `☠️ ${nameOf(ev.combatantId)} 쓰러짐`]);
        delay = ACTION_MS;
      } else if (ev.type === 'battle-end') {
        winnerRef.current = ev.winnerId;
        setLog((l) => [
          ...l,
          ev.winnerId ? `🏆 승자: ${nameOf(ev.winnerId)}` : '무승부',
        ]);
      }
      setTimeout(tick, delay);
    };
    setTimeout(tick, ACTION_MS);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onContinue = () => {
    doResolveBattle(playerHp);
    const after = useRunStore.getState().run!;
    if (after.status === 'lost') {
      goTo({ name: 'end', status: 'lost' });
      return;
    }
    if (winnerRef.current === 'p') {
      const grade =
        enemyType === 'boss' ? 'legendary' : enemyType === 'elite' ? 'epic' : undefined;
      const reward = generateItem({ grade });
      goTo({ name: 'reward', item: reward, fromBoss: enemyType === 'boss' });
    } else {
      goTo({ name: 'map' });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <CombatantView
          name={player.name}
          hp={playerHp}
          maxHp={playerStats.maxHp}
          color={colors.primary}
          gauge={gauges.p}
        />
        <Text style={styles.vs}>VS</Text>
        <CombatantView
          name={enemy.name}
          hp={enemyHp}
          maxHp={enemy.stats.maxHp}
          color={colors.danger}
          gauge={gauges.e}
        />
      </View>

      <ScrollView style={styles.log} contentContainerStyle={styles.logContent}>
        {log.map((line, i) => (
          <Text key={i} style={styles.logLine}>
            {line}
          </Text>
        ))}
      </ScrollView>

      <Pressable
        style={[styles.btn, !done && styles.btnDisabled]}
        disabled={!done}
        onPress={onContinue}
      >
        <Text style={styles.btnText}>{done ? '계속' : '전투 중...'}</Text>
      </Pressable>
    </View>
  );
}

function toGaugeMap(snapshots: GaugeSnapshot[]): Record<string, GaugeSnapshot> {
  const out: Record<string, GaugeSnapshot> = {};
  for (const g of snapshots) out[g.id] = g;
  return out;
}

function CombatantView({
  name,
  hp,
  maxHp,
  color,
  gauge,
}: {
  name: string;
  hp: number;
  maxHp: number;
  color: string;
  gauge: GaugeSnapshot | undefined;
}) {
  const ratio = Math.max(0, hp / maxHp);
  const gaugeRatio = gauge ? Math.min(1, gauge.current / gauge.max) : 0;
  return (
    <View style={styles.combatant}>
      <Text style={styles.name}>{name}</Text>
      <View style={styles.hpBar}>
        <View
          style={[styles.hpFill, { width: `${ratio * 100}%`, backgroundColor: color }]}
        />
      </View>
      <Text style={styles.hpText}>
        {hp}/{maxHp}
      </Text>
      <View style={styles.gaugeBar}>
        <View
          style={[
            styles.gaugeFill,
            { width: `${gaugeRatio * 100}%`, backgroundColor: colors.accent },
          ]}
        />
      </View>
      {gauge ? (
        <Text style={styles.gaugeText}>
          {gauge.current}/{gauge.max}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 40, padding: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  vs: { color: colors.muted, fontSize: 16, fontWeight: 'bold' },
  combatant: { flex: 1, alignItems: 'center', gap: 6 },
  name: { color: colors.fg, fontSize: 14, fontWeight: '600' },
  hpBar: {
    width: '90%',
    height: 12,
    backgroundColor: colors.card,
    borderRadius: 6,
    overflow: 'hidden',
  },
  hpFill: { height: '100%' },
  hpText: { color: colors.muted, fontSize: 12 },
  gaugeBar: {
    width: '90%',
    height: 6,
    backgroundColor: colors.card,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 2,
  },
  gaugeFill: { height: '100%' },
  gaugeText: { color: colors.muted, fontSize: 10 },
  log: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  logContent: { gap: 4 },
  logLine: { color: colors.fg, fontFamily: 'monospace', fontSize: 13 },
  btn: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnDisabled: { backgroundColor: colors.card },
  btnText: { color: colors.fg, fontSize: 16, fontWeight: '600' },
});
