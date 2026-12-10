import { render } from 'preact';
import App from './App.tsx';
import './index.css';

// StrictMode в preact — no-op passthrough, поэтому не используется
render(<App />, document.getElementById('root')!);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
