import type { ComponentType } from 'react';
import Layout from './components/Layout';
import { LangProvider } from './lib';

export default function App({ Page, pathname }: { Page: ComponentType; pathname: string }) {
  return <LangProvider pathname={pathname}><Layout><Page /></Layout></LangProvider>;
}
