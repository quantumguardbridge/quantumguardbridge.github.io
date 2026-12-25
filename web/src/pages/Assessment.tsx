import { FormEvent, useState } from 'react';
import bankJson from '../../../shared/assessment.public.json';
import History from '../assessment/History';
import Results from '../assessment/Results';
import { evaluate, formatDateTime, toHistoryItem, withDeltas } from '../assessment/scoring';
import type { Answers, Bank } from '../assessment/types';
import Wizard from '../assessment/Wizard';
import { saveLead } from '../leads';
import { api, useService, useT } from '../lib';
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
  const { lang, t, to } = useT();
  const [tab, setTab] = useState<'assessment' | 'history'>('assessment');
  const [runs, setRuns] = useState(loadRuns);
  const [shown, setShown] = useState<Run | null>(null);
  const [asking, setAsking] = useState(false);
  const [status, setStatus] = useState('');
  const [gate, setGate] = useState(false);
  const [saving, setSaving] = useState(false);

  // One entry per browser session; printing waits for the form to close.
  const print = () => setTimeout(() => window.print(), 50);
  const download = () => { if (sessionStorage.getItem('qgb-report-lead')) window.print(); else setGate(true); };
  const submitLead = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email')).trim();
    const role = String(form.get('role')).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !role) { setStatus(t('Enter a valid email address and your role.', 'Entrez une adresse courriel valide et votre rôle.')); return; }
    setSaving(true); setStatus('');
    // A failure on our side must not keep the visitor from their report.
    if (await saveLead(email, role)) sessionStorage.setItem('qgb-report-lead', '1');
    setSaving(false); setGate(false); print();
  };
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
      setStatus(t('Thank you. We will reply by email.', 'Merci. Nous vous répondrons par courriel.'));
      setAsking(false);
    } catch (error) {
      setStatus(`${(error as Error).message} ${t('You can also email', 'Vous pouvez aussi écrire à')} info@quantumguardbridge.com.`);
    }
  };

  return (
    <div className="wrap space-y-4 py-8">
      {lang === 'fr' && <p className="card no-print">Le questionnaire et le rapport sont offerts en anglais seulement pour le moment.</p>}
      <div role="tablist" className="no-print flex gap-2">
        {([['assessment', t('Assessment', 'Évaluation')], ['history', t('Progress & History', 'Progrès et historique')]] as const).map(([key, label]) => (
          <button key={key} role="tab" type="button" aria-selected={tab === key} onClick={() => setTab(key)} className={tab === key ? 'btn-primary' : 'btn-secondary'}>{label}</button>
        ))}
      </div>
      <p className="no-print text-sm text-slate-600">{t('Your history is kept in this browser only. When the site’s service is available, completed answers are also recorded encrypted, without your name.', 'Votre historique est conservé uniquement dans ce navigateur. Lorsque le service du site est offert, les réponses terminées sont aussi enregistrées sous forme chiffrée, sans votre nom.')}</p>

      {tab === 'history' && (
        <History items={withDeltas(runs.map((r) => toHistoryItem(r.id, r.completed_at, evaluate(bank, r.answers, false))))}
          onOpen={(id) => { setShown(runs.find((r) => r.id === id) ?? null); setTab('assessment'); }} />
      )}
      {tab === 'assessment' && !shown && <Wizard bank={bank} storageKey="qgb-assessment-progress" onComplete={complete} />}
      {tab === 'assessment' && shown && (
        <>
          <Results result={evaluate(bank, shown.answers, false)} completedAt={formatDateTime(shown.completed_at)}
            onRestart={() => { setShown(null); setStatus(''); setGate(false); }} onDownload={download} onRequestRoadmap={() => setAsking(true)}
            upgradeCta={<div className="flex flex-wrap gap-3"><a className="btn-primary" href={to('/upgrade/')}>{t('Upgrade to unlock every step', 'Passez à un forfait payant pour voir toutes les étapes')}</a>{online !== false && <a className="btn-secondary" href={to('/scan/')}>{t('Try 5 Free Scans', 'Profitez de 5 analyses gratuites')}</a>}</div>} />
          {gate && (
            <form method="post" onSubmit={submitLead} noValidate className="card no-print grid gap-3 sm:grid-cols-2" aria-label={t('Download your report', 'Télécharger votre rapport')}>
              <h2 className="text-xl font-bold sm:col-span-2">{t('Download your report', 'Télécharger votre rapport')}</h2>
              <label>{t('Email', 'Courriel')}<input className="field" name="email" type="email" required maxLength={254} autoComplete="email" autoFocus /></label>
              <label>{t('Your role', 'Votre rôle')}<input className="field" name="role" required maxLength={100} list="roles" autoComplete="organization-title" /></label>
              <datalist id="roles">{['CISO', 'Security architect', 'IT manager', 'Developer', 'Compliance or risk officer', 'Consultant', 'Researcher or student', 'Executive'].map((r) => <option key={r} value={r} />)}</datalist>
              <p className="text-sm text-slate-600 sm:col-span-2">{t('Your email and role are encrypted in this browser, then stored in our Google Sheet so we can follow up. Only we can read them.', 'Votre courriel et votre rôle sont chiffrés dans ce navigateur, puis conservés dans notre feuille Google pour que nous puissions vous recontacter. Nous seuls pouvons les lire.')} <a className="underline" href={to('/privacy/')}>{t('Privacy', 'Confidentialité')}</a></p>
              <button className="btn-primary sm:col-span-2" disabled={saving}>{saving ? t('Saving…', 'Enregistrement…') : t('Continue to download', 'Continuer vers le téléchargement')}</button>
            </form>
          )}
          {asking && online === false && (
            <p className="card no-print" role="status">{t('To request a personalized roadmap, email', 'Pour demander une feuille de route personnalisée, écrivez à')} <a className="underline" href="mailto:info@quantumguardbridge.com?subject=Roadmap%20request">info@quantumguardbridge.com</a>.</p>
          )}
          {asking && online !== false && (
            <form method="post" onSubmit={request} className="card no-print grid gap-3 sm:grid-cols-2">
              <h2 className="text-xl font-bold sm:col-span-2">{t('Request Personalized Roadmap', 'Demander une feuille de route personnalisée')}</h2>
              <label>{t('Name', 'Nom')}<input className="field" name="name" required maxLength={120} autoComplete="name" /></label>
              <label>{t('Work email', 'Courriel professionnel')}<input className="field" name="email" type="email" required maxLength={254} autoComplete="email" /></label>
              <label className="sm:col-span-2">{t('Company', 'Entreprise')}<input className="field" name="company" required maxLength={160} autoComplete="organization" /></label>
              <label className="sm:col-span-2">{t('Anything we should know (optional)', 'Autres renseignements utiles (facultatif)')}<textarea className="field" name="message" maxLength={2000} rows={3} /></label>
              <label className="flex gap-2 text-sm sm:col-span-2"><input type="checkbox" name="consent" required /> <span>{t('Send these details and my answers to QuantumGuard Bridge.', 'J’accepte de transmettre ces renseignements et mes réponses à QuantumGuard Bridge.')} <a className="underline" href={to('/privacy/')}>{t('Privacy', 'Confidentialité')}</a></span></label>
              <button className="btn-primary sm:col-span-2">{t('Send request', 'Envoyer la demande')}</button>
            </form>
          )}
          {status && <p role="status" className="card">{status}</p>}
        </>
      )}
    </div>
  );
}
