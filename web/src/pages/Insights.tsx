import { ReactNode, useState } from 'react';
import { BODIES } from '../articles/bodies';
import { ARTICLES } from '../articles/meta';
import { ArticleMeta, CATEGORIES, Category, nbsp, parse, Ref } from '../articles/types';
import { ArticleCards, newsCategory, newsImage, NewsList, useDate } from '../components/Cards';
import { News, NEWS } from '../content';
import { useT } from '../lib';

// The one news briefing with its own illustration.
const CNSA = 'cnsa-2-0-january-2027';

/** Turns [n] into a link to reference n. */
const cited = (text: string): ReactNode[] => text.split(/(\[\d+\])/).map((part, i) =>
  /^\[\d+\]$/.test(part) ? <a key={i} className="text-cobalt-600 underline" href={`#ref-${part.slice(1, -1)}`}>{part}</a> : part);

interface Page { title: string; summary: string; image: string; height?: number; alt: string; byline: ReactNode; blocks: ReturnType<typeof parse>; refs: Ref[]; related: ArticleMeta[] }

function Reader({ page }: { page: Page }) {
  const { t, to } = useT();
  const id = (heading: string) => `s-${page.blocks.filter((b) => 'h' in b).findIndex((b) => 'h' in b && b.h === heading) + 1}`;
  const headings = page.blocks.flatMap((b) => ('h' in b ? [b.h] : []));
  return (
    <article className="wrap py-10">
      <header className="mx-auto max-w-3xl space-y-4">
        <p><a className="text-sm underline" href={to('/insights/')}>{t('All news and articles', 'Toutes les actualités et les articles')}</a></p>
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{page.title}</h1>
        <p className="text-lg text-slate-600">{page.summary}</p>
        <p className="border-y border-slate-200 py-3 text-sm text-slate-600">{page.byline}</p>
        <img src={page.image} alt={page.alt} width="1200" height={page.height ?? 627} className={`h-auto w-full rounded-2xl ${page.height ? 'mx-auto max-w-xl' : ''}`} />
      </header>
      <div className="mx-auto mt-8 grid max-w-5xl gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label={t('Contents', 'Sommaire')} className="h-max text-sm lg:sticky lg:top-24">
          <p className="font-bold uppercase tracking-wider text-slate-600">{t('Contents', 'Sommaire')}</p>
          <ul className="mt-2 space-y-2 border-l-2 border-slate-200 pl-3">
            {headings.map((h) => <li key={h}><a className="hover:underline" href={`#${id(h)}`}>{h}</a></li>)}
            {page.refs.length > 0 && <li><a className="hover:underline" href="#references">{t('References', 'Références')}</a></li>}
          </ul>
        </nav>
        <div className="prose-qgb max-w-2xl">
          {page.blocks.map((b, i) => ('h' in b ? <h2 key={i} id={id(b.h)}>{b.h}</h2> : 'ul' in b ? <ul key={i}>{b.ul.map((li) => <li key={li}>{cited(li)}</li>)}</ul> : <p key={i}>{cited(b.p)}</p>))}
          {page.refs.length > 0 && (
            <section aria-labelledby="references">
              <h2 id="references">{t('References', 'Références')}</h2>
              <ol className="space-y-2 text-sm">
                {page.refs.map((r, i) => <li key={r.url} id={`ref-${i + 1}`} className="grid grid-cols-[2.5rem_1fr]"><span>[{i + 1}]</span><span>{r.text} <a className="break-all text-cobalt-600 underline" href={r.url} target="_blank" rel="noopener noreferrer">{r.url}</a></span></li>)}
              </ol>
            </section>
          )}
          <p><a className="btn-primary !no-underline" href={to('/assessment/')}>{t('Start the readiness assessment', 'Faire l’autoévaluation')}</a></p>
        </div>
      </div>
      {page.related.length > 0 && (
        <aside aria-labelledby="related" className="mt-12 space-y-4">
          <h2 id="related" className="text-2xl font-bold">{t('Related articles', 'Articles connexes')}</h2>
          <ArticleCards items={page.related} />
        </aside>
      )}
    </article>
  );
}

const relatedTo = (category: Category, slug: string) =>
  ARTICLES.filter((a) => a.slug !== slug).sort((a, b) => Number(b.category === category) - Number(a.category === category)).slice(0, 3);

