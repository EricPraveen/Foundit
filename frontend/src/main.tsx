import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app/App';
import { warmUpBackend } from './lib/api/apiClient';
import './styles/globals.css';

// Trigger a silent health check in production so Render Free Tier wakes up early
warmUpBackend();

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root not found in document.');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
