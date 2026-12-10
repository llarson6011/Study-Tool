import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './design/fonts.css';
import './styles.css';
import './design/forge.css';
import './design/study.css';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration is optional in non-HTTPS contexts
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
