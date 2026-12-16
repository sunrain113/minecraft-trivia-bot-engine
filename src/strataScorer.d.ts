export interface PickScore {
  blocks: number;
  tier: string;
}

export interface RunEvaluation {
  totalBlocks: number;
  yLevel: number;
  reachedBedrock: boolean;
  rank: string;
}

export function mulberry32(seed: number): () => number;
export function hashString(str: string): number;
export function calcPickPct(rarity: number): number;
export function scorePickPct(pickPct: number): PickScore;
export function evaluateRun(totalBlocks: number): RunEvaluation;
