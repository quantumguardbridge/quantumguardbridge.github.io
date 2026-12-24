import { FormEvent, useState } from 'react';
import { AlertTriangle, Cloud, Server } from 'lucide-react';
import { CONTACT } from '../components/Layout';
import Plans, { ORDERABLE, PLANS } from '../components/Plans';
import catalog from '../../../shared/plans.json';
import { api, useService, useT } from '../lib';

type Deployment = 'saas' | 'onprem';

/** Read the pre-fill sent by the QGB app (URL fragment, or query), then remove it from the address bar and history. */
export function takePrefill(location: Location = window.location, history: History = window.history) {
  const fields = new URLSearchParams(location.hash.slice(1) || location.search);
  const read = (name: string, max: number) => (fields.get(name) ?? '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, max);
  const prefill = {
    deployment: (fields.get('deployment') === 'saas' ? 'saas' : 'onprem') as Deployment,
    tenant_name: read('tenant_name', 120), tenant_id: read('tenant_id', 36), hardware_id: read('hardware_id', 128),
    status: read('status', 12),
  };
  if (location.hash || location.search) history.replaceState(null, '', location.pathname);
  return prefill;
}

let initial: ReturnType<typeof takePrefill> | null = null;

export default function Upgrade() {
  const { lang, t } = useT();
  const online = useService();
  const [prefill] = useState(() => (initial ??= takePrefill()));
  const [deployment, setDeployment] = useState<Deployment>(prefill.deployment);
  const [plan, setPlan] = useState('small');
  const [modules, setModules] = useState<string[]>(['app']);
  const [features, setFeatures] = useState<string[]>([]);
  // Individual buys one module; Custom picks modules and features; other plans have theirs fixed.
  const single = plan === 'individual';
  const custom = plan === 'custom';
  const chosenModules = single ? modules.slice(0, 1) : custom ? modules : [];
  const chosenFeatures = custom ? features : [];
  const choosePlan = (id: string) => { setPlan(id); if (id === 'government') setDeployment('onprem'); };
  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState('');
  const offline = online === false;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setBusy(true); setError(''); setMessage('');
    if ((single || custom) && !chosenModules.length) { setError(t('Choose at least one module.', 'Choisissez au moins un module.')); setBusy(false); return; }
    if (offline) {
      const name = PLANS.find((p) => p.id === plan)?.name.en;
      setOrder([
        `Plan: ${name}`, ...(chosenModules.length ? [`Modules: ${chosenModules.join(', ')}`] : []), ...(chosenFeatures.length ? [`Features: ${chosenFeatures.join(', ')}`] : []),
        `Deployment: ${deployment === 'saas' ? 'Cloud SaaS' : 'Self-hosted'}`, `Company: ${form.company}`, `Billing email: ${form.email}`,
        ...(deployment === 'onprem' ? [`Tenant name: ${form.tenant_name}`, `Tenant ID: ${form.tenant_id.trim()}`, `Hardware ID: ${form.hardware_id.trim()}`] : []),
      ].join('\n'));
      setBusy(false);
      return;
    }
    try {
      const order = await api<{ order_id: string; checkout_url: string | null }>('/api/orders', {
        plan, modules: chosenModules, features: chosenFeatures, deployment, method: form.method, email: form.email, company: form.company, consent: form.consent === 'on',
        tenant_name: deployment === 'onprem' ? form.tenant_name : '', tenant_id: deployment === 'onprem' ? form.tenant_id.trim() : '',
        hardware_id: deployment === 'onprem' ? form.hardware_id.trim() : '',
      });
      if (order.checkout_url?.startsWith('https://checkout.stripe.com/')) { window.location.assign(order.checkout_url); return; }
      setMessage(t(`Order ${order.order_id} received. We will send a Stripe invoice to your billing email.`, `Commande ${order.order_id} reçue. Nous enverrons une facture Stripe à votre courriel de facturation.`));
    } catch (e) {
      setError(`${(e as Error).message} ${t('You can also write to', 'Vous pouvez aussi écrire à')} ${CONTACT.company}.`);
    } finally { setBusy(false); }
  };

  const steps = [
    [t('Copy your identifiers', 'Copiez vos identifiants'), t('In QGB, open Billing and copy the tenant name, tenant ID and hardware ID. The Upgrade button fills them in for you.', 'Dans QGB, ouvrez la page Facturation et copiez le nom et l’identifiant de votre organisation, ainsi que l’identifiant matériel. Le bouton de mise à niveau les inscrit pour vous.')],
    [t('Order and pay through Stripe', 'Commandez et payez via Stripe'), t('Pay on Stripe’s hosted page or by Stripe invoice. We never see or store your card number.', 'Payez sur la page sécurisée de Stripe ou à partir d’une facture Stripe. Nous ne voyons jamais votre numéro de carte et ne le conservons pas.')],
    [t('Receive your signed licence', 'Recevez votre licence signée'), t('After the payment is confirmed, we sign a licence for your hardware ID and email it to your billing address.', 'Une fois le paiement confirmé, nous signons une licence liée à votre identifiant matériel et l’envoyons à votre adresse de facturation.')],
    [t('Activate it, offline', 'Activez la licence hors ligne'), t('In QGB, open Settings > License, paste the licence and activate. No internet connection is needed.', 'Dans QGB, ouvrez Paramètres > Licence, collez la licence et activez. Aucune connexion Internet n’est nécessaire.')],
  ];

  return (
    <div className="wrap space-y-5 py-10">
      <h1 className="text-3xl font-bold">{t('Upgrade QuantumGuard Bridge', 'Choisissez votre forfait QuantumGuard Bridge')}</h1>
      {prefill.status === 'success' && <p role="status" className="card border-emerald-500">{t('Thank you. Stripe will email your receipt; your order is processed once the payment is confirmed.', 'Merci. Stripe vous enverra le reçu ; la commande est traitée dès que le paiement est confirmé.')}</p>}
      {prefill.status === 'cancelled' && <p role="status" className="card">{t('Payment was cancelled. Nothing was charged.', 'Paiement annulé. Rien n’a été débité.')}</p>}

      <p className="flex gap-3 rounded-2xl border border-amber-400 bg-amber-50 p-4 text-sm">
        <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" />
        <span><b>{t('We never change bank details by email.', 'Nous n’annonçons jamais un changement de coordonnées bancaires par courriel.')}</b> {t('If a message asks you to pay a different account, do not pay it. Check with us first, using only the contacts on this website:', 'Si un message vous demande de payer un autre compte, ne payez pas. Communiquez d’abord avec nous, en utilisant uniquement les coordonnées affichées sur ce site :')} <a className="underline" href={`mailto:${CONTACT.company}`}>{CONTACT.company}</a> {t('or', 'ou')} <a className="underline" href={CONTACT.meet30} target="_blank" rel="noopener noreferrer">{t('a booked call', 'en réservant un appel')}</a>.</span>
      </p>

      <Plans selected={plan} onSelect={choosePlan} />

      <div className="mx-auto max-w-3xl space-y-5" id="order">
      <h2 className="text-2xl font-bold">{t('Order', 'Commander')}</h2>
      <label className="block font-semibold">{t('Plan', 'Forfait')}
        <select className="field" value={plan} onChange={(e) => choosePlan(e.target.value)}>{ORDERABLE.map((p) => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}</select>
      </label>
      {(single || custom) && (
        <fieldset className="card space-y-2">
          <legend className="font-semibold">{single ? t('Your module', 'Votre module') : t('Modules', 'Modules')}</legend>
          {catalog.modules.filter((m) => !single || m.id !== 'ot').map((m) => (
            <label key={m.id} className="flex gap-2"><input type={single ? 'radio' : 'checkbox'} name="module" checked={(single ? modules[0] === m.id : modules.includes(m.id))} onChange={() => setModules(single ? [m.id] : toggle(modules, m.id))} />{m.name[lang]}</label>
          ))}
        </fieldset>
      )}
      {custom && (
        <fieldset className="card space-y-2">
          <legend className="font-semibold">{t('Features', 'Fonctionnalités')}</legend>
          {catalog.capabilities.filter((c) => !c.always).map((c) => (
            <label key={c.id} className="flex gap-2"><input type="checkbox" checked={features.includes(c.id)} onChange={() => setFeatures(toggle(features, c.id))} />{c.name[lang]}</label>
          ))}
        </fieldset>
      )}
      <div role="radiogroup" aria-label={t('Deployment', 'Déploiement')} className="grid gap-3 sm:grid-cols-2">
        {([['saas', Cloud, t('Cloud SaaS', 'Service infonuagique (SaaS)'), t('We host the platform for you.', 'Nous hébergeons la plateforme.')], ['onprem', Server, t('Self-hosted on-premises', 'Sur vos serveurs'), t('Runs on your servers with an offline licence.', 'Installation chez vous, avec une licence activée hors ligne.')]] as const).map(([key, Icon, title, body]) => (
          <button key={key} type="button" role="radio" aria-checked={deployment === key} disabled={plan === 'government' && key === 'saas'} onClick={() => setDeployment(key)} className={`card text-left ${deployment === key ? '!border-teal-700 ring-2 ring-teal-700' : ''}`}>
            <Icon className="h-6 w-6 text-teal-700" /><span className="mt-2 block font-semibold">{title}</span><span className="block text-sm text-slate-600">{body}</span>
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="card grid gap-3 sm:grid-cols-2">
        <label>{t('Company name', 'Nom de l’entreprise')}<input className="field" name="company" required maxLength={160} autoComplete="organization" /></label>
        <label>{t('Billing email', 'Courriel de facturation')}<input className="field" name="email" type="email" required maxLength={254} autoComplete="email" /></label>
        {deployment === 'onprem' && (
          <>
            {offline && <p className="text-sm text-slate-600 sm:col-span-2">{t('Leave the three identifiers blank if QGB is not installed yet.', 'Si QGB n’est pas encore installé, laissez les trois identifiants vides.')}</p>}
            <label>{t('Tenant name', 'Nom de l’organisation (dans QGB)')}<input className="field" name="tenant_name" required={!offline} maxLength={120} defaultValue={prefill.tenant_name} /></label>
            <label>{t('Tenant ID', 'Identifiant de l’organisation')}<input className="field font-mono text-sm" name="tenant_id" required={!offline} pattern="\s*[0-9a-fA-F\-]{32,36}\s*" maxLength={36} defaultValue={prefill.tenant_id} /></label>
            <label className="sm:col-span-2">{t('Hardware ID', 'Identifiant matériel')}<input className="field font-mono text-sm" name="hardware_id" required={!offline} minLength={8} maxLength={128} defaultValue={prefill.hardware_id} /></label>
          </>
        )}
        <input type="hidden" name="method" value="invoice" />
        <p className="text-sm text-slate-600 sm:col-span-2">{t('We reply with a quote and a Stripe invoice. We never ask for card details by email.', 'Nous répondons avec un devis et une facture Stripe. Nous ne demandons jamais de numéro de carte par courriel.')}</p>
        <label className="flex gap-2 text-sm sm:col-span-2"><input type="checkbox" name="consent" required /> <span>{t('Use these details to process my order.', 'J’accepte que ces renseignements servent à traiter ma commande.')} <a className="underline" href="/privacy/">{t('Privacy', 'Confidentialité')}</a></span></label>
        <button className="btn-primary sm:col-span-2" disabled={busy}>{busy ? '…' : offline ? t('Prepare my order', 'Préparer ma commande') : t('Continue', 'Continuer')}</button>
        {message && <p role="status" className="sm:col-span-2">{message}</p>}
        {offline && order && (
          <div role="status" className="space-y-3 sm:col-span-2">
            <p>{t('Your order is ready. Send it to', 'Votre commande est prête. Envoyez-la à')} <b>{CONTACT.company}</b>.</p>
            <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-slate-100 p-3 text-xs">{order}</pre>
            <div className="flex flex-wrap gap-3">
              <a className="btn-primary" href={`mailto:${CONTACT.company}?subject=${encodeURIComponent('QGB license order')}&body=${encodeURIComponent(order)}`}>{t('Open in my email app', 'Ouvrir dans mon logiciel de courriel')}</a>
              <button type="button" className="btn-secondary" onClick={() => void navigator.clipboard.writeText(order).then(() => setMessage(t('Copied.', 'Copié.')))}>{t('Copy the order', 'Copier la commande')}</button>
            </div>
          </div>
        )}
        {error && <p role="alert" className="text-sm text-red-800 sm:col-span-2">{error}</p>}
      </form>

      <section className="card">
        <h2 className="text-xl font-bold">{t('How to Buy & Activate Your Offline License', 'Acheter et activer votre licence hors ligne')}</h2>
        <ol className="mt-3 space-y-3">
          {steps.map(([title, body], index) => (
            <li key={title} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">{index + 1}</span><span><b className="block">{title}</b><span className="text-slate-600">{body}</span></span></li>
          ))}
        </ol>
      </section>
      </div>
    </div>
  );
}
