// Mirrors backend/app/assessment/engine.py. Both are checked against the same score_vectors.json.
import type { Answers, Bank, Dimension, DimensionResult, HistoryItem, Result } from './types';

export const roundHalfUp = (value: number) => Math.floor(value + 0.5);
export const answerScore = (value: number) => ((value - 1) / 8) * 100;
export const tierFor = (bank: Bank, score: number) => bank.tiers.find((tier) => score >= tier.floor)!;
const band = (score: number) => (score < 40 ? 'low' : score < 70 ? 'mid' : 'high');

export function dimensionResult(bank: Bank, dimension: Dimension, answers: Answers): DimensionResult {
  const questions = dimension.questions.map((q) => ({ id: q.id, title: q.title, value: answers[q.id], score: roundHalfUp(answerScore(answers[q.id])) }));
  const score = roundHalfUp(dimension.questions.reduce((sum, q) => sum + answerScore(answers[q.id]), 0) / 3);
  return {
    id: dimension.id, number: dimension.number, title: dimension.title, score, tier: tierFor(bank, score).label, questions,
    next_steps: dimension.questions.map((q) => q.steps[band(answerScore(answers[q.id]))]),
  };
}

export function evaluate(bank: Bank, answers: Answers, unlocked: boolean): Result {
  const dimensions = bank.dimensions.map((d) => dimensionResult(bank, d, answers));
  const all = bank.dimensions.flatMap((d) => d.questions.map((q) => answerScore(answers[q.id])));
  const total = roundHalfUp(all.reduce((a, b) => a + b, 0) / all.length);
  const ranking = [...dimensions].sort((a, b) => b.score - a.score);
  const weakest = dimensions.reduce((low, item) => (item.score < low.score ? item : low));
  const tier = tierFor(bank, total);
  const plan = bank.dimensions.find((d) => d.id === weakest.id)!.roadmap;
  const cut = (steps: string[]) => (unlocked ? steps : steps.slice(0, 1));
  // A public bank carries only the first action; the number withheld is then fixed at two.
  const locked = () => (unlocked ? 0 : 2);
  return {
    version: bank.version, total_score: total, tier: tier.label,
    diagnosis: `${tier.diagnosis} Strongest: ${ranking[0].title} (${ranking[0].score}). Weakest: ${weakest.title} (${weakest.score}).`,
    dimensions, ranking: ranking.map((d) => d.id), top_strength: ranking[0].id, primary_focus: weakest.id,
    roadmap: {
      dimension_id: weakest.id, dimension_title: weakest.title, unlocked,
      d30: cut(plan.d30), d60: cut(plan.d60), d90: cut(plan.d90), d30_locked: locked(), d60_locked: locked(), d90_locked: locked(),
    },
  };
}

export function toHistoryItem(id: string, completedAt: string, result: Result): Omit<HistoryItem, 'delta'> {
  return {
    id, completed_at: completedAt, total_score: result.total_score, tier: result.tier,
    dimension_scores: Object.fromEntries(result.dimensions.map((d) => [d.id, d.score])),
  };
}

/** Newest first, each with the change from the one before it. */
export function withDeltas(items: Omit<HistoryItem, 'delta'>[]): HistoryItem[] {
  const sorted = [...items].sort((a, b) => b.completed_at.localeCompare(a.completed_at));
  return sorted.map((item, index) => ({ ...item, delta: index + 1 < sorted.length ? item.total_score - sorted[index + 1].total_score : null }));
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  const offset = -date.getTimezoneOffset();
  const zone = `UTC${offset >= 0 ? '+' : '-'}${pad(Math.floor(Math.abs(offset) / 60))}:${pad(Math.abs(offset) % 60)}`;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())} ${zone}`;
}

export const scoreTone = (score: number) =>
  score >= 80 ? 'bg-emerald-700 text-white' : score >= 60 ? 'bg-teal-600 text-white' : score >= 40 ? 'bg-amber-300 text-slate-900' : score >= 20 ? 'bg-orange-500 text-slate-900' : 'bg-red-700 text-white';
