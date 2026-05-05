import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Prevent ResizeObserver loop error from showing up in the console/overlay
// This is a common benign error with Monaco Editor and responsive charts
window.addEventListener('error', (e) => {
  const message = e.message || '';
  const isResizeObserverError = message.includes('ResizeObserver loop completed with undelivered notifications.');
  const isViteOverlayError = message.includes('stackframe') || message.includes('error-stack-parser') || message.includes('[object Event]');

  if (isResizeObserverError || isViteOverlayError) {
    e.stopImmediatePropagation();
    e.preventDefault();
  }
}, true);

// Also handle the unhandledrejection variant
window.addEventListener('unhandledrejection', (e) => {
  const reason = e.reason;
  const message = (reason && reason.message) || '';
  const isResizeObserverError = message.includes('ResizeObserver loop completed with undelivered notifications.');
  
  if (isResizeObserverError) {
    e.stopImmediatePropagation();
    e.preventDefault();
  }
}, true);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
