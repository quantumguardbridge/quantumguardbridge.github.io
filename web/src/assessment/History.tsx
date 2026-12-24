import { useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { SHORT } from './Results';
import { formatDateTime } from './scoring';
import type { HistoryItem } from './types';

interface Props { items: HistoryItem[]; onOpen?: (id: string) => void }

const card = 'rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900';
const signed = (value: number) => (value > 0 ? `+${value}` : String(value));

/** Order two picked runs by time, so "Baseline" is always the earlier one. */
export function comparison(items: HistoryItem[], first: string, second: string) {
  const picked = items.filter((i) => i.id === first || i.id === second).sort((a, b) => a.completed_at.localeCompare(b.completed_at));
  if (first === second || picked.length !== 2) return null;
  const [baseline, latest] = picked;
  const rows = Object.keys(latest.dimension_scores).map((id) => ({
    dimension: SHORT[id] ?? id, Baseline: baseline.dimension_scores[id] ?? 0, Latest: latest.dimension_scores[id] ?? 0,
  }));
  return { baseline, latest, rows, delta: latest.total_score - baseline.total_score };
}

export default function History({ items, onOpen }: Props) {
  const [first, setFirst] = useState('');
  const [second, setSecond] = useState('');
  if (!items.length) return <p className={card}>No completed assessments yet. Your history appears here after the first one.</p>;
  const a = first || items[items.length - 1].id;
  const b = second || items[0].id;
  const compared = comparison(items, a, b);
  const trend = [...items].reverse().map((i) => ({ when: formatDateTime(i.completed_at).slice(0, 16), Score: i.total_score }));

  return (
    <div className="space-y-4">
      <section className={card}>
        <h3 className="font-semibold">Score trend</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="when" tick={{ fontSize: 10 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Line type="linear" dataKey="Score" stroke="#0f766e" strokeWidth={2} dot={{ r: 4 }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className={card}>
        <h3 className="font-semibold">All assessments</h3>
        <table className="mt-2 w-full text-left text-sm">
          <thead className="text-slate-500"><tr><th className="py-1">Completed</th><th>Score</th><th>Change</th><th>Level</th><th /></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-t border-slate-200 dark:border-slate-700">
                <td className="py-2"><time dateTime={item.completed_at}>{formatDateTime(item.completed_at)}</time></td>
                <td className="font-semibold tabular-nums">{item.total_score}</td>
                <td className="tabular-nums">{item.delta === null ? 'first' : `${signed(item.delta)} pts`}</td>
                <td>{item.tier}</td>
                <td className="text-right">{onOpen && <button type="button" onClick={() => onOpen(item.id)} className="text-teal-700 underline dark:text-teal-300">Open</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {items.length > 1 && (
        <section className={card}>
          <h3 className="font-semibold">Compare two assessments</h3>
          <div className="mt-2 flex flex-wrap gap-3 text-sm">
            {([['First', a, setFirst], ['Second', b, setSecond]] as const).map(([label, value, set]) => (
              <label key={label} className="flex items-center gap-2">{label}
                <select value={value} onChange={(e) => set(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-600 dark:bg-slate-800">
                  {items.map((item) => <option key={item.id} value={item.id}>{formatDateTime(item.completed_at)} · {item.total_score}</option>)}
                </select>
              </label>
            ))}
          </div>
          {compared ? (
            <>
              <p className="mt-2 text-lg font-semibold">{signed(compared.delta)} pts from Baseline ({compared.baseline.total_score}) to Latest ({compared.latest.total_score})</p>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={compared.rows} outerRadius="70%">
                    <PolarGrid />
                    <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11, fill: 'currentColor' }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} angle={90} />
                    <Radar dataKey="Baseline" stroke="#64748b" fill="#94a3b8" fillOpacity={0.25} strokeDasharray="4 3" isAnimationActive={false} />
                    <Radar dataKey="Latest" stroke="#1d4ed8" fill="#3b82f6" fillOpacity={0.3} isAnimationActive={false} />
                    <Legend />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : <p className="mt-2 text-sm text-slate-500">Pick two different assessments.</p>}
        </section>
      )}
    </div>
  );
}
