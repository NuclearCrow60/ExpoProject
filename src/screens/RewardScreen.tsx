import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRunStore } from '../state/runStore';
import { colors } from './theme';

export function RewardScreen() {
  const screen = useRunStore((s) => s.screen);
  const goTo = useRunStore((s) => s.goTo);
  const doPickupReward = useRunStore((s) => s.doPickupReward);
  const [message, setMessage] = useState<string | null>(null);

  if (screen.name !== 'reward') return null;
  const item = screen.item;

  const onTake = () => {
    const ok = doPickupReward(item);
    if (!ok) {
      setMessage('인벤토리가 가득 찼습니다. 인벤토리에서 정리하거나 버리세요.');
      return;
    }
    goTo({ name: 'map' });
  };

  const onSkip = () => goTo({ name: 'map' });

  const onOpenInventory = () => goTo({ name: 'inventory' });

  const gradeColor =
    item.grade === 'legendary' ? colors.legendary
    : item.grade === 'epic' ? colors.epic
    : item.grade === 'rare' ? colors.rare
    : colors.common;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎁 보상</Text>

      <View style={[styles.card, { borderColor: gradeColor }]}>
        <Text style={[styles.grade, { color: gradeColor }]}>
          [{item.grade}]
        </Text>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.type}>{item.type}</Text>

        <View style={styles.stats}>
          <Text style={styles.statLine}>
            주: {item.mainStat.key} +{item.mainStat.value}
          </Text>
          {item.subStats.map((s, i) => (
            <Text key={i} style={styles.statSub}>
              부: {s.key} +{s.value}
            </Text>
          ))}
        </View>
      </View>

      {message && <Text style={styles.warn}>{message}</Text>}

      <View style={styles.row}>
        <Pressable style={[styles.btn, styles.primary]} onPress={onTake}>
          <Text style={styles.btnText}>받기</Text>
        </Pressable>
        <Pressable style={[styles.btn, styles.outline]} onPress={onOpenInventory}>
          <Text style={styles.btnText}>📦 정리</Text>
        </Pressable>
        <Pressable style={[styles.btn, styles.outline]} onPress={onSkip}>
          <Text style={styles.btnText}>버리기</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 20,
  },
  title: { color: colors.fg, fontSize: 28, fontWeight: 'bold' },
  card: {
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 10,
    borderWidth: 2,
    minWidth: 280,
    alignItems: 'center',
    gap: 8,
  },
  grade: { fontSize: 14, fontWeight: 'bold', letterSpacing: 1 },
  name: { color: colors.fg, fontSize: 22, fontWeight: '600' },
  type: { color: colors.muted, fontSize: 13 },
  stats: { marginTop: 12, gap: 4, alignItems: 'center' },
  statLine: { color: colors.fg, fontSize: 14 },
  statSub: { color: colors.muted, fontSize: 13 },
  warn: { color: colors.danger, fontSize: 13, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 8 },
  btn: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 8,
    minWidth: 90,
    alignItems: 'center',
  },
  primary: { backgroundColor: colors.primary },
  outline: { borderColor: colors.border, borderWidth: 1 },
  btnText: { color: colors.fg, fontSize: 14, fontWeight: '600' },
});
