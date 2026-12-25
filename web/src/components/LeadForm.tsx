import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react';
import { Field, FIELDS, Problem, validate } from '../formRules';
import { FormKind, saveForm } from '../leads';
import { useT } from '../lib';
import { CONTACT } from './Layout';

/** Contact and demo forms. FR: à réviser. */
export default function LeadForm({ kind, submitLabel, done }: { kind: FormKind; submitLabel: [string, string]; done: ReactNode }) {
  const { lang, t, to } = useT();
  const pick = ([en, fr]: [string, string]) => t(en, fr);
  const [errors, setErrors] = useState<Record<string, Problem>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'failed' | 'stored'>('idle');
  // Off until the script runs, so the pre-rendered form can never be submitted by the browser itself.
  const [ready, setReady] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  const confirmation = useRef<HTMLDivElement>(null);
  useEffect(() => setReady(true), []);
  useEffect(() => { if (Object.keys(errors).length) summary.current?.focus(); }, [errors]);
  useEffect(() => { if (state === 'stored') confirmation.current?.focus(); }, [state]);

  const message = (field: Field, problem: Problem) => ({
    required: t('This field is required.', 'Ce champ est obligatoire.'),
    email: t('Enter an email address like name@organization.com.', 'Entrez une adresse courriel, par exemple nom@organisation.com.'),
    long: t(`Use ${field.max} characters or fewer.`, `Utilisez au plus ${field.max} caractères.`),
    choice: t('Choose an option from the list.', 'Choisissez une option dans la liste.'),
  })[problem];

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === 'sending') return;
    const form = new FormData(event.currentTarget);
    const result = validate(kind, Object.fromEntries(FIELDS[kind].map((f) => [f.name, String(form.get(f.name) ?? '')])));
    setErrors(result.errors);
    if (Object.keys(result.errors).length) { setState('idle'); return; }
    setState('sending');
    const stored = await saveForm(kind, { ...result.values, marketing: form.get('marketing') === 'on', language: lang }, String(form.get('website') ?? '') !== '');
    setState(stored ? 'stored' : 'failed');
  };

  if (state === 'stored') return <div ref={confirmation} tabIndex={-1} role="status" className="card space-y-3">{done}</div>;

  const bad = FIELDS[kind].filter((f) => errors[f.name]);
  return (
    <form method="post" onSubmit={submit} noValidate className="card grid gap-4 sm:grid-cols-2" aria-label={pick(submitLabel)}>
      {bad.length > 0 && (
        <div ref={summary} tabIndex={-1} role="alert" className="rounded-lg border border-red-700 bg-red-50 p-3 text-sm text-red-800 sm:col-span-2">
          <p className="font-semibold">{t('Please correct these fields:', 'Veuillez corriger ces champs :')}</p>
          <ul className="list-disc pl-5">{bad.map((f) => <li key={f.name}><a className="underline" href={`#${kind}-${f.name}`}>{pick(f.label)}</a></li>)}</ul>
        </div>
      )}
      <p className="text-sm text-slate-600 sm:col-span-2">{t('Fields marked * are required.', 'Les champs marqués d’un * sont obligatoires.')}</p>
      {FIELDS[kind].map((f) => {
        const id = `${kind}-${f.name}`;
        const props = { id, name: f.name, required: f.required, autoComplete: f.autoComplete, 'aria-invalid': !!errors[f.name], 'aria-describedby': errors[f.name] ? `${id}-error` : undefined, className: `field ${errors[f.name] ? '!border-red-700' : '!border-slate-500'}` };
        return (
          <div key={f.name} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
            <label htmlFor={id} className="font-medium">{pick(f.label)}{f.required ? ' *' : <span className="font-normal text-slate-600"> {t('(optional)', '(facultatif)')}</span>}</label>
            {f.type === 'textarea' ? <textarea {...props} rows={5} maxLength={f.max} />
              : f.type === 'select' ? <select {...props} defaultValue=""><option value="">{t('Choose…', 'Choisir…')}</option>{f.options!.map(([value, en, fr]) => <option key={value} value={value}>{t(en, fr)}</option>)}</select>
              : <input {...props} type={f.type} maxLength={f.max} />}
            {errors[f.name] && <p id={`${id}-error`} className="mt-1 text-sm text-red-700">{message(f, errors[f.name])}</p>}
          </div>
        );
      })}
      {/* Honeypot: hidden from people, filled in by simple bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="flex gap-2 text-sm sm:col-span-2"><input type="checkbox" name="marketing" className="mt-1 h-4 w-4" />
        <span>{t('Also send me occasional news about QuantumGuard Bridge. Optional: your request is handled either way.', 'Envoyez-moi aussi à l’occasion des nouvelles de QuantumGuard Bridge. Facultatif : votre demande est traitée dans tous les cas.')}</span></label>
      <div className="space-y-2 sm:col-span-2">
        <button className="btn-primary" disabled={!ready || state === 'sending'}>{state === 'sending' ? t('Sending…', 'Envoi…') : pick(submitLabel)}</button>
        <p className="text-sm text-slate-600">{t('Your entries are encrypted in this browser before they are sent. See the', 'Vos renseignements sont chiffrés dans ce navigateur avant leur envoi. Consultez l’')}{lang === 'fr' ? '' : ' '}<a className="underline" href={to('/privacy/')}>{t('privacy notice', 'avis de confidentialité')}</a>.</p>
        <noscript><p className="text-sm">{t('This form needs JavaScript. You can write to', 'Ce formulaire nécessite JavaScript. Vous pouvez écrire à')} {CONTACT.company}.</p></noscript>
      </div>
      {state === 'failed' && (
        <p role="alert" className="rounded-lg border border-red-700 bg-red-50 p-3 text-sm text-red-800 sm:col-span-2">
          {t('Your request was not confirmed as saved. What you typed is still here: try again, or email us at', 'L’enregistrement de votre demande n’a pas été confirmé. Votre saisie est conservée : réessayez ou écrivez-nous à')} <a className="underline" href={`mailto:${CONTACT.company}`}>{CONTACT.company}</a>.
        </p>
      )}
    </form>
  );
}
