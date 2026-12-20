import { Navigate } from 'react-router';
import type { RouteObject } from 'react-router';
import { AppLayout } from '../components/AppLayout.tsx';
import { AboutPage } from '../pages/AboutPage.tsx';
import { CatalogPage } from '../pages/CatalogPage.tsx';
import { CharacterDetailPage } from '../pages/CharacterDetailPage.tsx';
import { NotFoundPage } from '../pages/NotFoundPage.tsx';

export const appRoutes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      {
        path: '/',
        element: <Navigate to="/characters?page=1" replace />,
      },
      {
        path: '/characters',
        element: <CatalogPage />,
        children: [
          {
            path: ':id',
            element: <CharacterDetailPage />,
          },
        ],
      },
      {
        path: '/about',
        element: <AboutPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
];
