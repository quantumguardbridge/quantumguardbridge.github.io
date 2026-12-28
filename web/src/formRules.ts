import type { FormKind } from './leads';

export const INQUIRIES: [string, string, string][] = [
  ['demo', 'Demo', 'Démonstration'], ['pilot', 'Pilot', 'Projet pilote'], ['sales', 'Sales', 'Ventes'],
  ['training-leaders', 'Training: leaders’ briefing', 'Formation : séance pour les dirigeants'],
  ['training-technical', 'Training: technical fundamentals', 'Formation : notions techniques'],
  ['training-workshop', 'Training: hands-on workshop', 'Formation : atelier pratique'],
  ['consult-assessment', 'Consulting: readiness assessment', 'Services-conseils : évaluation de l’état de préparation'],
  ['consult-roadmap', 'Consulting: migration roadmap', 'Services-conseils : feuille de route de migration'],
  ['consult-suppliers', 'Consulting: supplier (third-party) check', 'Services-conseils : vérification des fournisseurs (tiers)'],
  ['partnership', 'Partnership', 'Partenariat'],
  ['research', 'Research', 'Recherche'], ['security', 'Security report', 'Signalement de sécurité'], ['privacy', 'Privacy request', 'Demande relative à la confidentialité'],
];
export const DEPLOYMENTS: [string, string, string][] = [
  ['self-hosted', 'Self-hosted', 'Sur vos serveurs'], ['saas', 'Future SaaS (coming soon)', 'SaaS à venir (bientôt offert)'], ['unsure', 'Unsure', 'Incertain'],
];

export interface Field { name: string; type: 'text' | 'email' | 'select' | 'textarea'; label: [string, string]; required?: boolean; max: number; autoComplete?: string; options?: [string, string, string][] }

const name: Field = { name: 'name', type: 'text', label: ['Full name', 'Nom complet'], required: true, max: 120, autoComplete: 'name' };
const email: Field = { name: 'email', type: 'email', label: ['Work email', 'Courriel professionnel'], required: true, max: 254, autoComplete: 'email' };
const organization: Field = { name: 'organization', type: 'text', label: ['Organization', 'Organisation'], max: 160, autoComplete: 'organization' };

/** FR: à réviser. */
export const FIELDS: Record<FormKind, Field[]> = {
  contact: [name, email, organization,
    { name: 'inquiry', type: 'select', label: ['Inquiry type', 'Type de demande'], required: true, max: 20, options: INQUIRIES },
    { name: 'message', type: 'textarea', label: ['Message', 'Message'], required: true, max: 2000 }],
  demo: [{ ...name, label: ['Name', 'Nom'] }, email, { ...organization, required: true },
    { name: 'role', type: 'text', label: ['Role', 'Rôle'], required: true, max: 100, autoComplete: 'organization-title' },
    { name: 'sector', type: 'text', label: ['Sector', 'Secteur d’activité'], max: 100 },
    { name: 'deployment', type: 'select', label: ['Deployment preference', 'Mode de déploiement souhaité'], max: 20, options: DEPLOYMENTS },
    { name: 'concern', type: 'textarea', label: ['Main concern', 'Principale préoccupation'], max: 2000 }],
};

export type Problem = 'required' | 'email' | 'long' | 'choice';

const clean = (value: string) => value.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim();

export function validate(kind: FormKind, raw: Record<string, string>) {
  const values: Record<string, string> = {};
  const errors: Record<string, Problem> = {};
  for (const field of FIELDS[kind]) {
    const value = clean(field.type === 'textarea' ? raw[field.name] ?? '' : (raw[field.name] ?? '').replace(/[\t\r\n]+/g, ' '));
    values[field.name] = value;
    if (!value) { if (field.required) errors[field.name] = 'required'; }
    else if (value.length > field.max) errors[field.name] = 'long';
    else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) errors[field.name] = 'email';
    else if (field.options && !field.options.some(([id]) => id === value)) errors[field.name] = 'choice';
  }
  return { values, errors };
}
