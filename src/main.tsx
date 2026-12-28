import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource/forum/400.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
import App from './App.tsx';
import './index.css';
import { aplicarEscolhaNoCss } from './movimento';

aplicarEscolhaNoCss();

const raiz = document.getElementById('root')!;
const pagina = (
  <StrictMode>
    <App />
  </StrictMode>
);

// No build o HTML já vem pronto (scripts/prerender.mjs); em `vite dev`, não.
if (raiz.firstElementChild) hydrateRoot(raiz, pagina);
else createRoot(raiz).render(pagina);
