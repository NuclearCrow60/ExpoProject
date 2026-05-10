import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRunStore } from '../state/runStore';
import { colors } from './theme';

export function TitleScreen() {
  const newRun = useRunStore((s) => s.newRun);
  const run = useRunStore((s) => s.run);
  const goTo = useRunStore((s) => s.goTo);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>⚔️  Mini Run</Text>
      <Text style={styles.subtitle}>5 stages · 6칸 가방 · 4칸 장비</Text>

      {run && run.status === 'active' ? (
        <>
          <Pressable
            style={[styles.btn, styles.primary]}
            onPress={() => goTo({ name: 'map' })}
          >
            <Text style={styles.btnText}>이어하기 (Stage {run.stage})</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.outline]} onPress={newRun}>
            <Text style={styles.btnText}>새 게임 (현재 진행 삭제)</Text>
          </Pressable>
        </>
      ) : (
        <Pressable style={[styles.btn, styles.primary]} onPress={newRun}>
          <Text style={styles.btnText}>새 게임 시작</Text>
        </Pressable>
      )}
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
  title: { color: colors.fg, fontSize: 40, fontWeight: 'bold' },
  subtitle: { color: colors.muted, fontSize: 14, marginBottom: 32 },
  btn: { paddingVertical: 14, paddingHorizontal: 28, borderRadius: 8, minWidth: 240, alignItems: 'center' },
  primary: { backgroundColor: colors.primary },
  outline: { borderColor: colors.border, borderWidth: 1 },
  btnText: { color: colors.fg, fontSize: 16, fontWeight: '600' },
});
