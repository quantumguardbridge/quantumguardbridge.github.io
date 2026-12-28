import { INQUIRIES } from './formRules';
import { fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { CONTACT } from './components/Layout';
import LeadForm from './components/LeadForm';
import { validate } from './formRules';
import { encryptForm } from './leads';
import { LangProvider } from './lib';
import { PAGES } from './pages';
import { localize, parsePath, ROUTES } from './routes';

const good = { name: 'Ada Lovelace', email: 'ada@example.com', organization: '', inquiry: 'pilot', message: 'Hello' };

afterEach(() => { vi.unstubAllGlobals(); window.history.replaceState(null, '', '/'); });

describe('validation', () => {
  it('accepts every inquiry type, each short enough for the management platform', () => {
    for (const [id] of INQUIRIES) { expect(id.length).toBeLessThanOrEqual(20); expect(validate('contact', { ...good, inquiry: id }).errors).toEqual({}); }
  });

  it('requires the marked fields, checks the email, lengths and choices', () => {
    expect(validate('contact', {}).errors).toEqual({ name: 'required', email: 'required', inquiry: 'required', message: 'required' });
    expect(validate('demo', {}).errors).toEqual({ name: 'required', email: 'required', organization: 'required', role: 'required' });
    expect(validate('contact', { ...good, email: 'ada@example', inquiry: 'x', name: 'a'.repeat(121), message: '   ' }).errors).toEqual({ email: 'email', inquiry: 'choice', name: 'long', message: 'required' });
    expect(validate('contact', good).errors).toEqual({});
  });

  it('strips control characters and keeps line breaks in messages only', () => {
    const { values } = validate('contact', { ...good, name: 'Ada\r\n\u0000L', message: 'a\nb\u0007' });
    expect([values.name, values.message]).toEqual(['Ada L', 'a\nb']);
  });
});

describe('encrypted form entry', () => {
  it('shows the script only the form kind and honeypot flag, and fits the size limit', async () => {
    const full = { name: 'é'.repeat(120), email: 'a'.repeat(240) + '@example.com', organization: 'é'.repeat(160), role: 'é'.repeat(100), sector: 'é'.repeat(100), concern: '😀'.repeat(1000) };
    const body = await encryptForm('demo', full, false);
    expect(body).toMatch(/^v2\.demo\.0\.[A-Za-z0-9+/=]+\.[A-Za-z0-9+/=]+\.[A-Za-z0-9+/=]+$/);
    expect(body.length).toBeLessThan(16000);
    expect(body).not.toContain('example');
    expect(await encryptForm('contact', {}, true)).toMatch(/^v2\.contact\.1\./);
  });
});

const fill = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const form = () => render(<LangProvider pathname="/contact/"><LeadForm kind="contact" submitLabel={['Send message', 'Envoyer']} done={<p>Saved!</p>} /></LangProvider>);
const complete = () => { fill(/^Full name/, 'Ada'); fill(/^Work email/, 'ada@example.com'); fill(/^Inquiry type/, 'demo'); fill(/^Message/, 'Hello there'); };
const send = () => fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

describe('submission', () => {
  it('lists errors, links them to their fields and sends nothing', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    form(); send();
    expect(await screen.findByRole('alert')).toHaveFocus();
    expect(screen.getByLabelText(/^Full name/)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/^Full name/)).toHaveAccessibleDescription('This field is required.');
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it.each([['the script refuses', () => Promise.resolve(new Response('{"ok":false}'))], ['the network fails', () => Promise.reject(new Error('offline'))], ['the answer is not JSON', () => Promise.resolve(new Response('<html>'))]])(
    'keeps the input and offers email when %s', async (_name, reply) => {
      vi.stubGlobal('fetch', reply);
      form(); complete(); send();
      expect((await screen.findByRole('alert')).textContent).toContain('info@quantumguardbridge.com');
      expect(screen.getByLabelText(/^Message/)).toHaveValue('Hello there');
      expect(screen.queryByText('Saved!')).toBeNull();
    });

  it('confirms only after storage, with no personal data in the address', async () => {
    const fetch = vi.fn((_url: string, _init: RequestInit) => Promise.resolve(new Response('{"ok":true}')));
    vi.stubGlobal('fetch', fetch);
    form(); complete(); send();
    expect(await screen.findByText('Saved!')).toBeInTheDocument();
    const [url, init] = fetch.mock.calls[0];
    expect(url).not.toMatch(/ada|example/);
    expect(String(init.body)).toMatch(/^v2\.contact\.0\./);
  });

  it('flags a filled honeypot so the script refuses it', async () => {
    const fetch = vi.fn((_url: string, _init: RequestInit) => Promise.resolve(new Response('{"ok":false}')));
    vi.stubGlobal('fetch', fetch);
    form(); complete(); fill(/^Website/, 'x'); send();
    await screen.findByRole('alert');
    expect(String(fetch.mock.calls[0][1].body)).toMatch(/^v2\.contact\.1\./);
  });
});

describe('demo request', () => {
  it.each([[true], [false]])('shows the booking link only when the request is stored (%s)', async (ok) => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(JSON.stringify({ ok }))));
    render(<App Page={PAGES.demo} pathname="/demo/" />);
    fill(/^Name/, 'Ada'); fill(/^Work email/, 'ada@example.com'); fill(/^Organization/, 'Analytical'); fill(/^Role/, 'CISO');
    fireEvent.click(screen.getByRole('button', { name: 'Request the demo' }));
    if (ok) expect((await screen.findByRole('link', { name: 'Book the 30-minute demo' })).getAttribute('href')).toBe(CONTACT.meet30);
    else { await screen.findByRole('alert'); expect(screen.queryByRole('link', { name: 'Book the 30-minute demo' })).toBeNull(); }
  });
});

describe('addresses and pre-rendering', () => {
  it('maps French addresses', () => {
    expect(parsePath('/fr/demo/')).toEqual({ lang: 'fr', path: '/demo/' });
    expect(parsePath('/fr')).toEqual({ lang: 'fr', path: '/' });
    expect(parsePath('/french/')).toEqual({ lang: 'en', path: '/french/' });
    expect(localize('/demo/', 'fr')).toBe('/fr/demo/');
  });

  it('renders every page in both languages without a browser-only error', () => {
    for (const route of ROUTES.filter((r) => r.path !== '/assessment/')) {
      for (const lang of ['en', 'fr'] as const) {
        const html = renderToString(<App Page={PAGES[route.path.split('/')[1]]} pathname={localize(route.path, lang)} />);
        expect(html, route.path).toContain('<h1');
        if (lang === 'fr') expect(html, route.path).toContain('href="/fr/demo/"');
      }
    }
  });

  it('switches language in place and keeps what was typed', () => {
    window.history.replaceState(null, '', '/contact/');
    render(<App Page={PAGES.contact} pathname="/contact/" />);
    fill(/^Full name/, 'Ada');
    fireEvent.click(screen.getByRole('button', { name: 'FR' }));
    expect(window.location.pathname).toBe('/fr/contact/');
    expect(screen.getByLabelText(/^Nom complet/)).toHaveValue('Ada');
  });
});
