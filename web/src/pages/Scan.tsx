import { FormEvent, useEffect, useState } from 'react';
import { CONTACT } from '../components/Layout';
import { api, ApiError, useService, useT } from '../lib';

interface Result {
  host: string; port: number; negotiated_protocol: string | null; negotiated_group: string | null; cipher: string | null;
  protocols: Record<string, string>; hybrid: string; classical_clients: string;
  certificate: { public_key?: string; signature?: string; expires?: string };
}
const TOKEN = 'qgb-trial-token';

export default function Scan() {
  const { t, to } = useT();
  const online = useService();
  const [token, setToken] = useState(() => (typeof window === 'undefined' ? '' : sessionStorage.getItem(TOKEN) ?? ''));
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    api<{ remaining: number }>('/api/trial/quota', undefined, token).then((d) => setRemaining(d.remaining))
      .catch((e: ApiError) => { if (e.status === 401) { sessionStorage.removeItem(TOKEN); setToken(''); } else setError(e.message); });
  }, [token]);

  const run = async (event: FormEvent<HTMLFormElement>, action: (form: FormData) => Promise<void>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try { await action(form); } catch (e) {
      const failure = e as ApiError;
      if (failure.status === 402) setRemaining(0);
      if (failure.status === 401 && token) { sessionStorage.removeItem(TOKEN); setToken(''); setSent(false); }
      setError(failure.message);
    } finally { setBusy(false); }
  };

  const requestCode = (e: FormEvent<HTMLFormElement>) => run(e, async () => { await api('/api/trial/start', { email }); setSent(true); });
  const verify = (e: FormEvent<HTMLFormElement>) => run(e, async (form) => {
    const data = await api<{ token: string; remaining: number }>('/api/trial/verify', { email, code: String(form.get('code')) });
    sessionStorage.setItem(TOKEN, data.token);
    setRemaining(data.remaining);
    setToken(data.token);
  });
  const scan = (e: FormEvent<HTMLFormElement>) => run(e, async (form) => {
    setResult(null);
    const data = await api<{ result: Result; remaining: number }>('/api/trial/scan', { target: String(form.get('target')), authorised: form.get('authorised') === 'on' }, token);
    setResult(data.result);
    setRemaining(data.remaining);
  });

  const row = (label: string, value: string) => <tr className="border-t border-slate-200"><th scope="row" className="w-1/2 py-2 text-left font-medium">{label}</th><td className="break-all">{value}</td></tr>;

  return (
    <div className="wrap max-w-3xl space-y-4 py-10">
      <h1 className="text-3xl font-bold">{t('Try 5 free scans', 'Profitez de 5 analyses gratuites')}</h1>
      <p className="text-slate-600">{t('One TLS check of a public server on port 443: protocol versions, key exchange and certificate. It does not look at your code, your internal network or your stored data.', 'Une vérification TLS d’un serveur public sur le port 443 : versions du protocole, échange de clés et certificat. Elle n’examine ni votre code, ni votre réseau interne, ni vos données stockées.')}</p>
      {token && remaining !== null && <p className="card font-semibold" role="status">{t(`${remaining} of 5 free scans remaining`, `${remaining} analyses gratuites sur 5 restantes`)}</p>}

      {online === false && (
        <p className="card" role="status">{t('Online scans are not open yet. To have a public server checked, write to', 'Les analyses en ligne ne sont pas encore ouvertes. Pour faire vérifier un serveur public, écrivez à')} <a className="underline" href={`mailto:${CONTACT.company}?subject=TLS%20scan%20request`}>{CONTACT.company}</a>.</p>
      )}
      {online !== false && !token && !sent && (
        <form method="post" onSubmit={requestCode} className="card space-y-3">
          <label className="block">{t('Your work email', 'Votre courriel professionnel')}<input className="field" type="email" required maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <p className="text-xs text-slate-500">{t('We email a one-time code and count your free scans against this address.', 'Nous envoyons un code à usage unique et comptons vos analyses gratuites pour cette adresse.')} <a className="underline" href={to('/privacy/')}>{t('Privacy', 'Confidentialité')}</a></p>
          <button className="btn-primary" disabled={busy}>{t('Send my code', 'Envoyer mon code')}</button>
        </form>
      )}
      {online !== false && !token && sent && (
        <form method="post" onSubmit={verify} className="card space-y-3">
          <label className="block">{t('6-digit code', 'Code à 6 chiffres')}<input className="field" name="code" inputMode="numeric" pattern="\d{6}" required autoComplete="one-time-code" /></label>
          <button className="btn-primary" disabled={busy}>{t('Verify', 'Vérifier')}</button>
        </form>
      )}
      {online !== false && token && remaining !== 0 && (
        <form method="post" onSubmit={scan} className="card space-y-3">
          <label className="block">{t('Domain', 'Domaine')}<input className="field" name="target" required maxLength={260} placeholder="example.com" /></label>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="authorised" required /> {t('I own this server or am authorised to test it.', 'Ce serveur m’appartient ou j’ai l’autorisation de le tester.')}</label>
          <button className="btn-primary" disabled={busy}>{busy ? t('Scanning…', 'Analyse…') : t('Scan', 'Analyser')}</button>
        </form>
      )}
      {error && <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      {result && (
        <section className="card">
          <h2 className="text-xl font-bold">{result.host}:{result.port}</h2>
          <p className="mt-1 text-sm font-semibold text-teal-700">{t('Verified by a live handshake just now', 'Vérifié à l’instant par une véritable connexion TLS')}</p>
          <table className="mt-3 w-full text-sm"><tbody>
            {row(t('Negotiated', 'Protocole négocié'), `${result.negotiated_protocol ?? '—'} · ${result.cipher ?? '—'}`)}
            {row(t('Key exchange group', 'Groupe d’échange de clés'), result.negotiated_group ?? '—')}
            {row(t('Hybrid post-quantum key exchange', 'Échange de clés hybride post-quantique'), result.hybrid)}
            {row(t('Classical-only clients', 'Clients uniquement classiques'), result.classical_clients)}
            {Object.entries(result.protocols).map(([name, state]) => <tr key={name} className="border-t border-slate-200"><th scope="row" className="py-2 text-left font-medium">{name}</th><td>{state}</td></tr>)}
            {row(t('Certificate key', 'Clé du certificat'), result.certificate.public_key ?? '—')}
            {row(t('Certificate signature', 'Signature du certificat'), result.certificate.signature ?? '—')}
            {row(t('Certificate expires', 'Expiration du certificat'), result.certificate.expires ?? '—')}
          </tbody></table>
          <p className="mt-3 text-sm text-slate-600">{t('Not assessed: internal and origin connections, application code, stored data, key management, vendors.', 'Non évalué : connexions internes et d’origine, code applicatif, données stockées, gestion des clés, fournisseurs.')}</p>
        </section>
      )}
      {token && remaining !== null && remaining < 5 && <a className={remaining === 0 ? 'btn-primary' : 'btn-secondary'} href={to('/upgrade/')}>{remaining === 0 ? t('All free scans used: see upgrade options', 'Analyses gratuites épuisées : voir les options') : t('See upgrade options', 'Voir les options')}</a>}
    </div>
  );
}
