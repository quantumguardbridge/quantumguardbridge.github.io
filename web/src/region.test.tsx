import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { LangProvider } from './lib';
import Upgrade from './pages/Upgrade';
import { estimate } from './region';

/** Answers the two outside services; the site's own service is offline, as on static hosting. */
function visitor(country_code: string, region?: string) {
  vi.stubGlobal('fetch', (url: string) => {
    const body = url.includes('geojs') ? { country_code, region } : url.includes('er-api') ? { rates: { CAD: 1.4, EUR: 0.9 } } : null;
    return body ? Promise.resolve(new Response(JSON.stringify(body))) : Promise.reject(new Error('offline'));
  });
  render(<LangProvider><Upgrade /></LangProvider>);
}
const plain = (text: string | null) => text?.replace(/\s/g, ' ');
const cardText = async () => plain((await screen.findByTestId('estimate-small')).textContent);

describe('local price estimate', () => {
  it('converts and adds both Quebec taxes, keeping the US dollar price', async () => {
    visitor('CA', 'Québec');
    expect(await cardText()).toBe('≈ CAD 11,060 + GST 5% + QST 9.975% = CAD 12,716');
    expect(screen.getAllByText('$7,900 USD / year').length).toBeGreaterThan(0);
  });

  it('follows the province chosen in the form over the network address', async () => {
    visitor('CA', 'Quebec');
    await cardText();
    fireEvent.change(await screen.findByLabelText('Province or territory'), { target: { value: 'ON' } });
    expect(plain(screen.getByTestId('order-estimate').textContent)).toBe('≈ CAD 11,060 + HST 13% = CAD 12,498');
  });

  it('shows Enterprise and Government as a reviewed quote with a starting price', async () => {
    visitor('CA', 'Quebec');
    await cardText();
    for (const id of ['enterprise', 'government']) expect(screen.queryByTestId(`estimate-${id}`)).toBeNull();
    fireEvent.change(screen.getByLabelText('Plan'), { target: { value: 'government' } });
    expect(screen.getByTestId('order-price').textContent).toBe('Starting at $65,000 USD / year (request a quote)');
    expect(screen.queryByTestId('order-total')).toBeNull();
    expect(screen.getByLabelText(/^Extra users/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Request a quote' })).toBeInTheDocument();
  });

  it('publishes service floors, outside the order form', async () => {
    visitor('CA', 'Quebec');
    await cardText();
    for (const [id, from] of [['training', '$4,900'], ['advisory', '$15,000'], ['retainer', '$5,000']]) expect(screen.getByTestId(`service-${id}`).textContent).toContain(`Starting at ${from}`);
    expect(screen.getByRole('link', { name: 'Ask about training' }).getAttribute('href')).toBe('/contact/#send');
    expect(screen.queryByRole('option', { name: /Training|Consulting/ })).toBeNull();
  });

  it('taxes a US dollar amount when a visitor from abroad picks a province', async () => {
    visitor('US');
    await cardText();
    fireEvent.change(await screen.findByLabelText('Province or territory'), { target: { value: 'ON' } });
    expect(plain(screen.getByTestId('order-estimate').textContent)).toBe('USD 7,900 + HST 13% = USD 8,927');
  });

  it('invents no tax outside Canada', async () => {
    visitor('FR');
    expect(await cardText()).toBe('≈ EUR 7,110, plus any applicable taxes');
  });

  it('shows only US dollars when the lookup fails', async () => {
    render(<LangProvider><Upgrade /></LangProvider>);
    await screen.findByRole('button', { name: 'Place my order' });
    expect(screen.queryByTestId('estimate-small')).toBeNull();
    expect(screen.queryByTestId('order-estimate')).toBeNull();
  });

  it('writes French taxes and drops the conversion for US dollar visitors', () => {
    expect(estimate(100, { country: 'CA', province: 'QC', currency: 'CAD', rate: 1 }, 'fr')).toContain('TPS 5 % + TVQ 9,975 %');
    expect(estimate(100, { country: 'US', province: null, currency: 'USD', rate: 1 }, 'en')).toBe('Plus any applicable taxes');
  });
});
