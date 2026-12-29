import React, { useEffect, useState } from 'react';
import { UI_TEXT } from '../i18n.js';

export default function QuickToolbar({ lang, onToggleLang }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showTip, setShowTip] = useState(false);
  const t = UI_TEXT[lang] || UI_TEXT.fr;

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleHomeClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        await deferredPrompt.userChoice;
      } finally {
        setDeferredPrompt(null);
      }
    } else {
      setShowTip((v) => !v);
    }
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginLeft: 'auto' }}>
      <button
        type="button"
        className="secondary-btn"
        onClick={onToggleLang}
        aria-label="Changer la langue / Switch language"
        style={{ padding: '6px 10px', fontSize: '0.85rem', cursor: 'pointer' }}
      >
        🌐 {t.langBtn}
      </button>
      <button
        type="button"
        className="secondary-btn"
        onClick={handleHomeClick}
        title={t.homeTitle}
        style={{ padding: '6px 10px', fontSize: '0.85rem', cursor: 'pointer' }}
      >
        🏠 {t.homeBtn}
      </button>
      {showTip && (
        <div
          role="status"
          style={{
            width: '100%',
            fontSize: '0.82rem',
            padding: '6px 10px',
            borderRadius: '8px',
            background: 'rgba(37,99,235,0.12)',
            marginTop: '4px'
          }}
        >
          {t.homeFallback}
        </div>
      )}
    </div>
  );
}
