import { ExternalLink } from 'lucide-react';
import { ARTICLES } from '../articles/meta';
import { ArticleMeta, CATEGORIES, Category, minutes } from '../articles/types';
import { News, NEWS } from '../content';
import { useT } from '../lib';

export const newsCategory = (n: News): Category => n.category ?? (n.source === 'NIST' ? 'standards' : n.source.startsWith('Joint industry') ? 'industry' : /NSA|CISA|Cyber|Commission/.test(n.source) ? 'government' : 'news');
export const newsImage = (c: Category) => `/articles/news-${c === 'standards' || c === 'government' ? c : 'industry'}.svg`;

export function useDate() {
  const { lang } = useT();
  return (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === 'fr' ? 'fr-CA' : 'en-CA', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function Meta({ category, date, mins }: { category: Category; date?: string; mins: number }) {
  const { lang, t } = useT();
  const format = useDate();
  return <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">{CATEGORIES[category][lang]} · {date ? <time dateTime={date}>{format(date)}</time> : t('Draft', 'Brouillon')} · {t(`${mins} min read`, `${mins} min de lecture`)}</p>;
}

export function ArticleCard({ a, featured }: { a: ArticleMeta; featured?: boolean }) {
  const { lang, to } = useT();
  const text = a[lang];
  return (
    <li className={`card tile ${featured ? 'md:col-span-2 md:grid md:grid-cols-2 lg:col-span-3' : ''}`}>
      <img src={a.image} alt={text.alt} width="1200" height="627" loading="lazy" className="h-auto w-full" />
      <div className={`space-y-2 p-5 ${featured ? 'self-center' : ''}`}>
        <Meta category={a.category} date={a.published} mins={a.minutes} />
        <h3 className={`font-serif font-bold ${featured ? 'text-2xl' : 'text-lg'}`}><a className="stretched" href={to(`/insights/${a.slug}/`)}>{text.title}</a></h3>
        <p className="line-clamp-2 text-sm text-slate-600">{text.summary}</p>
      </div>
    </li>
  );
}

export function ArticleCards({ items = ARTICLES.slice(0, 3), feature = false }: { items?: ArticleMeta[]; feature?: boolean }) {
  return <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{items.map((a, i) => <ArticleCard key={a.slug} a={a} featured={feature && i === 0} />)}</ul>;
}

export function NewsList({ items = NEWS, feature = false }: { items?: News[]; feature?: boolean }) {
  const { lang, t, to } = useT();
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {items.map((item, i) => {
        const category = newsCategory(item);
        const words = item.article ? item.article[lang].flatMap(([h, ps]) => [h, ...ps]).join(' ') : item.body[lang];
        return (
          <li key={item.slug} className={`card tile ${feature && i === 0 ? 'md:col-span-2 md:grid md:grid-cols-2' : ''}`}>
            <img src={item.card ?? newsImage(category)} alt={item.alt?.[lang] ?? ''} width="1200" height="627" loading="lazy" className="h-auto w-full" />
            <div className="space-y-2 p-5">
              <Meta category={category} date={item.date} mins={minutes(words)} />
              <h3 className="font-serif text-lg font-bold">{item.title[lang]}</h3>
              <p className={`text-sm text-slate-600 ${feature && i === 0 ? '' : 'line-clamp-2'}`}>{item.body[lang]}</p>
              <p className="flex flex-wrap gap-4 text-sm font-semibold">
                {item.article && <a className="underline" href={to(`/insights/${item.slug}/`)}>{t('Read the briefing', 'Lire le dossier')}<span className="sr-only">: {item.title[lang]}</span></a>}
                <a className="inline-flex items-center gap-1 text-cobalt-600 underline" href={item.url} target="_blank" rel="noopener noreferrer">{(lang === 'fr' && item.sourceFr) || item.source} <ExternalLink aria-hidden="true" className="h-3 w-3" /><span className="sr-only">: {item.title[lang]}</span></a>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
