import { renderToString } from 'react-dom/server';
import App from './App';
import { PAGES } from './pages';
import Assessment from './pages/Assessment';
import Insights from './pages/Insights';
import { parsePath } from './routes';

export { localize, ROUTES, SITE } from './routes';
export { NEWS } from './content';

export function render(pathname: string): string {
  const section = parsePath(pathname).path.split('/')[1];
  return renderToString(<App Page={section === 'assessment' ? Assessment : section === 'insights' ? Insights : PAGES[section] ?? PAGES['']} pathname={pathname} />);
}
