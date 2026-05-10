import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Item, ItemType } from '../game/equipment/item';
import { equip, unequip } from '../game/equipment/inventory';
import {
  RunState,
  advanceStage,
  healPlayer,
  moveTo,
  pickupReward,
  resolveBattle,
  resolveEvent,
  startRun,
} from '../game/run';

export type Screen =
  | { name: 'title' }
  | { name: 'map' }
  | { name: 'battle'; nodeId: string }
  | { name: 'event'; nodeId: string }
  | { name: 'reward'; item: Item; fromBoss: boolean }
  | { name: 'inventory' }
  | { name: 'end'; status: 'won' | 'lost' };

interface RunStore {
  run: RunState | null;
  screen: Screen;

  newRun: () => void;
  abandonRun: () => void;
  goTo: (screen: Screen) => void;

  doMoveTo: (nodeId: string) => void;
  doResolveBattle: (playerHpAfter: number) => void;
  doResolveEvent: () => void;
  doPickupReward: (item: Item) => boolean;
  doAdvanceStage: () => void;
  doHealPlayer: (amount: number) => void;

  doEquip: (inventoryIndex: number) => void;
  doUnequip: (type: ItemType) => boolean;
}

export const useRunStore = create<RunStore>()(
  persist(
    (set, get) => ({
      run: null,
      screen: { name: 'title' },

      newRun: () => set({ run: startRun(), screen: { name: 'map' } }),
      abandonRun: () => set({ run: null, screen: { name: 'title' } }),
      goTo: (screen) => set({ screen }),

      doMoveTo: (nodeId) => {
        const { run } = get();
        if (!run) return;
        set({ run: moveTo(run, nodeId) });
      },
      doResolveBattle: (hp) => {
        const { run } = get();
        if (!run) return;
        set({ run: resolveBattle(run, hp) });
      },
      doResolveEvent: () => {
        const { run } = get();
        if (!run) return;
        set({ run: resolveEvent(run) });
      },
      doPickupReward: (item) => {
        const { run } = get();
        if (!run) return false;
        const next = pickupReward(run, item);
        if (!next) return false;
        set({ run: next });
        return true;
      },
      doAdvanceStage: () => {
        const { run } = get();
        if (!run) return;
        set({ run: advanceStage(run) });
      },
      doHealPlayer: (amount) => {
        const { run } = get();
        if (!run) return;
        set({ run: healPlayer(run, amount) });
      },

      doEquip: (idx) => {
        const { run } = get();
        if (!run) return;
        set({ run: { ...run, loadout: equip(run.loadout, idx) } });
      },
      doUnequip: (type) => {
        const { run } = get();
        if (!run) return false;
        const next = unequip(run.loadout, type);
        if (!next) return false;
        set({ run: { ...run, loadout: next } });
        return true;
      },
    }),
    {
      name: 'run-store',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
