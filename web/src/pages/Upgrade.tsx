import { FormEvent, useState } from 'react';
import { AlertTriangle, Cloud, Server } from 'lucide-react';
import { CONTACT } from '../components/Layout';
import Plans, { money, ORDERABLE, PLANS, priceLabel } from '../components/Plans';
import catalog from '../../../shared/plans.json';
import { saveForm } from '../leads';
import { api, useService, useT } from '../lib';
import { estimate, Place, usePlace } from '../region';

/**
 * Read the pre-fill sent by the QGB app, then remove it from the address bar and history. The plan and identifiers are
 * taken from the URL fragment only, which never reaches a web server; the query carries just Stripe's return status.
 */
export function takePrefill(location: Location = window.location, history: History = window.history) {
  const fields = new URLSearchParams(location.hash.slice(1));
  const read = (name: string, max: number) => (fields.get(name) ?? '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, max);
  const prefill = {
    plan: ORDERABLE.some((p) => p.id === fields.get('plan')) ? (fields.get('plan') as string) : '',
    tenant_name: read('tenant_name', 120), tenant_id: read('tenant_id', 36), hardware_id: read('hardware_id', 128),
    status: (new URLSearchParams(location.search).get('status') ?? '').slice(0, 12),
  };
  if (location.hash || location.search) history.replaceState(null, '', location.pathname);
  return prefill;
}

let initial: ReturnType<typeof takePrefill> | null = null;

const PROVINCES = [['QC', 'Quebec', 'Québec'], ['ON', 'Ontario', 'Ontario'], ['AB', 'Alberta', 'Alberta'], ['BC', 'British Columbia', 'Colombie-Britannique'],
  ['MB', 'Manitoba', 'Manitoba'], ['NB', 'New Brunswick', 'Nouveau-Brunswick'], ['NL', 'Newfoundland and Labrador', 'Terre-Neuve-et-Labrador'],
  ['NS', 'Nova Scotia', 'Nouvelle-Écosse'], ['NT', 'Northwest Territories', 'Territoires du Nord-Ouest'], ['NU', 'Nunavut', 'Nunavut'],
  ['PE', 'Prince Edward Island', 'Île-du-Prince-Édouard'], ['SK', 'Saskatchewan', 'Saskatchewan'], ['YT', 'Yukon', 'Yukon']] as const;

export default function Upgrade() {
  const { lang, t, to } = useT();
  const online = useService();
  const [prefill] = useState(() => (typeof window === 'undefined' ? { plan: '', tenant_name: '', tenant_id: '', hardware_id: '', status: '' } : (initial ??= takePrefill())));
  const [plan, setPlan] = useState(prefill.plan || 'small');
  const [years, setYears] = useState(1);
  const [modules, setModules] = useState<string[]>(['app']);
  const [features, setFeatures] = useState<string[]>([]);
  const [extra, setExtra] = useState(0);
  // Individual buys one module; Custom picks modules and features; other plans have theirs fixed.
  const single = plan === 'individual';
  const custom = plan === 'custom';
  const chosenModules = single ? modules.slice(0, 1) : custom ? modules : [];
  const chosenFeatures = custom ? features : [];
  const chosen = PLANS.find((p) => p.id === plan)!;
  const term = catalog.terms.find((item) => item.years === years)!;
  // Extra users are sold per year, on top of the plan; the multi-year discount applies to them too.
  const seatPrice = chosen.extra_user_price_year;
  // Quoted plans with a fixed number of users still take a count of extra users, to be priced in the quote.
  const quoted = chosen.price_year === null || chosen.price_from;
  const sellsSeats = seatPrice !== null || (quoted && chosen.max_users !== null);
  const extraUsers = sellsSeats ? extra : 0;
  const users = chosen.max_users === null ? null : chosen.max_users + extraUsers;
  // Only fixed-price plans have a total here; the others are quoted.
  const total = chosen.price_year !== null && !chosen.price_from ? Math.round((chosen.price_year + (seatPrice ?? 0) * extraUsers) * years * (100 - term.discount_percent)) / 100 : null;
  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState('');
  const [sent, setSent] = useState(false);
  const [country, setCountry] = useState('Canada');
  const [region, setRegion] = useState('');
  const [countryChosen, setCountryChosen] = useState(false);
  const detected = usePlace();
  // What the buyer says in the form beats the guess from their network address. Rates are only known for that guess.
  let place: Place | null = detected;
  if (detected && region && country === 'Canada') {
    place = detected.country === 'CA' ? { ...detected, province: region } : { country: 'CA', province: region, currency: 'USD', rate: 1 };
  } else if (detected && countryChosen) {
    place = country === 'Canada' || detected.country === 'CA' ? { ...detected, province: null } : detected;
  }
  const offline = online === false;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setBusy(true); setError(''); setMessage('');
    if ((single || custom) && !chosenModules.length) { setError(t('Choose at least one module.', 'Choisissez au moins un module.')); setBusy(false); return; }
    const max_nodes = custom && form.max_nodes ? Number(form.max_nodes) : null;
    const max_repositories = custom && form.max_repositories ? Number(form.max_repositories) : null;
    const max_users = custom && form.max_users ? Number(form.max_users) : null;
    if (offline) {
      const notInstalled = 'not installed yet';
      setOrder([
        `Plan: ${chosen.name.en}`, `Plan ID: ${plan}`,
        `Price: ${total === null ? priceLabel(chosen, 'en') : `${money(total, 'en')} for ${years} year(s)${term.discount_percent ? `, ${term.discount_percent}% multi-year discount` : ''}`}`,
        `Term: ${years} year(s), expiry-days ${365 * years}`,
        ...(users !== null ? [`Users: ${users} (${chosen.max_users} included, ${extraUsers} extra)`] : []),
        ...(max_users !== null ? [`Max users: ${max_users}`] : []),
        `Modules: ${(chosenModules.length ? chosenModules : chosen.modules).join(',')}`,
        ...(chosenFeatures.length ? [`Features: ${chosenFeatures.join(',')}`] : []),
        ...(max_nodes !== null ? [`Max hosts per month: ${max_nodes}`] : []), ...(max_repositories !== null ? [`Max code targets per month: ${max_repositories}`] : []),
        'Deployment: Self-hosted', `Company: ${form.company}`, `Billing email: ${form.email}`, `Country: ${country === 'Canada' ? `Canada, ${form.region}` : form.country_name}`,
        `Tenant name: ${form.tenant_name.trim() || notInstalled}`, `Tenant ID: ${form.tenant_id.trim() || notInstalled}`, `Hardware ID: ${form.hardware_id.trim() || notInstalled}`,
        '', 'We never change payment or bank details by email. If a message asks you to pay a different account, do not pay it.',
      ].join('\n'));
      // Encrypted in the browser, like the contact form. If it cannot be sent, the text below still works by email.
      setSent(await saveForm('order', {
        plan, years, extra_users: extraUsers, modules: chosenModules, features: chosenFeatures, max_users, max_nodes, max_repositories, language: lang,
        company: form.company.trim(), email: form.email.trim(), tenant_name: form.tenant_name.trim(),
        tenant_id: form.tenant_id.trim(), hardware_id: form.hardware_id.trim(),
        country: (country === 'Canada' ? country : form.country_name ?? '').trim(), region: country === 'Canada' ? form.region : '',
      }, false));
      setBusy(false);
      return;
    }
    try {
      // The service opens Stripe Checkout only for a plan it has a price for, and otherwise records an invoice request.
      const method = total !== null && years === 1 && !extraUsers && plan !== 'education' ? 'checkout' : 'invoice';
      const order = await api<{ order_id: string; checkout_url: string | null }>('/api/orders', {
        plan, term_years: years, max_nodes, max_repositories, max_users, extra_users: extraUsers, modules: chosenModules, features: chosenFeatures, deployment: 'onprem', method,
        email: form.email, company: form.company, consent: form.consent === 'on',
        tenant_name: form.tenant_name, tenant_id: form.tenant_id.trim(), hardware_id: form.hardware_id.trim(),
      });
      if (order.checkout_url?.startsWith('https://checkout.stripe.com/')) { window.location.assign(order.checkout_url); return; }
      setMessage(t(`Order ${order.order_id} received. We will send a Stripe invoice to your billing email.`, `Commande ${order.order_id} reçue. Nous enverrons une facture Stripe à votre courriel de facturation.`));
    } catch (e) {
      setError(`${(e as Error).message} ${t('You can also write to', 'Vous pouvez aussi écrire à')} ${CONTACT.company}.`);
    } finally { setBusy(false); }
  };

  const steps = [
    [t('Copy your identifiers', 'Copiez vos identifiants'), t('In QGB, open Billing and copy the tenant name, tenant ID and hardware ID. The Upgrade button fills them in for you.', 'Dans QGB, ouvrez la page Facturation et copiez le nom et l’identifiant de votre organisation, ainsi que l’identifiant matériel. Le bouton de mise à niveau les inscrit pour vous.')],
    offline ? [t('Order, then pay our invoice', 'Commandez, puis payez notre facture'), t('We email you an invoice. Pay it by bank transfer or e-Transfer.', 'Nous vous envoyons une facture par courriel. Payez-la par virement bancaire ou virement Interac.')]
      : [t('Order and pay through Stripe', 'Commandez et payez via Stripe'), t('Pay on Stripe’s hosted page or by Stripe invoice. We never see or store your card number.', 'Payez sur la page sécurisée de Stripe ou à partir d’une facture Stripe. Nous ne voyons jamais votre numéro de carte et ne le conservons pas.')],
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

      <Plans selected={plan} onSelect={(id) => { setPlan(id); setExtra(0); }} />

      <div className="mx-auto max-w-3xl space-y-5" id="order">
      <h2 className="text-2xl font-bold">{t('Order', 'Commander')}</h2>
      <label className="block font-semibold">{t('Plan', 'Forfait')}
        <select className="field" value={plan} onChange={(e) => { setPlan(e.target.value); setExtra(0); }}>{ORDERABLE.map((p) => <option key={p.id} value={p.id}>{p.name[lang]} · {priceLabel(p, lang)}</option>)}</select>
      </label>
      <p className="text-xl font-bold" data-testid="order-price">{priceLabel(chosen, lang)}</p>
      <label className="block font-semibold">{t('Term', 'Durée')}
        <select className="field" value={years} onChange={(e) => setYears(Number(e.target.value))}>
          {catalog.terms.map((item) => <option key={item.years} value={item.years}>{item.years} {t(item.years === 1 ? 'year' : 'years', item.years === 1 ? 'an' : 'ans')}{item.discount_percent ? ` (${t(`${item.discount_percent}% discount`, `rabais de ${item.discount_percent} %`)})` : ''}</option>)}
        </select>
      </label>
      {sellsSeats && (
        <label className="block font-semibold">{t('Extra users', 'Utilisateurs supplémentaires')}
          <input className="field" type="number" min={0} max={10000} step={1} value={extra} onChange={(e) => setExtra(Math.min(10000, Math.max(0, Math.floor(Number(e.target.value) || 0))))} />
          <span className="block text-sm font-normal text-slate-600">{seatPrice === null ? t(`${chosen.max_users} users included. Extra users are priced in your quote.`, `${chosen.max_users} utilisateurs compris. Les utilisateurs supplémentaires sont chiffrés dans votre devis.`) : t(`${chosen.max_users} users included, then ${money(seatPrice, lang)} per extra user per year.`, `${chosen.max_users} utilisateurs compris, puis ${money(seatPrice, lang)} par utilisateur supplémentaire par année.`)}</span>
        </label>
      )}
      {plan === 'individual' && <p className="text-sm text-slate-600">{t('One user. Extra users are not sold on this plan.', 'Un seul utilisateur. Ce forfait ne permet pas d’en ajouter.')}</p>}
      {total !== null && <p data-testid="order-total">{t('Total for the term:', 'Total pour la durée :')} <b>{money(total, lang)}</b></p>}
      {total !== null && place && <p className="text-sm text-slate-600" data-testid="order-estimate">{estimate(total, place, lang)}</p>}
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
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="card !border-teal-700 ring-2 ring-teal-700">
          <Server className="h-6 w-6 text-teal-700" /><span className="mt-2 block font-semibold">{t('Self-hosted on-premises', 'Sur vos serveurs')}</span>
          <span className="block text-sm text-slate-600">{t('Runs on your servers with an offline licence. Available today.', 'Installation chez vous, avec une licence activée hors ligne. Offert dès maintenant.')}</span>
        </div>
        <div className="card bg-slate-50">
          <Cloud className="h-6 w-6 text-slate-400" /><span className="mt-2 block font-semibold">{t('Cloud SaaS', 'Service infonuagique (SaaS)')} <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900">{t('On request', 'Sur demande')}</span></span>
          <span className="block text-sm text-slate-600">{t('Available to registered clients on request.', 'Offert sur demande aux clients inscrits.')}</span>
          <a className="mt-2 inline-block text-sm font-semibold underline" href={`mailto:${CONTACT.company}?subject=${encodeURIComponent('Request access to QGB Cloud SaaS')}`}>{t('Request access by email', 'Demander l’accès par courriel')}</a>
        </div>
      </div>

      <form method="post" onSubmit={submit} className="card grid gap-3 sm:grid-cols-2">
        <label>{t('Company name', 'Nom de l’entreprise')}<input className="field" name="company" required maxLength={160} autoComplete="organization" /></label>
        <label>{t('Billing email', 'Courriel de facturation')}<input className="field" name="email" type="email" required maxLength={254} autoComplete="email" /></label>
        {offline && (
          <>
            <label>{t('Country', 'Pays')}
              <select className="field" value={country} onChange={(e) => { setCountry(e.target.value); setCountryChosen(true); setRegion(''); }}>
                <option value="Canada">Canada</option><option value="other">{t('Another country', 'Un autre pays')}</option>
              </select>
            </label>
            {country === 'Canada'
              ? <label>{t('Province or territory', 'Province ou territoire')}<select className="field" name="region" required value={region} onChange={(e) => setRegion(e.target.value)}><option value="" disabled>—</option>{PROVINCES.map(([code, en, fr]) => <option key={code} value={code}>{t(en, fr)}</option>)}</select></label>
              : <label>{t('Country name', 'Nom du pays')}<input className="field" name="country_name" required maxLength={80} autoComplete="country-name" /></label>}
            <p className="text-sm text-slate-600 sm:col-span-2">{t('Prices are in US dollars. Any applicable taxes are extra and shown on the invoice.', 'Les prix sont en dollars américains. Les taxes applicables, le cas échéant, sont en sus et indiquées sur la facture.')}</p>
          </>
        )}
        {custom && (
          <>
            <label>{t('Hosts per month (optional)', 'Hôtes par mois (facultatif)')}<input className="field" name="max_nodes" type="number" min={0} max={1000000} /></label>
            <label>{t('Code targets per month (optional)', 'Dépôts de code par mois (facultatif)')}<input className="field" name="max_repositories" type="number" min={0} max={1000000} /></label>
            <label>{t('User accounts (optional)', 'Comptes d’utilisateurs (facultatif)')}<input className="field" name="max_users" type="number" min={1} max={100000} /></label>
          </>
        )}
        {offline && <p className="text-sm text-slate-600 sm:col-span-2">{t('Leave the three identifiers blank if QGB is not installed yet.', 'Si QGB n’est pas encore installé, laissez les trois identifiants vides.')}</p>}
        <label>{t('Tenant name', 'Nom de l’organisation (dans QGB)')}<input className="field" name="tenant_name" required={!offline} maxLength={120} defaultValue={prefill.tenant_name} /></label>
        <label>{t('Tenant ID', 'Identifiant de l’organisation')}<input className="field font-mono text-sm" name="tenant_id" required={!offline} pattern="\s*[0-9a-fA-F\-]{32,36}\s*" maxLength={36} defaultValue={prefill.tenant_id} /></label>
        <label className="sm:col-span-2">{t('Hardware ID', 'Identifiant matériel')}<input className="field font-mono text-sm" name="hardware_id" required={!offline} minLength={8} maxLength={128} defaultValue={prefill.hardware_id} /></label>
        <p className="text-sm text-slate-600 sm:col-span-2">{offline ? t('We check the order and email an invoice, payable by bank transfer or e-Transfer.', 'Nous vérifions la commande et envoyons par courriel une facture payable par virement bancaire ou virement Interac.') : total === null ? t('We reply with a quote and a Stripe invoice.', 'Nous répondons avec un devis et une facture Stripe.') : t('We check the order, then you pay on a Stripe page or by Stripe invoice.', 'Nous vérifions la commande ; le paiement se fait sur une page Stripe ou à partir d’une facture Stripe.')} {plan === 'education' && t('We verify your academic email domain before invoicing.', 'Nous vérifions votre domaine de courriel universitaire avant la facturation.')} {t('We never ask for card details by email.', 'Nous ne demandons jamais de numéro de carte par courriel.')}</p>
        <label className="flex gap-2 text-sm sm:col-span-2"><input type="checkbox" name="consent" required /> <span>{t('Use these details to process my order.', 'J’accepte que ces renseignements servent à traiter ma commande.')} <a className="underline" href={to('/privacy/')}>{t('Privacy', 'Confidentialité')}</a></span></label>
        <button className="btn-primary sm:col-span-2" disabled={busy}>{busy ? '…' : chosen.price_from ? t('Request a quote', 'Demander un devis') : offline ? t('Place my order', 'Passer ma commande') : t('Continue', 'Continuer')}</button>
        {message && <p role="status" className="sm:col-span-2">{message}</p>}
        {offline && order && (
          <div role="status" className="space-y-3 sm:col-span-2">
            <p>{sent ? total !== null && plan !== 'education' ? t('We received your order. We will email your invoice to your billing address. If you left the organisation or hardware details blank, send them from QGB > Billing before we can issue the licence. Questions:', 'Nous avons reçu votre commande. Nous enverrons la facture à votre courriel de facturation. Si vous avez laissé vides les renseignements sur l’organisation ou le matériel, envoyez-les depuis QGB > Facturation avant que nous puissions délivrer la licence. Questions :') : t('We received your request. We will review it and contact you at your billing address. Questions:', 'Nous avons reçu votre demande. Nous l’examinerons et vous écrirons à votre courriel de facturation. Questions :') : t('Your order is ready but could not be sent. Email it to', 'Votre commande est prête, mais n’a pas pu être envoyée. Envoyez-la à')} <b>{CONTACT.company}</b>.</p>
            {!sent && <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-slate-100 p-3 text-xs">{order}</pre>}
            {!sent && <div className="flex flex-wrap gap-3">
              <a className="btn-primary" href={`mailto:${CONTACT.company}?subject=${encodeURIComponent('QGB license order')}&body=${encodeURIComponent(order)}`}>{t('Open in my email app', 'Ouvrir dans mon logiciel de courriel')}</a>
              <button type="button" className="btn-secondary" onClick={() => void navigator.clipboard.writeText(order).then(() => setMessage(t('Copied.', 'Copié.')))}>{t('Copy the order', 'Copier la commande')}</button>
            </div>}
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
