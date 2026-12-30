import { drafts } from '@drafts-meta';
import type { ArticleMeta } from './types';

const published: ArticleMeta[] = [
  { slug: 'first-90-days', category: 'practice', image: '/articles/first-90-days.svg', published: '2026-12-24', verified: '2026-12-29', minutes: 1,
    en: { title: "Where to start: your first 90 days of post-quantum work", summary: "What to do before buying or changing anything.", alt: "Three blocks of thirty days, from naming owners through discovery to a first roadmap." },
    fr: { title: "Par où commencer : vos 90 premiers jours en post-quantique", summary: "Ce qu’il faut faire avant d’acheter ou de modifier quoi que ce soit.", alt: "Trois périodes de trente jours : désigner les responsables, repérer, puis établir une première feuille de route." } },
  { slug: 'what-is-a-cbom', category: 'engineering', image: '/articles/what-is-a-cbom.svg', published: '2026-12-24', verified: '2026-12-29', minutes: 1,
    en: { title: "What a CBOM is, and why the inventory comes first", summary: "You cannot migrate cryptography you cannot see.", alt: "An inventory tree linking a service to its certificate, algorithms and library." },
    fr: { title: "Qu’est-ce qu’un CBOM, et pourquoi commencer par l’inventaire", summary: "On ne peut pas migrer une cryptographie que l’on ne voit pas.", alt: "Un arbre d’inventaire qui relie un service à son certificat, à ses algorithmes et à sa bibliothèque." } },
  { slug: 'harvest-now-decrypt-later', category: 'practice', image: '/articles/harvest-now-decrypt-later.svg', published: '2026-12-24', verified: '2026-12-29', minutes: 1,
    en: { title: "Harvest now, decrypt later: which data is at risk", summary: "A simple inequality that tells you what to move first.", alt: "Traffic is copied into storage today and reaches a quantum computer years later." },
    fr: { title: "Récolter aujourd’hui, déchiffrer demain : quelles données sont exposées", summary: "Une inégalité toute simple indique quoi migrer en premier.", alt: "Le trafic est copié aujourd’hui, conservé, puis présenté des années plus tard à un ordinateur quantique." } },
];

export const ARTICLES: ArticleMeta[] = [...drafts, ...published];
