export type Category = 'standards' | 'government' | 'engineering' | 'practice' | 'industry' | 'news';

export const CATEGORIES: Record<Category, { en: string; fr: string }> = {
  standards: { en: 'Standards', fr: 'Normes' },
  government: { en: 'Government guidance', fr: 'Orientations gouvernementales' },
  engineering: { en: 'Engineering', fr: 'Ingénierie' },
  practice: { en: 'Practice', fr: 'Pratique' },
  industry: { en: 'Industry', fr: 'Industrie' },
  news: { en: 'News', fr: 'Actualité' },
};

/** What lists and addresses need. Bodies live apart so the home page does not carry them. */
export interface ArticleMeta {
  slug: string; category: Category; image: string; verified: string; minutes: number;
  published?: string; draft?: boolean;
  en: { title: string; summary: string; alt: string };
  fr: { title: string; summary: string; alt: string };
}

export interface Ref { text: string; url: string }

/** Text format: "## Heading", "- list item", blank line between blocks, [n] cites refs[n-1]. */
export interface ArticleBody { refs: Ref[]; en: string; fr: string }

export type Block = { h: string } | { p: string } | { ul: string[] };

/** French typography: keep numbers together and punctuation with its word. */
export const nbsp = (text: string) => text.replace(/(\d) (?=\d{3}\b)/g, '$1\u202f').replace(/ (?=[:;?!»])|(?<=«) /g, '\u00a0');

export const parse = (text: string): Block[] => text.trim().split(/\n\s*\n/).map((chunk) =>
  chunk.startsWith('## ') ? { h: chunk.slice(3) } : chunk.startsWith('- ') ? { ul: chunk.split('\n').map((l) => l.slice(2)) } : { p: chunk });

export const minutes = (text: string) => Math.max(1, Math.round(text.split(/\s+/).length / 200));
