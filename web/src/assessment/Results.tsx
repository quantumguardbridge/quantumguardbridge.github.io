import { ReactNode } from 'react';
import { Download, Lock, RotateCcw, Send } from 'lucide-react';
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';
import { scoreTone } from './scoring';
import type { Result } from './types';

interface Props {
  result: Result;
  completedAt?: string;
  onRestart: () => void;
  onRequestRoadmap?: () => void;
  onDownload?: () => void; // defaults to the print dialog
  upgradeCta?: ReactNode;
}

const card = 'rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900';
export const SHORT: Record<string, string> = {
  inventory: 'Inventory', algorithm: 'Algorithms', data: 'Data & HNDL', hybrid: 'Hybrid', pki: 'Keys & PKI', vendor: 'Vendors', compliance: 'Compliance', governance: 'Governance',
};

export default function Results({ result, completedAt, onRestart, onRequestRoadmap, onDownload, upgradeCta }: Props) {
  const byId = Object.fromEntries(result.dimensions.map((d) => [d.id, d]));
  const strength = byId[result.top_strength];
  const focus = byId[result.primary_focus];
  const level = strength.score === focus.score; // every dimension equal: naming a strongest or weakest would be arbitrary
  const radar = result.dimensions.map((d) => ({ dimension: SHORT[d.id] ?? d.title, score: d.score }));
  const periods = [['Days 1–30', 'd30'], ['Days 31–60', 'd60'], ['Days 61–90', 'd90']] as const;

  return (
    <div className="assessment-report space-y-4">
      <section className={card}>
        <p className="text-sm uppercase tracking-wider text-slate-500">Overall score (self-assessed){completedAt ? ` · ${completedAt}` : ''}</p>
        <p className="text-6xl font-bold text-teal-700 dark:text-teal-300">{result.total_score}<span className="text-2xl text-slate-400"> / 100</span></p>
        <p className="text-xl font-semibold">{result.tier}</p>
        <p className="mt-2 max-w-3xl text-slate-700 dark:text-slate-200">{level ? result.diagnosis.split(' Strongest:')[0] + ' All eight dimensions scored the same.' : result.diagnosis}</p>
      </section>

      <section className={card}>
        <h3 className="font-semibold">Category overview</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radar} outerRadius="72%">
              <PolarGrid />
              <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11, fill: 'currentColor' }} />
              <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} angle={90} />
              <Radar dataKey="score" name="Score" stroke="#0f766e" fill="#14b8a6" fillOpacity={0.35} isAnimationActive={false} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <header className="bg-slate-900 px-5 py-3 font-semibold text-white">Your Organization Ranking</header>
        <ul className="space-y-2 p-5">
          {result.ranking.map((id) => (
            <li key={id} className="grid grid-cols-[minmax(8rem,14rem)_1fr_3rem] items-center gap-3 text-sm">
              <span>{byId[id].title}</span>
              <span className="h-3 rounded-full bg-slate-200 dark:bg-slate-800"><span className="block h-3 rounded-full bg-teal-600" style={{ width: `${byId[id].score}%` }} /></span>
              <b className="text-right tabular-nums">{byId[id].score}</b>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className={`${card} border-l-4 !border-l-emerald-600`}>
          <p className="text-sm uppercase tracking-wider text-slate-500">Top strength</p>
          <p className="text-lg font-semibold">{level ? 'No single strongest area' : `${strength.title} · ${strength.score}`}</p>
        </section>
        <section className={`${card} border-l-4 !border-l-orange-600`}>
          <p className="text-sm uppercase tracking-wider text-slate-500">Primary focus</p>
          <p className="text-lg font-semibold">{level ? 'No single weakest area' : `${focus.title} · ${focus.score}`}</p>
        </section>
      </div>

      <section className={card}>
        <h3 className="font-semibold">30-60-90 day roadmap: {result.roadmap.dimension_title}</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {periods.map(([label, key]) => (
            <div key={key} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">{label}</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">{result.roadmap[key].map((step) => <li key={step}>{step}</li>)}</ul>
              {result.roadmap[`${key}_locked`] > 0 && (
                <div className="mt-2">
                  {/* Placeholder bars only: the locked text is never sent to this page. */}
                  <div aria-hidden="true" className="space-y-2 blur-[3px]">{Array.from({ length: result.roadmap[`${key}_locked`] }, (_, i) => <div key={i} className="h-3 rounded bg-slate-300 dark:bg-slate-600" />)}</div>
                  <p className="mt-2 flex items-center gap-1 text-xs text-slate-500"><Lock className="h-3 w-3" />{result.roadmap[`${key}_locked`]} more steps locked</p>
                </div>
              )}
            </div>
          ))}
        </div>
        {!result.roadmap.unlocked && upgradeCta && <div className="no-print mt-3">{upgradeCta}</div>}
      </section>

      <section className={card}>
        <h3 className="font-semibold">8 × 3 heatmap</h3>
        <table className="mt-3 w-full table-fixed border-separate border-spacing-1 text-xs">
          <tbody>
            {result.dimensions.map((d) => (
              <tr key={d.id}>
                <th scope="row" className="w-28 text-left font-semibold">{SHORT[d.id] ?? d.title}</th>
                {d.questions?.map((q) => (
                  <td key={q.id} className={`rounded-md p-2 align-top ${scoreTone(q.score)}`}>
                    <span className="block">{q.title}</span><b className="text-base tabular-nums">{q.score}</b>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="no-print flex flex-wrap gap-3">
        <button type="button" onClick={() => (onDownload ?? (() => window.print()))()} className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white"><Download className="h-4 w-4" /> Download / Save PDF Report</button>
        {onRequestRoadmap && <button type="button" onClick={onRequestRoadmap} className="inline-flex items-center gap-2 rounded-lg border border-teal-700 px-4 py-2 font-semibold text-teal-800 dark:text-teal-200"><Send className="h-4 w-4" /> Request Personalized Roadmap</button>}
        <button type="button" onClick={onRestart} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 dark:border-slate-600"><RotateCcw className="h-4 w-4" /> Start Over</button>
      </div>
    </div>
  );
}
