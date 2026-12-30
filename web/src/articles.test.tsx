import { existsSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BODIES } from './articles/bodies';
import { ARTICLES } from './articles/meta';
import { minutes, parse } from './articles/types';
import { LangProvider } from './lib';
import Insights from './pages/Insights';

describe('articles', () => {
  it('has matching text, citations, images and reading time in both languages', () => {
    for (const a of ARTICLES) {
      const body = BODIES[a.slug];
      expect(existsSync(`public${a.image}`), a.image).toBe(true);
      expect(existsSync(`public${a.image.replace('.svg', '.png')}`)).toBe(true);
      expect(a.minutes).toBe(minutes(body.en));
      expect(parse(body.fr).filter((b) => 'h' in b).length).toBe(parse(body.en).filter((b) => 'h' in b).length);
      for (const lang of ['en', 'fr'] as const) {
        for (const [, n] of body[lang].matchAll(/\[(\d+)\]/g)) expect(Number(n)).toBeLessThanOrEqual(body.refs.length);
      }
    }
  });

  it('leaves drafts out of a normal build', () => {
    expect(ARTICLES.every((a) => a.published && !a.draft)).toBe(true);
  });

  it('shows an article with contents, numbered references and dates', () => {
    render(<LangProvider pathname="/insights/harvest-now-decrypt-later/"><Insights /></LangProvider>);
    expect(screen.getByRole('navigation', { name: 'Contents' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '[1]' })).toHaveAttribute('href', '#ref-1');
    expect(document.body.textContent).toContain('Last verified');
  });
});
