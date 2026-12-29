import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { recordPageVisit } from './lib/pageVisit';
import './styles.css';

void recordPageVisit();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
