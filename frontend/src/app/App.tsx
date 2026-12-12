import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '@/features/auth';
import { ThemeProvider } from '@/features/theme';
import { WorkflowProvider } from '@/features/workflow';
import { PwaStatusOverlay } from '@/features/pwa';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { router } from './router';

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <WorkflowProvider>
            <PwaStatusOverlay />
            <RouterProvider router={router} />
          </WorkflowProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
