import { ExternalLink } from 'lucide-react';
import { ARTICLES, NEWS } from '../content';
import { useT } from '../lib';

export function NewsList({ limit = NEWS.length }: { limit?: number }) {
  const { lang } = useT();
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {NEWS.slice(0, limit).map((item) => (
        <li key={item.url} className="card space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700"><time dateTime={item.date}>{item.date}</time> · {lang === 'fr' ? ({ 'Canadian Centre for Cyber Security': 'Centre canadien pour la cybersécurité', 'European Commission': 'Commission européenne' }[item.source] ?? item.source) : item.source}</p>
          <h3 className="text-lg font-semibold">{item.title[lang]}</h3>
          <p className="text-sm text-slate-600">{item.body[lang]}</p>
          <a className="inline-flex items-center gap-1 text-sm font-semibold text-cobalt-600 underline" href={item.url} target="_blank" rel="noopener noreferrer">{lang === 'fr' ? 'Consulter la source' : 'Read the source'} <ExternalLink className="h-3 w-3" /></a>
        </li>
      ))}
    </ul>
  );
}

export function ArticleCards() {
  const { lang, t } = useT();
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {ARTICLES.map((item) => ({ slug: item.slug, ...(lang === 'fr' ? item.fr : item) })).map((a) => (
        <li key={a.slug} className="card flex flex-col gap-2">
          <h3 className="text-lg font-semibold">{a.title}</h3>
          <p className="text-sm text-slate-600">{a.summary}</p>
          <a className="btn-secondary mt-auto" href={`/insights/${a.slug}/`}>{t('Read', 'Lire l’article')}</a>
        </li>
      ))}
    </ul>
  );
}

export default function Insights() {
  const { lang, t } = useT();
  const found = ARTICLES.find((a) => a.slug === window.location.pathname.split('/').filter(Boolean)[1]);
  const article = found && (lang === 'fr' ? found.fr : found);
  if (article) {
    return (
      <article className="wrap max-w-3xl space-y-5 py-10">
        <p><a className="text-sm underline" href="/insights/">{t('All news and articles', 'Toutes les actualités et les articles')}</a></p>
        <h1 className="text-3xl font-bold">{article.title}</h1>
        <p className="text-lg text-slate-600">{article.summary}</p>
        {article.sections.map(([heading, points]) => (
          <section key={heading} className="space-y-2">
            <h2 className="text-xl font-bold">{heading}</h2>
            <ul className="list-disc space-y-1 pl-6 text-slate-700">{points.map((p) => <li key={p}>{p}</li>)}</ul>
          </section>
        ))}
        <p><a className="btn-primary" href="/assessment/">{t('Start the readiness assessment', 'Faire l’autoévaluation')}</a></p>
      </article>
    );
  }
  return (
    <div className="wrap space-y-8 py-10">
      <h1 className="text-3xl font-bold">{t('News and articles', 'Actualités et articles')}</h1>
      <section className="space-y-4"><h2 className="text-2xl font-bold">{t('News', 'Actualités')}</h2><NewsList /></section>
      <section className="space-y-4"><h2 className="text-2xl font-bold">{t('Articles', 'Articles')}</h2><ArticleCards /></section>
    </div>
  );
}
