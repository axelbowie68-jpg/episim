import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import QuickToolbar from './components/QuickToolbar.jsx';
import { UI_TEXT } from './i18n.js';
import './styles.css';

function Root() {
  const [lang, setLang] = useState(() => localStorage.getItem('episim_lang') || 'fr');

  useEffect(() => {
    localStorage.setItem('episim_lang', lang);
    document.documentElement.lang = lang;
    window.__EPISIM_LANG__ = lang;
    window.dispatchEvent(new CustomEvent('episim-lang-change', { detail: lang }));
  }, [lang]);

  const t = UI_TEXT[lang] || UI_TEXT.fr;

  return (
    <React.StrictMode>
      <div
        className="safety-banner"
        role="note"
        style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', justifyContent: 'space-between' }}
      >
        <div>
          {t.safety} <a href="tel:15">15</a> / <a href="tel:112">112</a>.
        </div>
        <QuickToolbar lang={lang} onToggleLang={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))} />
      </div>
      <App lang={lang} />
    </React.StrictMode>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />);
