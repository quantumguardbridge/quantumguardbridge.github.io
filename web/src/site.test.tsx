import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import bank from '../../shared/assessment.public.json';
import vectors from '../../shared/score_vectors.json';
import { evaluate } from './assessment/scoring';
import type { Bank } from './assessment/types';
import { LangProvider } from './lib';
import { encryptLead } from './leads';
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

  it('collects the order on the page and composes the email when no service answers', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
    render(<LangProvider><Upgrade /></LangProvider>);
    fireEvent.click(await screen.findByRole('button', { name: 'Prepare my order' }));
    const form = screen.getByRole('button', { name: 'Prepare my order' }).closest('form')!;
    fireEvent.change(screen.getByLabelText('Company name'), { target: { value: 'Acme' } });
    fireEvent.change(screen.getByLabelText('Billing email'), { target: { value: 'pay@acme.example' } });
    fireEvent.submit(form);
    const link = await screen.findByRole('link', { name: 'Open in my email app' });
    expect(decodeURIComponent(link.getAttribute('href')!)).toContain('Company: Acme\nBilling email: pay@acme.example');
    vi.unstubAllGlobals();
  });
});

describe('report download entry', () => {
  it('is encrypted so that only the private key can read it', async () => {
    const pair = await crypto.subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']);
    const spki = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.exportKey('spki', pair.publicKey))));
    const [version, wrapped, iv, body] = (await encryptLead('a@example.com', 'CISO', spki)).split('.');
    const bytes = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
    const aes = await crypto.subtle.importKey('raw', await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, pair.privateKey, bytes(wrapped)), 'AES-GCM', false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(iv) }, aes, bytes(body));
    expect(version).toBe('v1');
    expect(JSON.parse(new TextDecoder().decode(plain))).toEqual({ email: 'a@example.com', role: 'CISO' });
  });
});
