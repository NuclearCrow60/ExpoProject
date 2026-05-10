import { useRunStore } from '../state/runStore';
import { BattleScreen } from '../screens/BattleScreen';
import { EndScreen } from '../screens/EndScreen';
import { EventScreen } from '../screens/EventScreen';
import { InventoryScreen } from '../screens/InventoryScreen';
import { MapScreen } from '../screens/MapScreen';
import { RewardScreen } from '../screens/RewardScreen';
import { TitleScreen } from '../screens/TitleScreen';

export function RootNavigator() {
  const screen = useRunStore((s) => s.screen);

  switch (screen.name) {
    case 'title': return <TitleScreen />;
    case 'map': return <MapScreen />;
    case 'battle': return <BattleScreen />;
    case 'event': return <EventScreen />;
    case 'reward': return <RewardScreen />;
    case 'inventory': return <InventoryScreen />;
    case 'end': return <EndScreen />;
  }
}
