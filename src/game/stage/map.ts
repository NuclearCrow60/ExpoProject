import { MapNode, NodeType, StageMap } from './node';

const ROWS_PER_STAGE = 5;

export interface MapGenOptions {
  rng?: () => number;
  rows?: number;
}

export function generateStageMap(stage: number, options: MapGenOptions = {}): StageMap {
  const rng = options.rng ?? Math.random;
  const rowCount = options.rows ?? ROWS_PER_STAGE;

  const nodes: Record<string, MapNode> = {};
  const idOf = (r: number, c: number) => `s${stage}-r${r}c${c}`;

  const startId = idOf(0, 0);
  nodes[startId] = { id: startId, type: 'start', row: 0, col: 0, nextIds: [] };

  const middleRows: string[][] = [];
  for (let r = 1; r < rowCount - 1; r++) {
    const width = 2 + Math.floor(rng() * 2);
    const ids: string[] = [];
    for (let c = 0; c < width; c++) {
      const id = idOf(r, c);
      nodes[id] = { id, type: 'normal', row: r, col: c, nextIds: [] };
      ids.push(id);
    }
    middleRows.push(ids);
  }

  const bossId = idOf(rowCount - 1, 0);
  nodes[bossId] = { id: bossId, type: 'boss', row: rowCount - 1, col: 0, nextIds: [] };

  nodes[startId].nextIds = [...middleRows[0]];

  for (let i = 0; i < middleRows.length - 1; i++) {
    connectRows(middleRows[i], middleRows[i + 1], nodes, rng);
  }
  for (const id of middleRows[middleRows.length - 1]) {
    nodes[id].nextIds = [bossId];
  }

  for (let i = 0; i < middleRows.length; i++) {
    const rowIndex = i + 1;
    for (const id of middleRows[i]) {
      nodes[id].type = rollNodeType(stage, rowIndex, rng);
    }
  }

  return { stage, rowCount, startId, bossId, nodes };
}

function connectRows(
  cur: string[],
  next: string[],
  nodes: Record<string, MapNode>,
  rng: () => number,
): void {
  for (const nodeId of cur) {
    const node = nodes[nodeId];
    const candidates = next.filter((id) => Math.abs(nodes[id].col - node.col) <= 1);
    const targets = candidates.length > 0 ? candidates : [...next];
    const count = 1 + Math.floor(rng() * Math.min(2, targets.length));
    const pool = [...targets];
    const picked: string[] = [];
    for (let i = 0; i < count && pool.length > 0; i++) {
      const idx = Math.floor(rng() * pool.length);
      picked.push(pool.splice(idx, 1)[0]);
    }
    node.nextIds = picked;
  }

  const reached = new Set<string>();
  for (const nodeId of cur) {
    for (const nextId of nodes[nodeId].nextIds) reached.add(nextId);
  }
  for (const nextId of next) {
    if (!reached.has(nextId)) {
      const adder = cur[Math.floor(rng() * cur.length)];
      if (!nodes[adder].nextIds.includes(nextId)) {
        nodes[adder].nextIds.push(nextId);
      }
    }
  }
}

function rollNodeType(stage: number, row: number, rng: () => number): NodeType {
  const weights: Record<Exclude<NodeType, 'start' | 'boss'>, number> =
    row === 1
      ? { normal: 60, elite: 0, event: 40 }
      : { normal: 50, elite: 20 + stage * 5, event: 30 };

  const entries = Object.entries(weights) as [NodeType, number][];
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rng() * total;
  for (const [type, weight] of entries) {
    r -= weight;
    if (r <= 0) return type;
  }
  return 'normal';
}

export function getReachable(map: StageMap, currentId: string): MapNode[] {
  return map.nodes[currentId].nextIds.map((id) => map.nodes[id]);
}

export function getNodesByRow(map: StageMap, row: number): MapNode[] {
  return Object.values(map.nodes)
    .filter((n) => n.row === row)
    .sort((a, b) => a.col - b.col);
}
