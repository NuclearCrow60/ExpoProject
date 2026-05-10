import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRunStore } from '../state/runStore';
import { colors } from './theme';

export function EndScreen() {
  const screen = useRunStore((s) => s.screen);
  const run = useRunStore((s) => s.run);
  const newRun = useRunStore((s) => s.newRun);
  const abandonRun = useRunStore((s) => s.abandonRun);

  if (screen.name !== 'end') return null;
  const won = screen.status === 'won';

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: won ? colors.success : colors.danger }]}>
        {won ? '🏆 승리!' : '💀 패배'}
      </Text>
      <Text style={styles.subtitle}>
        {won ? '5스테이지를 모두 클리어했습니다.' : `Stage ${run?.stage}에서 쓰러졌습니다.`}
      </Text>

      <Pressable style={[styles.btn, styles.primary]} onPress={newRun}>
        <Text style={styles.btnText}>다시 도전</Text>
      </Pressable>
      <Pressable style={[styles.btn, styles.outline]} onPress={abandonRun}>
        <Text style={styles.btnText}>타이틀로</Text>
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
  title: { fontSize: 48, fontWeight: 'bold' },
  subtitle: { color: colors.muted, fontSize: 14, marginBottom: 32, textAlign: 'center' },
  btn: { paddingVertical: 14, paddingHorizontal: 28, borderRadius: 8, minWidth: 240, alignItems: 'center' },
  primary: { backgroundColor: colors.primary },
  outline: { borderColor: colors.border, borderWidth: 1 },
  btnText: { color: colors.fg, fontSize: 16, fontWeight: '600' },
});
