import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Save } from 'lucide-react';
import { dimensionResult } from './scoring';
import type { Answers, Bank } from './types';

interface Props {
  bank: Bank;
  storageKey: string;
  onComplete: (answers: Answers) => void | Promise<void>;
  busy?: boolean;
  canSubmit?: boolean;
}

interface Saved { version: string; answers: Answers; phase: number }

function load(key: string, version: string): Saved | null {
  try {
    const saved = JSON.parse(window.localStorage.getItem(key) ?? 'null') as Saved | null;
    return saved && saved.version === version ? saved : null;
  } catch {
    return null;
  }
}

export default function Wizard({ bank, storageKey, onComplete, busy = false, canSubmit = true }: Props) {
  const [saved] = useState(() => load(storageKey, bank.version));
  const [answers, setAnswers] = useState<Answers>(saved?.answers ?? {});
  const [phase, setPhase] = useState<number | null>(null); // null = intro screen
  const [feedback, setFeedback] = useState(false);
  const [note, setNote] = useState('');
  const top = useRef<HTMLDivElement>(null);
  const total = bank.dimensions.length * 3;
  const answered = Object.keys(answers).length;
  const minutesLeft = Math.ceil(((total - answered) / total) * bank.minutes);

  useEffect(() => { top.current?.scrollIntoView?.({ block: 'start' }); }, [phase, feedback]);

  const save = () => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ version: bank.version, answers, phase: phase ?? 0 } satisfies Saved));
      setNote('Progress saved in this browser.');
    } catch {
      setNote('This browser would not store your progress.');
    }
  };

  if (phase === null) {
    return (
      <section ref={top} className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-3xl font-bold tracking-tight">PQC Readiness Assessment</h2>
        <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
          A self-assessment of how ready your organisation is for post-quantum cryptography. The result reflects your answers; it is not a technical scan or a certification.
        </p>
        <dl className="mt-6 grid max-w-xl grid-cols-3 gap-3">
          {[['8', 'Dimensions'], [String(total), 'Questions'], [`~${bank.minutes}`, 'Minutes']].map(([value, label]) => (
            <div key={label} className="rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
              <dt className="text-xs uppercase tracking-wider text-slate-600 dark:text-slate-400">{label}</dt>
              <dd className="text-3xl font-bold text-teal-700 dark:text-teal-300">{value}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-6 font-semibold">What you'll get</h3>
        <ul className="mt-2 grid gap-1 text-slate-600 sm:grid-cols-2 dark:text-slate-300">
          {['A 0–100 score and maturity level', 'A radar chart across 8 dimensions', 'A heatmap of all 24 answers', 'Next steps per dimension', 'A 30-60-90 day roadmap'].map((item) => (
            <li key={item} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-teal-600" />{item}</li>
          ))}
        </ul>
        <button type="button" onClick={() => setPhase(saved?.phase ?? 0)} className="mt-8 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800">
          {answered ? `Resume assessment (${answered}/${total})` : 'Start Assessment'} <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    );
  }

  const dimension = bank.dimensions[phase];
  const complete = dimension.questions.every((q) => answers[q.id]);
  const last = phase === bank.dimensions.length - 1;
  const result = feedback && complete ? dimensionResult(bank, dimension, answers) : null;

  return (
    <div ref={top} className="grid gap-6 lg:grid-cols-[17rem_1fr]">
      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 lg:sticky lg:top-4 dark:border-slate-700 dark:bg-slate-900">
        <ol className="space-y-1 text-sm">
          {bank.dimensions.map((d, index) => {
            const done = d.questions.every((q) => answers[q.id]);
            return (
              <li key={d.id}>
                <button type="button" aria-current={index === phase ? 'step' : undefined} onClick={() => { setPhase(index); setFeedback(false); }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left ${index === phase ? 'bg-teal-700 font-semibold text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                  <span className="w-6 text-xs tabular-nums opacity-70">{d.number}</span>
                  <span className={done && index !== phase ? 'line-through opacity-60' : ''}>{d.title}</span>
                  {done && <Check aria-label="completed" className="ml-auto h-4 w-4 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 border-t border-slate-200 pt-3 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">{dimension.description}</p>
        <button type="button" onClick={save} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600">
          <Save className="h-4 w-4" /> Save Progress
        </button>
        {note && <p role="status" className="mt-2 text-xs text-slate-500">{note}</p>}
      </aside>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm text-slate-600 dark:text-slate-300">
            <span>Phase {dimension.number} of 08 · {answered}/{total} answered</span>
            <span>{minutesLeft ? `about ${minutesLeft} min left` : 'all answered'}</span>
          </div>
          <div role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered} className="mt-1 h-2 rounded-full bg-slate-200 dark:bg-slate-800">
            <div className="h-2 rounded-full bg-teal-600 transition-all" style={{ width: `${(answered / total) * 100}%` }} />
          </div>
        </div>

        {result ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-sm uppercase tracking-wider text-slate-500">{dimension.number} · {dimension.title}</p>
            <p className="mt-1 text-5xl font-bold text-teal-700 dark:text-teal-300">{result.score}<span className="text-xl text-slate-400"> / 100</span></p>
            <p className="text-lg font-semibold">{result.tier}</p>
            <h3 className="mt-4 font-semibold">Next steps</h3>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-700 dark:text-slate-200">{result.next_steps!.map((step) => <li key={step}>{step}</li>)}</ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => setFeedback(false)} className="rounded-lg border border-slate-300 px-4 py-2 dark:border-slate-600">Change answers</button>
              <button type="button" disabled={busy || (last && (answered < total || !canSubmit))}
                onClick={async () => {
                  if (!last) { setPhase(phase + 1); setFeedback(false); return; }
                  await onComplete(answers);
                  window.localStorage.removeItem(storageKey);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2 font-semibold text-white disabled:opacity-50">
                {last ? (busy ? 'Saving…' : 'See results') : `Continue to ${bank.dimensions[phase + 1].title}`} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            {last && answered < total && <p role="status" className="mt-2 text-sm text-amber-700">{total - answered} question(s) are still unanswered; pick them from the list.</p>}
            {last && !canSubmit && <p role="status" className="mt-2 text-sm text-amber-700">Your role is read-only, so this assessment cannot be saved.</p>}
          </section>
        ) : (
          <>
            {dimension.questions.map((q) => (
              <fieldset key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                <legend className="sr-only">{q.title}</legend>
                <h3 className="font-semibold">{q.title}</h3>
                <p className="text-slate-600 dark:text-slate-300">{q.prompt}</p>
                <div role="radiogroup" aria-label={q.title} className="mt-3 grid grid-cols-9 gap-1">
                  {q.levels.map((_, index) => {
                    const value = index + 1;
                    const picked = answers[q.id] === value;
                    return (
                      <button key={value} type="button" role="radio" aria-checked={picked}
                        onClick={() => setAnswers((current) => ({ ...current, [q.id]: value }))}
                        className={`rounded-lg border py-2 text-sm font-semibold ${picked ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 hover:border-teal-600 dark:border-slate-600'}`}>
                        {value}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1 flex justify-between text-xs text-slate-500"><span>1: {bank.scale.low}</span><span>9: {bank.scale.high}</span></div>
                <p aria-live="polite" className="mt-2 min-h-[2.5rem] rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800">
                  {answers[q.id] ? <><b>Level {answers[q.id]}:</b> {q.levels[answers[q.id] - 1]}</> : <span className="text-slate-500">Choose a number to see what that level means.</span>}
                </p>
              </fieldset>
            ))}
            <div className="flex justify-between">
              <button type="button" disabled={phase === 0} onClick={() => setPhase(phase - 1)} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-40 dark:border-slate-600"><ArrowLeft className="h-4 w-4" /> Back</button>
              <button type="button" disabled={!complete} onClick={() => setFeedback(true)} className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2 font-semibold text-white disabled:opacity-50">Show {dimension.title} score <ArrowRight className="h-4 w-4" /></button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
