import React, { useEffect, useRef, useState } from 'react';
import { Trash2, X, StickyNote } from 'lucide-react';
import { useLang } from '../i18n/lang';

interface ScratchpadProps {
  storageKey: string;
  onClose: () => void;
}

function readNotes(key: string): string {
  try {
    return window.sessionStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

export const Scratchpad: React.FC<ScratchpadProps> = ({ storageKey, onClose }) => {
  const { t } = useLang();
  const [text, setText] = useState<string>(() => readNotes(storageKey));
  const activeKeyRef = useRef<string>(storageKey);

  // Reload notes whenever storageKey changes (e.g. Solo P1<->P2 switch or scenario auto-switch)
  // without overwriting the new key with the previous key's text.
  useEffect(() => {
    if (activeKeyRef.current !== storageKey) {
      activeKeyRef.current = storageKey;
      setText(readNotes(storageKey));
    }
  }, [storageKey]);

  const handleChange = (nextText: string) => {
    setText(nextText);
    try {
      window.sessionStorage.setItem(storageKey, nextText);
    } catch {
      // ignore
    }
  };

  return (
    <aside className="scratchpad-drawer" aria-label={t('Persönlicher Notizblock', 'Personal Notepad')}>
      <div className="scratchpad-header">
        <div className="scratchpad-title">
          <StickyNote size={15} color="#fbbf24" />
          <span>{t('NOTIZBLOCK', 'NOTEPAD')}</span>
        </div>
        <div className="scratchpad-actions">
          <button
            type="button"
            className="scratch-icon-btn"
            onClick={() => handleChange('')}
            title={t('Notizen leeren', 'Clear notes')}
          >
            <Trash2 size={14} />
          </button>
          <button
            type="button"
            className="scratch-icon-btn"
            onClick={onClose}
            title={t('Schließen', 'Close')}
          >
            <X size={15} />
          </button>
        </div>
      </div>
      <textarea
        className="scratchpad-textarea"
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={t(
          'Eigene Notizen, Codes, Zuordnungen (z.B. I=Gelb, 04:30=Sonne, PIN 7394)…',
          'Your notes, codes, equations (e.g. I=Yellow, 04:30=Sun, PIN 7394)…'
        )}
      />
    </aside>
  );
};