function Listing() {
  const { lang, t } = useT();
  const [picked, setPicked] = useState<Category | null>(null);
  const match = (c: Category) => !picked || c === picked;
  const articles = ARTICLES.filter((a) => match(a.category));
  const news = NEWS.filter((n: News) => match(newsCategory(n)));
  const used = new Set([...ARTICLES.map((a) => a.category), ...NEWS.map(newsCategory)]);
  return (
    <div className="wrap space-y-10 py-10">
      <header className="space-y-4">
        <h1 className="text-4xl font-bold">{t('News and articles', 'Actualités et articles')}</h1>
        <p className="max-w-2xl text-slate-600">{t('Post-quantum cryptography, with sources you can check.', 'La cryptographie post-quantique, avec des sources vérifiables.')} <a className="underline" href={t('/feed.xml', '/fr/feed.xml')}>{t('RSS feed', 'Fil RSS')}</a></p>
        <div role="group" aria-label={t('Filter by category', 'Filtrer par catégorie')} className="flex flex-wrap gap-2">
          <button type="button" className="chip" aria-pressed={!picked} onClick={() => setPicked(null)}>{t('All', 'Tout')}</button>
          {(Object.keys(CATEGORIES) as Category[]).filter((c) => used.has(c)).map((c) => <button key={c} type="button" className="chip" aria-pressed={picked === c} onClick={() => setPicked(c)}>{CATEGORIES[c][lang]}</button>)}
        </div>
      </header>
      <section aria-labelledby="articles" className="space-y-4">
        <h2 id="articles" className="text-2xl font-bold">{t('Articles', 'Articles')}</h2>
        {articles.length ? <ArticleCards items={articles} feature /> : <p>{t('No article in this category yet.', 'Aucun article dans cette catégorie pour le moment.')}</p>}
      </section>
      <section aria-labelledby="news" className="space-y-4">
        <h2 id="news" className="text-2xl font-bold">{t('News', 'Actualités')}</h2>
        {news.length ? <NewsList items={news} feature /> : <p>{t('No news in this category yet.', 'Aucune actualité dans cette catégorie pour le moment.')}</p>}
      </section>
    </div>
  );
}

export default function Insights() {
  const { lang, t, path } = useT();
  const format = useDate();
  const slug = path.split('/')[2];
  const meta = ARTICLES.find((a) => a.slug === slug);
  if (meta) {
    const body = BODIES[meta.slug];
    return <Reader page={{
      ...meta[lang], image: meta.image, blocks: parse(lang === 'fr' ? nbsp(body[lang]) : body[lang]), refs: body.refs, related: relatedTo(meta.category, meta.slug),
      byline: <>{t('By QuantumGuard Bridge', 'Par QuantumGuard Bridge')} · {meta.published ? <>{t('Published', 'Publié le')} <time dateTime={meta.published}>{format(meta.published)}</time></> : <b>{t('Draft, not published', 'Brouillon non publié')}</b>} · {t('Last verified', 'Dernière vérification le')} <time dateTime={meta.verified}>{format(meta.verified)}</time> · {t(`${meta.minutes} min read`, `${meta.minutes} min de lecture`)}</>,
    }} />;
  }
  const news = NEWS.find((n) => n.slug === slug && n.article);
  if (news) {
    const category = newsCategory(news);
    return <Reader page={{
      title: news.title[lang], summary: news.body[lang], height: news.image ? 1500 : undefined, image: news.image ?? (news.slug === CNSA ? `/articles/${CNSA}.svg` : newsImage(category)),
      alt: news.alt?.[lang] ?? (news.slug === CNSA ? t('A timeline marked 2027, 2030 and 2031 beside a lock and stacked post-quantum parameter sets.', 'Une chronologie marquée 2027, 2030 et 2031, près d’un cadenas et de jeux de paramètres post-quantiques empilés.') : ''),
      refs: [{ text: `${(lang === 'fr' && news.sourceFr) || news.source}, ${t('source document', 'document source')}.`, url: news.url }, ...(news.refs ?? []).map((r) => ({ text: r.text[lang], url: r.url }))], related: relatedTo(category, news.slug),
      blocks: news.article![lang].flatMap(([h, ps]) => [{ h }, { ul: ps }]),
      byline: <>{t('By QuantumGuard Bridge', 'Par QuantumGuard Bridge')} · <time dateTime={news.date}>{format(news.date)}</time> · <a className="underline" href={news.url} target="_blank" rel="noopener noreferrer">{t('Source: ', 'Source : ')}{(lang === 'fr' && news.sourceFr) || news.source}</a></>,
    }} />;
  }
  return <Listing />;
}
