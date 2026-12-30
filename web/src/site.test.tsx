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
import About from './pages/About';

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
  it('reads plan and identifiers from the fragment only, then clears the address bar', () => {
    let replaced = '';
    const history = { replaceState: (_a: unknown, _b: string, url: string) => { replaced = url; } } as unknown as History;
    const prefill = takePrefill({ hash: '#plan=medium&tenant_id=t1&tenant_name=Acme%0Arm&hardware_id=h1', search: '', pathname: '/upgrade/' } as Location, history);
    expect(prefill).toMatchObject({ plan: 'medium', tenant_id: 't1', tenant_name: 'Acmerm', hardware_id: 'h1' });
    expect(replaced).toBe('/upgrade/');
    const fromQuery = takePrefill({ hash: '#plan=free', search: '?plan=medium&tenant_id=t1&status=success', pathname: '/upgrade/' } as Location, history);
    expect(fromQuery).toMatchObject({ plan: '', tenant_id: '', status: 'success' });
  });

  it('pre-selects the plan and price sent by the QGB app without logging or re-exposing anything', async () => {
    // The same address the platform test expects from "Select Small Business", with another plan to prove selection.
    window.history.replaceState(null, '', '/upgrade/#plan=medium&tenant_name=Acme+Corp&tenant_id=11111111-2222-3333-4444-555555555555&hardware_id=hw-0123456789');
    const logs = (['log', 'info', 'warn', 'error', 'debug'] as const).map((level) => vi.spyOn(console, level));
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
    vi.resetModules();
    const { default: Page } = await import('./pages/Upgrade');
    const { LangProvider: Provider } = await import('./lib');
    render(<Provider><Page /></Provider>);
    expect([window.location.hash, window.location.search]).toEqual(['', '']);
    expect((screen.getByLabelText('Plan') as HTMLSelectElement).value).toBe('medium');
    expect(screen.getByTestId('order-price')).toHaveTextContent('$24,000 USD / year');
    expect(screen.getByLabelText('Tenant name')).toHaveValue('Acme Corp');
    expect(screen.getByLabelText('Tenant ID')).toHaveValue('11111111-2222-3333-4444-555555555555');
    expect(screen.getByLabelText('Hardware ID')).toHaveValue('hw-0123456789');
    fireEvent.change(screen.getByLabelText('Term'), { target: { value: '3' } });
    expect(screen.getByTestId('order-total')).toHaveTextContent('$61,200 USD');
    fireEvent.change(screen.getByLabelText('Company name'), { target: { value: 'Acme' } });
    fireEvent.change(screen.getByLabelText('Billing email'), { target: { value: 'pay@acme.example' } });
    fireEvent.submit((await screen.findByRole('button', { name: 'Place my order' })).closest('form')!);
    const body = decodeURIComponent((await screen.findByRole('link', { name: 'Open in my email app' })).getAttribute('href')!);
    for (const line of ['Plan ID: medium', 'Price: $61,200 USD for 3 year(s)', 'Term: 3 year(s), expiry-days 1095', 'Modules: net,app', 'Tenant name: Acme Corp',
      'Tenant ID: 11111111-2222-3333-4444-555555555555', 'Hardware ID: hw-0123456789', 'We never change payment or bank details by email']) {
      expect(body).toContain(line);
    }
    for (const spy of logs) for (const call of spy.mock.calls) expect(String(call)).not.toMatch(/hw-0123456789|11111111-2222/);
    logs.forEach((spy) => spy.mockRestore());
    vi.unstubAllGlobals();
  });

  it('offers self-hosted only, offers Cloud SaaS on request and warns about bank fraud', () => {
    render(<LangProvider><Upgrade /></LangProvider>);
    expect(screen.getByText(/We never change bank details by email/)).toBeInTheDocument();
    expect(screen.getByText('Available to registered clients on request.')).toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: /Cloud SaaS/ })).toBeNull();
    expect(screen.getByRole('link', { name: 'Request access by email' }).getAttribute('href')).toMatch(/^mailto:info@quantumguardbridge\.com/);
    expect(screen.getByLabelText('Hardware ID')).toBeInTheDocument();
  });

  it('collects the order on the page and composes the email when no service answers', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
    render(<LangProvider><Upgrade /></LangProvider>);
    fireEvent.click(await screen.findByRole('button', { name: 'Place my order' }));
    const form = screen.getByRole('button', { name: 'Place my order' }).closest('form')!;
    fireEvent.change(screen.getByLabelText('Company name'), { target: { value: 'Acme' } });
    fireEvent.change(screen.getByLabelText('Billing email'), { target: { value: 'pay@acme.example' } });
    fireEvent.submit(form);
    const link = await screen.findByRole('link', { name: 'Open in my email app' });
    expect(decodeURIComponent(link.getAttribute('href')!)).toContain('Company: Acme\nBilling email: pay@acme.example');
    vi.unstubAllGlobals();
  });
});

describe('user seats', () => {
  it('adds paid users to the total and the order, and offers none to individuals', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
    render(<LangProvider><Upgrade /></LangProvider>);
    fireEvent.click(await screen.findByRole('button', { name: 'Place my order' }));
    fireEvent.change(screen.getByLabelText('Plan'), { target: { value: 'small' } });
    fireEvent.change(screen.getByLabelText(/^Extra users/), { target: { value: '3' } });
    expect(screen.getByTestId('order-total').textContent).toContain('$8,800 USD');
    fireEvent.change(screen.getByLabelText('Company name'), { target: { value: 'Acme' } });
    fireEvent.change(screen.getByLabelText('Billing email'), { target: { value: 'pay@acme.example' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Place my order' }).closest('form')!);
    expect((await screen.findByRole('link', { name: 'Open in my email app' })).closest('div[role="status"]')!.textContent).toContain('Users: 6 (3 included, 3 extra)');
    fireEvent.change(screen.getByLabelText('Plan'), { target: { value: 'individual' } });
    expect(screen.queryByLabelText(/^Extra users/)).toBeNull();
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

describe('about page', () => {
  it('states the founding, the mission and links the company LinkedIn page', () => {
    render(<LangProvider><About /></LangProvider>);
    expect(document.body.textContent).toContain('founded in November 2025');
    expect(document.body.textContent).toContain('stay secure in the quantum era');
    expect(screen.getByRole('link', { name: 'Follow us on LinkedIn' }).getAttribute('href')).toBe('https://www.linkedin.com/company/110106196');
  });
});
