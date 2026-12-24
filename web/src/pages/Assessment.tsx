import { FormEvent, useState } from 'react';
import bankJson from '../../../shared/assessment.public.json';
import History from '../assessment/History';
import Results from '../assessment/Results';
import { evaluate, formatDateTime, toHistoryItem, withDeltas } from '../assessment/scoring';
import type { Answers, Bank } from '../assessment/types';
import Wizard from '../assessment/Wizard';
import { api, useService } from '../lib';
import '../assessment/assessment.css';

const bank = bankJson as unknown as Bank;
const KEY = 'qgb-assessment-history';
interface Run { id: string; completed_at: string; version: string; answers: Answers }

/** History stays in this browser only; scores are recomputed from the answers when shown. */
export function loadRuns(): Run[] {
  try {
    const runs = JSON.parse(localStorage.getItem(KEY) ?? '[]') as Run[];
    return Array.isArray(runs) ? runs.filter((r) => r.version === bank.version) : [];
  } catch {
    return [];
  }
}

export default function Assessment() {
  const [tab, setTab] = useState<'assessment' | 'history'>('assessment');
  const [runs, setRuns] = useState(loadRuns);
  const [shown, setShown] = useState<Run | null>(null);
  const [asking, setAsking] = useState(false);
  const [status, setStatus] = useState('');
  const online = useService();

  const complete = (answers: Answers) => {
    const run = { id: crypto.randomUUID(), completed_at: new Date().toISOString(), version: bank.version, answers };
    const next = [run, ...runs].slice(0, 50);
    setRuns(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* history is a convenience; the result still shows */ }
    setShown(run);
    api('/api/assessment', { answers }).catch(() => { /* a static-only deployment has no API; nothing is lost */ });
  };

  const request = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await api('/api/roadmap-request', { name: form.name, email: form.email, company: form.company, message: form.message ?? '', consent: form.consent === 'on', answers: shown?.answers });
      setStatus('Thank you. We will reply by email.');
      setAsking(false);
    } catch (error) {
      setStatus(`${(error as Error).message} You can also email info@quantumguardbridge.com.`);
    }
  };

  return (
    <div className="wrap space-y-4 py-8" lang="en">
      <div role="tablist" className="no-print flex gap-2">
        {([['assessment', 'Assessment'], ['history', 'Progress & History']] as const).map(([key, label]) => (
          <button key={key} role="tab" type="button" aria-selected={tab === key} onClick={() => setTab(key)} className={tab === key ? 'btn-primary' : 'btn-secondary'}>{label}</button>
        ))}
      </div>
      <p className="no-print text-sm text-slate-600">Your history is kept in this browser only. When the site’s service is available, completed answers are also recorded encrypted, without your name.</p>

      {tab === 'history' && (
        <History items={withDeltas(runs.map((r) => toHistoryItem(r.id, r.completed_at, evaluate(bank, r.answers, false))))}
          onOpen={(id) => { setShown(runs.find((r) => r.id === id) ?? null); setTab('assessment'); }} />
      )}
      {tab === 'assessment' && !shown && <Wizard bank={bank} storageKey="qgb-assessment-progress" onComplete={complete} />}
      {tab === 'assessment' && shown && (
        <>
          <Results result={evaluate(bank, shown.answers, false)} completedAt={formatDateTime(shown.completed_at)}
            onRestart={() => { setShown(null); setStatus(''); }} onRequestRoadmap={() => setAsking(true)}
            upgradeCta={<div className="flex flex-wrap gap-3"><a className="btn-primary" href="/upgrade/">Upgrade to unlock every step</a>{online !== false && <a className="btn-secondary" href="/scan/">Try 5 Free Scans</a>}</div>} />
          {asking && online === false && (
            <p className="card no-print" role="status">To request a personalized roadmap, email <a className="underline" href="mailto:info@quantumguardbridge.com?subject=Roadmap%20request">info@quantumguardbridge.com</a>.</p>
          )}
          {asking && online !== false && (
            <form onSubmit={request} className="card no-print grid gap-3 sm:grid-cols-2">
              <h2 className="text-xl font-bold sm:col-span-2">Request Personalized Roadmap</h2>
              <label>Name<input className="field" name="name" required maxLength={120} autoComplete="name" /></label>
              <label>Work email<input className="field" name="email" type="email" required maxLength={254} autoComplete="email" /></label>
              <label className="sm:col-span-2">Company<input className="field" name="company" required maxLength={160} autoComplete="organization" /></label>
              <label className="sm:col-span-2">Anything we should know (optional)<textarea className="field" name="message" maxLength={2000} rows={3} /></label>
              <label className="flex gap-2 text-sm sm:col-span-2"><input type="checkbox" name="consent" required /> <span>Send these details and my answers to QuantumGuard Bridge. See <a className="underline" href="/privacy/">privacy</a>.</span></label>
              <button className="btn-primary sm:col-span-2">Send request</button>
            </form>
          )}
          {status && <p role="status" className="card">{status}</p>}
        </>
      )}
    </div>
  );
}
