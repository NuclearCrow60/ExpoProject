import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRunStore } from '../state/runStore';
import { colors } from './theme';

const HEAL_AMOUNT = 20;

export function EventScreen() {
  const goTo = useRunStore((s) => s.goTo);
  const doResolveEvent = useRunStore((s) => s.doResolveEvent);
  const doHealPlayer = useRunStore((s) => s.doHealPlayer);

  useEffect(() => {
    doResolveEvent();
    doHealPlayer(HEAL_AMOUNT);
  }, [doResolveEvent, doHealPlayer]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>❓ 신비한 샘</Text>
      <Text style={styles.body}>
        길가에 솟아난 맑은 샘이 당신의 상처를 치유합니다.
      </Text>
      <Text style={styles.heal}>+{HEAL_AMOUNT} HP</Text>
      <Pressable style={styles.btn} onPress={() => goTo({ name: 'map' })}>
        <Text style={styles.btnText}>계속</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 24,
  },
  title: { color: colors.fg, fontSize: 28, fontWeight: 'bold' },
  body: { color: colors.muted, fontSize: 14, textAlign: 'center', maxWidth: 320 },
  heal: { color: colors.success, fontSize: 22, fontWeight: 'bold', marginVertical: 16 },
  btn: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  btnText: { color: colors.fg, fontSize: 16, fontWeight: '600' },
});
