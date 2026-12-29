import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LangProvider } from './i18n/lang';
import './styles/bunker.css';
import './styles/chronos.css';
import './styles/lab13.css';
import './styles/nocturne.css';
import './styles/abyss.css';
import './styles/chapters.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <LangProvider>
        <App />
      </LangProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
