import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from './AppShell';
import { OverviewPage } from '../pages/OverviewPage';
import { TopicPage } from '../pages/TopicPage';
import { SchemaPage } from '../pages/SchemaPage';
import { DataPage } from '../pages/DataPage';
import { GuidePage } from '../pages/GuidePage';
import { NotFoundPage } from '../pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: 'topics/:slug', element: <TopicPage /> },
      { path: 'schema', element: <SchemaPage /> },
      { path: 'data', element: <DataPage /> },
      { path: 'data/:table', element: <DataPage /> },
      { path: 'guide', element: <GuidePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
