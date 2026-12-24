import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

export type Lang = 'en' | 'fr';
const LangContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({ lang: 'en', setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('qgb-lang') === 'fr' ? 'fr' : 'en'));
  useEffect(() => {
    localStorage.setItem('qgb-lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);
  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useT() {
  const { lang, setLang } = useContext(LangContext);
  return { lang, setLang, t: <T,>(en: T, fr: T): T => (lang === 'fr' ? fr : en) };
}

const API_BASE = (import.meta.env.VITE_API_BASE ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function api<T>(path: string, body?: unknown, token?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'The service could not be reached.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new ApiError(response.status, typeof data?.detail === 'string' ? data.detail : 'This service is not available right now.');
  }
  return data as T;
}

/** False on static-only hosting, where no API answers. Null while checking. */
export function useService(): boolean | null {
  const [online, setOnline] = useState<boolean | null>(null);
  useEffect(() => { api('/api/health').then(() => setOnline(true), () => setOnline(false)); }, []);
  return online;
}
