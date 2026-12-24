import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import bank from '../../shared/assessment.public.json';
import vectors from '../../shared/score_vectors.json';
import { evaluate } from './assessment/scoring';
import type { Bank } from './assessment/types';
import { LangProvider } from './lib';
import { takePrefill } from './pages/Upgrade';
import Upgrade from './pages/Upgrade';

const full = bank as unknown as Bank;
const ids = full.dimensions.flatMap((d) => d.questions.map((q) => q.id));

describe('public assessment', () => {
  it('scores like the server', () => {
    for (const c of vectors as { fill: number; set: Record<string, number>; total: number }[]) {
      expect(evaluate(full, { ...Object.fromEntries(ids.map((id) => [id, c.fill])), ...c.set }, false).total_score).toBe(c.total);
    }
  });

  it('shows one roadmap action per period and counts two as locked', () => {
    const { roadmap } = evaluate(full, Object.fromEntries(ids.map((id) => [id, 3])), false);
    expect([roadmap.d30.length, roadmap.d30_locked, roadmap.d90.length]).toEqual([1, 2, 1]);
  });
});

describe('upgrade page', () => {
  it('reads the pre-fill and removes it from the address bar', () => {
    let replaced = '';
    const prefill = takePrefill(
      { hash: '#deployment=onprem&tenant_id=t1&tenant_name=Acme%0Arm&hardware_id=h1', search: '', pathname: '/upgrade/' } as Location,
      { replaceState: (_a: unknown, _b: string, url: string) => { replaced = url; } } as unknown as History,
    );
    expect(prefill).toMatchObject({ deployment: 'onprem', tenant_id: 't1', tenant_name: 'Acmerm', hardware_id: 'h1' });
    expect(replaced).toBe('/upgrade/');
  });

  it('asks for hardware identifiers only for self-hosted and warns about bank fraud', () => {
    render(<LangProvider><Upgrade /></LangProvider>);
    expect(screen.getByText(/We never change bank details by email/)).toBeInTheDocument();
    expect(screen.getByLabelText('Hardware ID')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: /Cloud SaaS/ }));
    expect(screen.queryByLabelText('Hardware ID')).toBeNull();
  });

  it('offers an email order instead of a form when no service answers', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
    render(<LangProvider><Upgrade /></LangProvider>);
    expect(await screen.findByRole('link', { name: 'Email my order' })).toHaveAttribute('href', expect.stringContaining('mailto:info@'));
    expect(screen.queryByLabelText('Billing email')).toBeNull();
    vi.unstubAllGlobals();
  });
});
