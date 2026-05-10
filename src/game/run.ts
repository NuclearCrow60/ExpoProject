import { Stats, makeStats, sumStats } from './character/stats';
import { Loadout, emptyLoadout, equippedStats, pickup } from './equipment/inventory';
import { Item } from './equipment/item';
import { MapNode, StageMap } from './stage/node';
import { generateStageMap, getReachable } from './stage/map';

export const FINAL_STAGE = 5;

export interface PlayerState {
  name: string;
  baseStats: Stats;
  currentHp: number;
}

export type RunStatus = 'active' | 'won' | 'lost';

export interface RunState {
  player: PlayerState;
  loadout: Loadout;
  relics: string[];
  stage: number;
  map: StageMap;
  currentNodeId: string;
  resolved: boolean;
  status: RunStatus;
}

export interface StartRunOptions {
  playerName?: string;
  baseStats?: Stats;
  rng?: () => number;
}

export function startRun(options: StartRunOptions = {}): RunState {
  const baseStats =
    options.baseStats ?? makeStats({ maxHp: 100, atk: 10, def: 5, spd: 10 });
  const player: PlayerState = {
    name: options.playerName ?? '플레이어',
    baseStats,
    currentHp: baseStats.maxHp,
  };
  const map = generateStageMap(1, { rng: options.rng });
  return {
    player,
    loadout: emptyLoadout(),
    relics: [],
    stage: 1,
    map,
    currentNodeId: map.startId,
    resolved: true,
    status: 'active',
  };
}

export function currentNode(state: RunState): MapNode {
  return state.map.nodes[state.currentNodeId];
}

export function effectiveStats(state: RunState): Stats {
  return sumStats(state.player.baseStats, equippedStats(state.loadout));
}

export function getChoices(state: RunState): MapNode[] {
  if (!state.resolved || state.status !== 'active') return [];
  return getReachable(state.map, state.currentNodeId);
}

export function moveTo(state: RunState, nodeId: string): RunState {
  if (state.status !== 'active') {
    throw new Error(`run is ${state.status}`);
  }
  if (!state.resolved) {
    throw new Error(`current node ${state.currentNodeId} is not resolved`);
  }
  const choices = getReachable(state.map, state.currentNodeId);
  if (!choices.some((c) => c.id === nodeId)) {
    throw new Error(`${nodeId} not reachable from ${state.currentNodeId}`);
  }
  return { ...state, currentNodeId: nodeId, resolved: false };
}

export function resolveBattle(state: RunState, playerHpAfter: number): RunState {
  const player: PlayerState = { ...state.player, currentHp: Math.max(0, playerHpAfter) };
  if (player.currentHp === 0) {
    return { ...state, player, resolved: true, status: 'lost' };
  }
  return { ...state, player, resolved: true };
}

export function resolveEvent(state: RunState): RunState {
  return { ...state, resolved: true };
}

export function pickupReward(state: RunState, item: Item): RunState | null {
  const next = pickup(state.loadout, item);
  if (!next) return null;
  return { ...state, loadout: next };
}

export function healPlayer(state: RunState, amount: number): RunState {
  const maxHp = effectiveStats(state).maxHp;
  return {
    ...state,
    player: {
      ...state.player,
      currentHp: Math.min(maxHp, state.player.currentHp + amount),
    },
  };
}

export interface AdvanceStageOptions {
  rng?: () => number;
}

export function advanceStage(state: RunState, options: AdvanceStageOptions = {}): RunState {
  if (state.status !== 'active') {
    throw new Error(`run is ${state.status}`);
  }
  const cur = currentNode(state);
  if (cur.type !== 'boss' || !state.resolved) {
    throw new Error('cannot advance — not at a resolved boss');
  }
  if (state.stage >= FINAL_STAGE) {
    return { ...state, status: 'won' };
  }
  const nextStage = state.stage + 1;
  const map = generateStageMap(nextStage, { rng: options.rng });
  return {
    ...state,
    stage: nextStage,
    map,
    currentNodeId: map.startId,
    resolved: true,
  };
}
