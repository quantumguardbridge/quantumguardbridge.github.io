export interface Question { id: string; title: string; prompt: string; levels: string[]; steps: { low: string; mid: string; high: string } }
export interface Dimension {
  id: string; number: string; title: string; description: string; questions: Question[];
  roadmap: { d30: string[]; d60: string[]; d90: string[] };
}
export interface Tier { floor: number; label: string; diagnosis: string }
export interface Bank {
  version: string; minutes: number; scale: { min: number; max: number; low: string; high: string };
  tiers: Tier[]; dimensions: Dimension[]; unlocked?: boolean;
}
export type Answers = Record<string, number>;
export interface DimensionResult {
  id: string; number?: string; title: string; score: number; tier?: string;
  questions?: { id: string; title: string; value: number; score: number }[]; next_steps?: string[];
}
export interface Roadmap {
  dimension_id: string; dimension_title: string; unlocked: boolean;
  d30: string[]; d60: string[]; d90: string[]; d30_locked: number; d60_locked: number; d90_locked: number;
}
export interface Result {
  version: string; total_score: number; tier: string; diagnosis: string; dimensions: DimensionResult[];
  ranking: string[]; top_strength: string; primary_focus: string; roadmap: Roadmap;
}
export interface HistoryItem {
  id: string; completed_at: string; total_score: number; tier: string; delta: number | null;
  dimension_scores: Record<string, number>; completed_by?: string;
}
