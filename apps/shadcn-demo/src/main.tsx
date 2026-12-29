import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './main.css';
import { Frame } from './Frame';
import { Shell } from './Shell';

const mode = new URLSearchParams(location.search).get('mode');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {mode === 'light' || mode === 'dark' ? <Frame mode={mode} /> : <Shell />}
  </StrictMode>,
);
