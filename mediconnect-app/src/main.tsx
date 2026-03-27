import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

(async () => {
  if (import.meta.env.DEV) {
    const { startMockServiceWorker } = await import('./mocks/browser');
    await startMockServiceWorker();
  }

  const rootEl = document.getElementById('root');
  if (!rootEl) {
    throw new Error('Root element not found');
  }

  createRoot(rootEl as HTMLElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
})();
