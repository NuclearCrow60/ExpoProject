import { Stats, sumStats, ZERO_STATS } from '../character/stats';
import { Item, ItemType, itemStats } from './item';

export const INVENTORY_SIZE = 6;

export interface Loadout {
  inventory: (Item | null)[];
  equipment: Record<ItemType, Item | null>;
}

export function emptyLoadout(): Loadout {
  return {
    inventory: Array(INVENTORY_SIZE).fill(null),
    equipment: { weapon: null, armor: null, accessory: null, boots: null },
  };
}

export function isInventoryFull(loadout: Loadout): boolean {
  return loadout.inventory.every((slot) => slot !== null);
}

export function pickup(loadout: Loadout, item: Item): Loadout | null {
  const idx = loadout.inventory.indexOf(null);
  if (idx === -1) return null;
  const inventory = [...loadout.inventory];
  inventory[idx] = item;
  return { ...loadout, inventory };
}

export function discard(loadout: Loadout, inventoryIndex: number): Loadout {
  if (!loadout.inventory[inventoryIndex]) return loadout;
  const inventory = [...loadout.inventory];
  inventory[inventoryIndex] = null;
  return { ...loadout, inventory };
}

export function equip(loadout: Loadout, inventoryIndex: number): Loadout {
  const item = loadout.inventory[inventoryIndex];
  if (!item) return loadout;

  const previous = loadout.equipment[item.type];
  const inventory = [...loadout.inventory];
  inventory[inventoryIndex] = previous;

  return {
    ...loadout,
    inventory,
    equipment: { ...loadout.equipment, [item.type]: item },
  };
}

export function unequip(loadout: Loadout, type: ItemType): Loadout | null {
  const item = loadout.equipment[type];
  if (!item) return loadout;

  const idx = loadout.inventory.indexOf(null);
  if (idx === -1) return null;

  const inventory = [...loadout.inventory];
  inventory[idx] = item;
  return {
    ...loadout,
    inventory,
    equipment: { ...loadout.equipment, [type]: null },
  };
}

export function swapInventory(loadout: Loadout, i: number, j: number): Loadout {
  if (i === j) return loadout;
  const inventory = [...loadout.inventory];
  [inventory[i], inventory[j]] = [inventory[j], inventory[i]];
  return { ...loadout, inventory };
}

export function equippedItems(loadout: Loadout): Item[] {
  return Object.values(loadout.equipment).filter((i): i is Item => i !== null);
}

export function equippedStats(loadout: Loadout): Stats {
  const items = equippedItems(loadout);
  if (items.length === 0) return { ...ZERO_STATS };
  return sumStats(...items.map(itemStats));
}
