export const NODE_TYPES = ['start', 'normal', 'elite', 'event', 'boss'] as const;
export type NodeType = (typeof NODE_TYPES)[number];

export interface MapNode {
  id: string;
  type: NodeType;
  row: number;
  col: number;
  nextIds: string[];
}

export interface StageMap {
  stage: number;
  rowCount: number;
  startId: string;
  bossId: string;
  nodes: Record<string, MapNode>;
}
