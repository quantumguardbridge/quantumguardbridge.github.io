import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { Lang, localize, parsePath, ROUTES } from './routes';

export type { Lang };
const LangContext = createContext<{ lang: Lang; path: string; setLang: (lang: Lang) => void }>({ lang: 'en', path: '/', setLang: () => {} });

/** The address decides the language: /fr/... is French. The switch changes it in place, so nothing typed is lost. */
export function LangProvider({ children, pathname }: { children: ReactNode; pathname?: string }) {
  const start = parsePath(pathname ?? (typeof window === 'undefined' ? '/' : window.location.pathname));
  const [lang, setLang] = useState<Lang>(start.lang);
  useEffect(() => {
    document.documentElement.lang = lang;
    const route = ROUTES.find((r) => r.path === start.path);
    if (route) document.title = route[lang][0];
    if (parsePath(window.location.pathname).lang !== lang) window.history.replaceState(null, '', localize(start.path, lang) + window.location.hash);
  }, [lang, start.path]);
  return <LangContext.Provider value={{ lang, path: start.path, setLang }}>{children}</LangContext.Provider>;
}

export function useT() {
  const { lang, path, setLang } = useContext(LangContext);
  return { lang, path, setLang, t: <T,>(en: T, fr: T): T => (lang === 'fr' ? fr : en), to: (href: string) => localize(href, lang) };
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
