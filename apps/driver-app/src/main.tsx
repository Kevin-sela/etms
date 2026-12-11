import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@etms/web-ui/styles.css';
import './driver.css';
import { ToastProvider } from '@etms/web-ui';
import { App } from './App.tsx';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>
);
