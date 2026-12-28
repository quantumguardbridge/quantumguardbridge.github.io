import { ExternalLink } from 'lucide-react';
import { ARTICLES, NEWS } from '../content';
import { useT } from '../lib';

export function NewsList({ limit = NEWS.length }: { limit?: number }) {
  const { lang, to } = useT();
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {NEWS.slice(0, limit).map((item) => (
        <li key={item.slug} className="card space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700"><time dateTime={item.date}>{item.date}</time> · {(lang === 'fr' && item.sourceFr) || item.source}</p>
          <h3 className="text-lg font-semibold">{item.title[lang]}</h3>
          <p className="text-sm text-slate-600">{item.body[lang]}</p>
          {item.article && <p><a className="text-sm font-semibold underline" href={to(`/insights/${item.slug}/`)}>{lang === 'fr' ? 'Lire le dossier' : 'Read the briefing'}<span className="sr-only">: {item.title[lang]}</span></a></p>}
          <a className="inline-flex items-center gap-1 text-sm font-semibold text-cobalt-600 underline" href={item.url} target="_blank" rel="noopener noreferrer">{lang === 'fr' ? 'Consulter la source' : 'Read the source'} <ExternalLink className="h-3 w-3" /></a>
        </li>
      ))}
    </ul>
  );
}

export function ArticleCards() {
  const { lang, t, to } = useT();
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {ARTICLES.map((item) => ({ slug: item.slug, ...(lang === 'fr' ? item.fr : item) })).map((a) => (
        <li key={a.slug} className="card flex flex-col gap-2">
          <h3 className="text-lg font-semibold">{a.title}</h3>
          <p className="text-sm text-slate-600">{a.summary}</p>
          <a className="btn-secondary mt-auto" href={to(`/insights/${a.slug}/`)}>{t('Read', 'Lire l’article')}</a>
        </li>
      ))}
    </ul>
  );
}

export default function Insights() {
  const { lang, t, to, path } = useT();
  const slug = path.split('/')[2];
  const found = ARTICLES.find((a) => a.slug === slug);
  const news = NEWS.find((n) => n.slug === slug && n.article);
  const article = found ? (lang === 'fr' ? found.fr : found) : news && { title: news.title[lang], summary: news.body[lang], sections: news.article![lang] };
  if (article) {
    return (
      <article className="wrap max-w-3xl space-y-5 py-10">
        <p><a className="text-sm underline" href={to('/insights/')}>{t('All news and articles', 'Toutes les actualités et les articles')}</a></p>
        <h1 className="text-3xl font-bold">{article.title}</h1>
        {news && <p className="text-sm text-slate-600"><time dateTime={news.date}>{news.date}</time> · <a className="underline" href={news.url} target="_blank" rel="noopener noreferrer">{t('Source: ', 'Source : ')}{(lang === 'fr' && news.sourceFr) || news.source}</a></p>}
        <p className="text-lg text-slate-600">{article.summary}</p>
        {article.sections.map(([heading, points]) => (
          <section key={heading} className="space-y-2">
            <h2 className="text-xl font-bold">{heading}</h2>
            <ul className="list-disc space-y-1 pl-6 text-slate-700">{points.map((p) => <li key={p}>{p}</li>)}</ul>
          </section>
        ))}
        <p><a className="btn-primary" href={to('/assessment/')}>{t('Start the readiness assessment', 'Faire l’autoévaluation')}</a></p>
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
