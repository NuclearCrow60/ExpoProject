import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { effectiveStats } from '../game/run';
import { Item, ItemType } from '../game/equipment/item';
import { useRunStore } from '../state/runStore';
import { colors } from './theme';

const SLOT_ORDER: ItemType[] = ['weapon', 'armor', 'accessory', 'boots'];

export function InventoryScreen() {
  const run = useRunStore((s) => s.run);
  const goTo = useRunStore((s) => s.goTo);
  const doEquip = useRunStore((s) => s.doEquip);
  const doUnequip = useRunStore((s) => s.doUnequip);

  if (!run) return null;
  const stats = effectiveStats(run);

  const back = () => goTo({ name: 'map' });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={back} style={styles.backBtn}>
          <Text style={styles.backText}>← 닫기</Text>
        </Pressable>
        <Text style={styles.title}>인벤토리</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <Section title="현재 스텟">
          <View style={styles.statsGrid}>
            <Stat label="HP" value={`${run.player.currentHp}/${stats.maxHp}`} />
            <Stat label="ATK" value={stats.atk} />
            <Stat label="DEF" value={stats.def} />
            <Stat label="SPD" value={stats.spd} />
            <Stat label="CRIT%" value={stats.critRate} />
            <Stat label="CDMG%" value={stats.critDmg} />
          </View>
        </Section>

        <Section title="장비 (탭하면 해제)">
          <View style={styles.row}>
            {SLOT_ORDER.map((type) => (
              <Pressable
                key={type}
                style={[styles.slot, run.loadout.equipment[type] && styles.slotFilled]}
                onPress={() => doUnequip(type)}
              >
                <Text style={styles.slotLabel}>{type}</Text>
                <ItemView item={run.loadout.equipment[type]} compact />
              </Pressable>
            ))}
          </View>
        </Section>

        <Section title="가방 (탭하면 장착)">
          <View style={styles.bag}>
            {run.loadout.inventory.map((item, i) => (
              <Pressable
                key={i}
                style={[styles.slot, item && styles.slotFilled]}
                onPress={() => doEquip(i)}
                disabled={!item}
              >
                <Text style={styles.slotLabel}>#{i + 1}</Text>
                <ItemView item={item} compact />
              </Pressable>
            ))}
          </View>
        </Section>
      </ScrollView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function ItemView({ item, compact }: { item: Item | null; compact?: boolean }) {
  if (!item) return <Text style={styles.empty}>—</Text>;
  const gradeColor =
    item.grade === 'legendary' ? colors.legendary
    : item.grade === 'epic' ? colors.epic
    : item.grade === 'rare' ? colors.rare
    : colors.common;
  return (
    <View style={styles.itemView}>
      <Text style={[styles.itemName, { color: gradeColor }]} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={styles.itemMain}>
        {compact ? `+${item.mainStat.value}` : `${item.mainStat.key} +${item.mainStat.value}`}
      </Text>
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
  backBtn: { padding: 6 },
  backText: { color: colors.primary, fontSize: 15 },
  title: { color: colors.fg, fontSize: 18, fontWeight: '600' },
  body: { padding: 16, gap: 24 },
  section: { gap: 8 },
  sectionTitle: { color: colors.muted, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stat: {
    backgroundColor: colors.card,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    minWidth: 90,
  },
  statLabel: { color: colors.muted, fontSize: 11 },
  statValue: { color: colors.fg, fontSize: 16, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 8 },
  bag: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: {
    width: 80,
    height: 80,
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 6,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
  },
  slotFilled: { borderColor: colors.primary },
  slotLabel: { color: colors.muted, fontSize: 10 },
  empty: { color: colors.muted, fontSize: 18 },
  itemView: { alignItems: 'center', gap: 2 },
  itemName: { fontSize: 11, fontWeight: '600', maxWidth: 70 },
  itemMain: { color: colors.muted, fontSize: 10 },
});
