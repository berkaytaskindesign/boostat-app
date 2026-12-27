import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from './layout/AppShell';
import { BrandLayout } from './layout/BrandLayout';
import { AnalysisPage } from './pages/AnalysisPage';
import { BrandsPage } from './pages/BrandsPage';
import { ComparePage } from './pages/ComparePage';
import { CompetitorsPage } from './pages/CompetitorsPage';
import { LibraryPage } from './pages/LibraryPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PromptPage } from './pages/PromptPage';
import { PromptsPage } from './pages/PromptsPage';
import { TriggersPage } from './pages/TriggersPage';

export const router = createBrowserRouter([
  // The landing page has its own header, so it sits outside the app's shell.
  { path: '/landing', lazy: async () => ({ Component: (await import('./pages/landing/LandingPage')).LandingPage }) },
  { path: '/landing-2', element: <Navigate to="/landing" replace /> },
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <BrandsPage /> },
      { path: '/compare', element: <ComparePage /> },
      { path: '/library', element: <LibraryPage /> },
      {
        path: '/brands/:brandId',
        element: <BrandLayout />,
        children: [
          { index: true, element: <Navigate to="prompts" replace /> },
          { path: 'prompts', element: <PromptsPage /> },
          { path: 'prompts/:promptId', element: <PromptPage /> },
          { path: 'competitors', element: <CompetitorsPage /> },
          { path: 'analysis', element: <AnalysisPage /> },
          { path: 'triggers', element: <TriggersPage /> },
        ],
      },
      // Loaded on demand, so it adds nothing to the pages people use.
      { path: '/design-system/:entryId?', lazy: async () => ({ Component: (await import('./pages/design-system/DesignSystemPage')).DesignSystemPage }) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
