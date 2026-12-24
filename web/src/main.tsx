import React, { ComponentType, lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/source-serif-4';
import './index.css';
import Layout from './components/Layout';
import { LangProvider } from './lib';
import About from './pages/About';
import Home from './pages/Home';
import Insights from './pages/Insights';
import Privacy from './pages/Privacy';
import Scan from './pages/Scan';
import Upgrade from './pages/Upgrade';

// The assessment carries the chart library; other pages do not need to download it.
const Assessment = lazy(() => import('./pages/Assessment'));
const pages: Record<string, ComponentType> = { about: About, assessment: Assessment, scan: Scan, upgrade: Upgrade, privacy: Privacy, insights: Insights };
const Page = pages[window.location.pathname.split('/').filter(Boolean)[0] ?? ''] ?? Home;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LangProvider><Layout><Suspense fallback={<p className="wrap py-10">Loading…</p>}><Page /></Suspense></Layout></LangProvider>
  </React.StrictMode>,
);
