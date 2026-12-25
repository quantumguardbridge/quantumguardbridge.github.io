import { renderToString } from 'react-dom/server';
import App from './App';
import { PAGES } from './pages';
import Assessment from './pages/Assessment';
import { parsePath } from './routes';

export { localize, ROUTES, SITE } from './routes';

export function render(pathname: string): string {
  const section = parsePath(pathname).path.split('/')[1];
  return renderToString(<App Page={section === 'assessment' ? Assessment : PAGES[section] ?? PAGES['']} pathname={pathname} />);
}
