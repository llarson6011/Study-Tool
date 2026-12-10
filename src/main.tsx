import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { startCloudSync } from './sync/cloudSync';
import './design/fonts.css';
import './styles.css';
import './design/forge.css';
import './design/study.css';
import './design/guided.css';

const hosted = !!document.querySelector('meta[name="studyforge-hosted"]');

if (!hosted) {
  try {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {
          // Service worker registration is optional in non-HTTPS contexts
        });
      });
    }
  } catch {
    /* sandboxed */
  }
}

let bump: (() => void) | null = null;
const Root: React.FC = () => {
  const [gen, setGen] = useState(0);
  useEffect(() => {
    bump = () => setGen((g) => g + 1);
  }, []);
  return <App key={gen} />;
};

if (hosted) void startCloudSync(() => bump?.());

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
