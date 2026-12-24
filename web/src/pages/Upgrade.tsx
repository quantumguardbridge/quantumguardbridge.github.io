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

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setBusy(true); setError(''); setMessage('');
    if ((single || custom) && !chosenModules.length) { setError(t('Choose at least one module.', 'Choisissez au moins un module.')); setBusy(false); return; }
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
    [t('Copy your identifiers', 'Copiez vos identifiants'), t('In QGB, open Billing and copy the tenant name, tenant ID and hardware ID. The Upgrade button fills them in for you.', 'Dans QGB, ouvrez la facturation et copiez le nom et l’ID du locataire ainsi que l’ID matériel. Le bouton de mise à niveau les remplit pour vous.')],
    [t('Order and pay through Stripe', 'Commandez et payez via Stripe'), t('Pay on Stripe’s hosted page or by Stripe invoice. We never see or store your card number.', 'Payez sur la page hébergée de Stripe ou par facture Stripe. Nous ne voyons ni ne conservons votre numéro de carte.')],
    [t('Receive your signed licence', 'Recevez votre licence signée'), t('After the payment is confirmed, we sign a licence for your hardware ID and email it to your billing address.', 'Après confirmation du paiement, nous signons une licence pour votre ID matériel et l’envoyons à votre adresse de facturation.')],
    [t('Activate it, offline', 'Activez-la, hors ligne'), t('In QGB, open Settings > License, paste the licence and activate. No internet connection is needed.', 'Dans QGB, ouvrez Paramètres > Licence, collez la licence et activez. Aucune connexion Internet n’est nécessaire.')],
  ];

  const orderBody = [
    `Plan: ${PLANS.find((p) => p.id === plan)?.name.en}`, ...(chosenModules.length ? [`Modules: ${chosenModules.join(', ')}`] : []), ...(chosenFeatures.length ? [`Features: ${chosenFeatures.join(', ')}`] : []),
    `Deployment: ${deployment === 'saas' ? 'Cloud SaaS' : 'Self-hosted'}`, 'Company: ',
    ...(deployment === 'onprem' ? [`Tenant name: ${prefill.tenant_name}`, `Tenant ID: ${prefill.tenant_id}`, `Hardware ID: ${prefill.hardware_id}`] : []),
  ].join('\n');

  return (
    <div className="wrap space-y-5 py-10">
      <h1 className="text-3xl font-bold">{t('Upgrade QuantumGuard Bridge', 'Mettre à niveau QuantumGuard Bridge')}</h1>
      {prefill.status === 'success' && <p role="status" className="card border-emerald-500">{t('Thank you. Stripe will email your receipt; your order is processed once the payment is confirmed.', 'Merci. Stripe vous enverra le reçu ; la commande est traitée dès que le paiement est confirmé.')}</p>}
      {prefill.status === 'cancelled' && <p role="status" className="card">{t('Payment was cancelled. Nothing was charged.', 'Paiement annulé. Rien n’a été débité.')}</p>}

      <p className="flex gap-3 rounded-2xl border border-amber-400 bg-amber-50 p-4 text-sm">
        <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" />
        <span><b>{t('We never change bank details by email.', 'Nous ne changeons jamais de coordonnées bancaires par courriel.')}</b> {t('If a message asks you to pay a different account, do not pay it. Check with us first, using only the contacts on this website:', 'Si un message vous demande de payer un autre compte, ne payez pas. Vérifiez d’abord auprès de nous, uniquement avec les coordonnées de ce site :')} <a className="underline" href={`mailto:${CONTACT.company}`}>{CONTACT.company}</a> {t('or', 'ou')} <a className="underline" href={CONTACT.meet30} target="_blank" rel="noopener noreferrer">{t('a booked call', 'un appel réservé')}</a>.</span>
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
          <legend className="font-semibold">{t('Features', 'Fonctions')}</legend>
          {catalog.capabilities.filter((c) => !c.always).map((c) => (
            <label key={c.id} className="flex gap-2"><input type="checkbox" checked={features.includes(c.id)} onChange={() => setFeatures(toggle(features, c.id))} />{c.name[lang]}</label>
          ))}
        </fieldset>
      )}
      <div role="radiogroup" aria-label={t('Deployment', 'Déploiement')} className="grid gap-3 sm:grid-cols-2">
        {([['saas', Cloud, t('Cloud SaaS', 'SaaS infonuagique'), t('We host the platform for you.', 'Nous hébergeons la plateforme.')], ['onprem', Server, t('Self-hosted on-premises', 'Auto-hébergé sur site'), t('Runs on your servers with an offline licence.', 'Fonctionne sur vos serveurs avec une licence hors ligne.')]] as const).map(([key, Icon, title, body]) => (
          <button key={key} type="button" role="radio" aria-checked={deployment === key} disabled={plan === 'government' && key === 'saas'} onClick={() => setDeployment(key)} className={`card text-left ${deployment === key ? '!border-teal-700 ring-2 ring-teal-700' : ''}`}>
            <Icon className="h-6 w-6 text-teal-700" /><span className="mt-2 block font-semibold">{title}</span><span className="block text-sm text-slate-600">{body}</span>
          </button>
        ))}
      </div>

      {online === false ? (
        <div className="card space-y-3">
          <p>{t('Online ordering is not open yet. Send us your order by email and we will reply with a Stripe invoice.', 'La commande en ligne n’est pas encore ouverte. Envoyez-nous votre commande par courriel et nous répondrons avec une facture Stripe.')}</p>
          <a className="btn-primary" href={`mailto:${CONTACT.company}?subject=${encodeURIComponent('QGB license order')}&body=${encodeURIComponent(orderBody)}`}>{t('Email my order', 'Envoyer ma commande par courriel')}</a>
        </div>
      ) : (
      <form onSubmit={submit} className="card grid gap-3 sm:grid-cols-2">
        <label>{t('Company name', 'Nom de l’entreprise')}<input className="field" name="company" required maxLength={160} autoComplete="organization" /></label>
        <label>{t('Billing email', 'Courriel de facturation')}<input className="field" name="email" type="email" required maxLength={254} autoComplete="email" /></label>
        {deployment === 'onprem' && (
          <>
            <label>{t('Tenant name', 'Nom du locataire')}<input className="field" name="tenant_name" required maxLength={120} defaultValue={prefill.tenant_name} /></label>
            <label>{t('Tenant ID', 'ID du locataire')}<input className="field font-mono text-sm" name="tenant_id" required pattern="\s*[0-9a-fA-F\-]{32,36}\s*" maxLength={36} defaultValue={prefill.tenant_id} /></label>
            <label className="sm:col-span-2">{t('Hardware ID', 'ID matériel')}<input className="field font-mono text-sm" name="hardware_id" required minLength={8} maxLength={128} defaultValue={prefill.hardware_id} /></label>
          </>
        )}
        <input type="hidden" name="method" value="invoice" />
        <p className="text-sm text-slate-600 sm:col-span-2">{t('We reply with a quote and a Stripe invoice. We never ask for card details by email.', 'Nous répondons avec un devis et une facture Stripe. Nous ne demandons jamais de numéro de carte par courriel.')}</p>
        <label className="flex gap-2 text-sm sm:col-span-2"><input type="checkbox" name="consent" required /> <span>{t('Use these details to process my order.', 'Utiliser ces renseignements pour traiter ma commande.')} <a className="underline" href="/privacy/">{t('Privacy', 'Confidentialité')}</a></span></label>
        <button className="btn-primary sm:col-span-2" disabled={busy}>{busy ? '…' : t('Continue', 'Continuer')}</button>
        {message && <p role="status" className="sm:col-span-2">{message}</p>}
        {error && <p role="alert" className="text-sm text-red-800 sm:col-span-2">{error}</p>}
      </form>
      )}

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
