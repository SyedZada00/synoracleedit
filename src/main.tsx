import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerWebMcpTools } from './lib/webmcp.ts';

registerWebMcpTools();

// ── Belt-and-suspenders dark paint BEFORE React mounts ────────────────
// Even if index.html's inline <style> is stripped by a proxy or CDN,
// these inline styles guarantee no white frame.
const html = document.documentElement;
const body = document.body;
const root = document.getElementById('root');

html.style.backgroundColor = '#080711';
html.style.colorScheme = 'dark';
body.style.backgroundColor = '#080711';
body.style.margin = '0';
body.style.minHeight = '100%';

if (root) {
  root.style.backgroundColor = '#080711';
  root.style.minHeight = '100dvh';
  if (root.hasChildNodes()) {
    hydrateRoot(root, <App />);
  } else {
    createRoot(root).render(<App />);
  }
} else {
  // Extremely unlikely, but fail loud rather than silently painting white
  console.error('[bootstrap] #root not found in document');
}