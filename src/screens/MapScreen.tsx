import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FINAL_STAGE, currentNode, effectiveStats, getChoices } from '../game/run';
import { getNodesByRow } from '../game/stage/map';
import { useRunStore } from '../state/runStore';
import { NODE_ICON, colors } from './theme';

export function MapScreen() {
  const run = useRunStore((s) => s.run);
  const goTo = useRunStore((s) => s.goTo);
  const doMoveTo = useRunStore((s) => s.doMoveTo);
  const doAdvanceStage = useRunStore((s) => s.doAdvanceStage);
  const doHealPlayer = useRunStore((s) => s.doHealPlayer);

  useEffect(() => {
    if (!run) return;
    if (run.status === 'won' || run.status === 'lost') {
      goTo({ name: 'end', status: run.status });
      return;
    }
    const cur = currentNode(run);
    if (cur.type === 'boss' && run.resolved) {
      doAdvanceStage();
      const after = useRunStore.getState().run!;
      if (after.status === 'won') {
        goTo({ name: 'end', status: 'won' });
      } else {
        doHealPlayer(50);
      }
    }
  }, [run, goTo, doAdvanceStage, doHealPlayer]);

  if (!run) return null;

  const choices = new Set(getChoices(run).map((c) => c.id));
  const cur = currentNode(run);
  const stats = effectiveStats(run);

  const handlePick = (nodeId: string, type: string) => {
    doMoveTo(nodeId);
    if (type === 'event') {
      goTo({ name: 'event', nodeId });
    } else {
      goTo({ name: 'battle', nodeId });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.stage}>Stage {run.stage}/{FINAL_STAGE}</Text>
        <Text style={styles.hp}>HP {run.player.currentHp}/{stats.maxHp}</Text>
        <Pressable
          style={styles.invBtn}
          onPress={() => goTo({ name: 'inventory' })}
        >
          <Text style={styles.invBtnText}>📦 {run.loadout.inventory.filter((x) => x).length}/6</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.mapBody}>
        {Array.from({ length: run.map.rowCount }).map((_, r) => (
          <View key={r} style={styles.row}>
            {getNodesByRow(run.map, r).map((node) => {
              const isCurrent = node.id === run.currentNodeId;
              const isReachable = choices.has(node.id);
              return (
                <Pressable
                  key={node.id}
                  disabled={!isReachable}
                  onPress={() => handlePick(node.id, node.type)}
                  style={[
                    styles.node,
                    isCurrent && styles.current,
                    isReachable && styles.reachable,
                  ]}
                >
                  <Text style={styles.icon}>{NODE_ICON[node.type]}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          현재: {NODE_ICON[cur.type]} {cur.type} · ATK {stats.atk} DEF {stats.def} SPD {stats.spd}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stage: { color: colors.fg, fontSize: 16, fontWeight: '600' },
  hp: { color: colors.success, fontSize: 14 },
  invBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 6,
  },
  invBtnText: { color: colors.fg, fontSize: 13 },
  mapBody: { padding: 24, gap: 16, alignItems: 'center' },
  row: { flexDirection: 'row', gap: 16 },
  node: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  current: { borderColor: colors.accent, opacity: 1 },
  reachable: { opacity: 1, borderColor: colors.primary },
  icon: { fontSize: 24 },
  footer: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerText: { color: colors.muted, fontSize: 13, textAlign: 'center' },
});
