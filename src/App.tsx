/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Character Catalog here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useMemo } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { appRoutes } from './router/routes.tsx';

const routerBasename = import.meta.env.BASE_URL.replace(/\/+$/u, '') || '/';

export function App() {
  const router = useMemo(() => createBrowserRouter(appRoutes, { basename: routerBasename }), []);
  return <RouterProvider router={router} />;
}
