/**
 * Estimated local price for the visitor. The country and province come from their network address (GeoJS) and the
 * exchange rate from ExchangeRate-API. Display only: orders and invoices stay in US dollars.
 */
import { useEffect, useState } from 'react';

export interface Place { country: string; province: string | null; currency: string; rate: number }

const GEO_URL = 'https://get.geojs.io/v1/ip/geo.json';
const RATES_URL = 'https://open.er-api.com/v6/latest/USD';

const EURO = ['AT', 'BE', 'BG', 'CY', 'DE', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PT', 'SI', 'SK'];
const CURRENCY: Record<string, string> = {
  ...Object.fromEntries(EURO.map((code) => [code, 'EUR'])),
  AE: 'AED', AR: 'ARS', AU: 'AUD', BD: 'BDT', BR: 'BRL', CA: 'CAD', CH: 'CHF', CL: 'CLP', CN: 'CNY', CO: 'COP', CZ: 'CZK', DK: 'DKK',
  EG: 'EGP', GB: 'GBP', HK: 'HKD', HU: 'HUF', ID: 'IDR', IL: 'ILS', IN: 'INR', IS: 'ISK', JP: 'JPY', KE: 'KES', KR: 'KRW', MA: 'MAD',
  MX: 'MXN', MY: 'MYR', NG: 'NGN', NO: 'NOK', NZ: 'NZD', PE: 'PEN', PH: 'PHP', PK: 'PKR', PL: 'PLN', QA: 'QAR', RO: 'RON', SA: 'SAR',
  SE: 'SEK', SG: 'SGD', TH: 'THB', TR: 'TRY', TW: 'TWD', UA: 'UAH', US: 'USD', VN: 'VND', ZA: 'ZAR',
};

/** Sales taxes by province or territory, in percent, as of December 2026. Confirm with the accountant: the Saskatchewan rate was not found on an official page. */
export const TAXES: Record<string, [en: string, fr: string, percent: number][]> = {
  AB: [['GST', 'TPS', 5]], BC: [['GST', 'TPS', 5], ['PST', 'TVP', 7]], MB: [['GST', 'TPS', 5], ['RST', 'TVD', 7]],
  NB: [['HST', 'TVH', 15]], NL: [['HST', 'TVH', 15]], NS: [['HST', 'TVH', 14]], NT: [['GST', 'TPS', 5]], NU: [['GST', 'TPS', 5]],
  ON: [['HST', 'TVH', 13]], PE: [['HST', 'TVH', 15]], QC: [['GST', 'TPS', 5], ['QST', 'TVQ', 9.975]],
  SK: [['GST', 'TPS', 5], ['PST', 'TVP', 6]], YT: [['GST', 'TPS', 5]],
};

const PROVINCE_NAMES: Record<string, string> = {
  alberta: 'AB', 'british columbia': 'BC', manitoba: 'MB', 'new brunswick': 'NB', 'newfoundland and labrador': 'NL',
  'nova scotia': 'NS', 'northwest territories': 'NT', nunavut: 'NU', ontario: 'ON', 'prince edward island': 'PE', quebec: 'QC',
  saskatchewan: 'SK', yukon: 'YT',
};
const provinceCode = (name: unknown) => (typeof name === 'string' ? PROVINCE_NAMES[name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()] ?? null : null);

async function getJson(url: string): Promise<any> {
  const response = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

/** Null whenever anything is unknown or unreachable, so the page shows its US dollar prices only. */
async function lookup(): Promise<Place | null> {
  try {
    const geo = await getJson(GEO_URL);
    const country: unknown = geo?.country_code;
    if (typeof country !== 'string' || !/^[A-Z]{2}$/.test(country)) return null;
    const currency = CURRENCY[country] ?? 'USD';
    const rate = currency === 'USD' ? 1 : (await getJson(RATES_URL))?.rates?.[currency];
    if (typeof rate !== 'number' || !(rate > 0) || !Number.isFinite(rate)) return null;
    return { country, province: country === 'CA' ? provinceCode(geo.region) : null, currency, rate };
  } catch {
    return null;
  }
}

let cached: Promise<Place | null> | null = null;
export const forgetPlace = () => { cached = null; };

/** Looked up after the page loads, once per visit. Pre-rendered pages therefore carry US dollar prices only. */
export function usePlace(): Place | null {
  const [place, setPlace] = useState<Place | null>(null);
  useEffect(() => {
    let live = true;
    void (cached ??= lookup()).then((found) => { if (live) setPlace(found); });
    return () => { live = false; };
  }, []);
  return place;
}

export const localMoney = (amount: number, currency: string, lang: 'en' | 'fr') =>
  new Intl.NumberFormat(lang === 'fr' ? 'fr-CA' : 'en-US', { style: 'currency', currency, currencyDisplay: 'code', maximumFractionDigits: 0 }).format(amount);

/** One line under a US dollar amount: the local value, then Canadian taxes where the province is known. */
export function estimate(usd: number, place: Place, lang: 'en' | 'fr'): string {
  const fr = lang === 'fr';
  const amount = usd * place.rate;
  const converted = place.currency === 'USD' ? '' : `≈ ${localMoney(amount, place.currency, lang)}`;
  const taxes = place.province ? TAXES[place.province] : undefined;
  if (!taxes) {
    const note = fr ? 'taxes applicables en sus' : 'plus any applicable taxes';
    return converted ? `${converted}, ${note}` : note[0].toUpperCase() + note.slice(1);
  }
  const total = amount * (1 + taxes.reduce((sum, tax) => sum + tax[2], 0) / 100);
  const names = taxes.map(([en, french, percent]) => (fr ? `${french} ${percent.toLocaleString('fr-CA')} %` : `${en} ${percent}%`)).join(' + ');
  return `${converted || localMoney(amount, place.currency, lang)} + ${names} = ${localMoney(total, place.currency, lang)}`;
}
