import { createBrowserRouter, redirect } from 'react-router';
import { Shell } from './os/Shell';
import { GlyphHero } from './pages/GlyphHero';

// The portfolio (Cases) is static files under public/cases and public/type520, not routes. A host that
// answers the bare folder address with this app (the dev server does) is sent on to the page itself.
const page = (file: string) => () => { window.location.replace(file); return null; };

// The landing ships in the main bundle; every other page is split into its own chunk.
export const router = createBrowserRouter([
  {
    Component: Shell,
    HydrateFallback: () => null,
    children: [
      { path: '/', Component: GlyphHero },
      { path: '/engine', loader: () => redirect('/engine/layering') },
      { path: '/engine/:principle/:mode?', lazy: () => import('./pages/NodeEngine').then(m => ({ Component: m.NodeEnginePage })) },
      // Keep the original test-ground available without altering its state or styling.
      { path: '/engine-classic/:principle/:mode?', lazy: () => import('./pages/Engine').then(m => ({ Component: m.EnginePage })) },
      { path: '/field', lazy: () => import('./pages/Field').then(m => ({ Component: m.FieldPage })) },
      { path: '/field/:id', lazy: () => import('./pages/Case').then(m => ({ Component: m.CasePage })) },
      { path: '/cases', loader: page('/cases/index.html') },
      { path: '/type520', loader: page('/type520/index.html') },
      { path: '/tools', lazy: () => import('./pages/Tools').then(m => ({ Component: m.ToolsPage })) },
      // Unknown paths fall back to the landing, like unknown hashes in the v2 prototype.
      { path: '*', loader: () => redirect('/') },
    ],
  },
]);
