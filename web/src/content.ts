import type { Category } from './articles/types';
import newsData from '../../shared/news.json';

// News: our own short summaries, stored in shared/news.json (add entries with news-admin/). Check each against its source.
export interface News { slug: string; date: string; source: string; sourceFr?: string; url: string; category?: Category; image?: string; card?: string; alt?: { en: string; fr: string }; refs?: { text: { en: string; fr: string }; url: string }[]; title: { en: string; fr: string }; body: { en: string; fr: string }; article?: { en: [string, string[]][]; fr: [string, string[]][] } }
export const NEWS = (newsData as unknown as News[]).slice().sort((a, b) => b.date.localeCompare(a.date));
