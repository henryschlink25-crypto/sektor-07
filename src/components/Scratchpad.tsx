import React, { useEffect, useState } from 'react';
import { Trash2, X, StickyNote } from 'lucide-react';

interface ScratchpadProps {
  storageKey: string;
  onClose: () => void;
}

export const Scratchpad: React.FC<ScratchpadProps> = ({ storageKey, onClose }) => {
  const [text, setText] = useState<string>(() => {
    try {
      return window.sessionStorage.getItem(storageKey) ?? '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    try {
      window.sessionStorage.setItem(storageKey, text);
    } catch {
      // ignore
    }
  }, [storageKey, text]);

  return (
    <aside className="scratchpad-drawer" aria-label="Persönlicher Notizblock">
      <div className="scratchpad-header">
        <div className="scratchpad-title">
          <StickyNote size={15} color="#fbbf24" />
          <span>NOTIZBLOCK</span>
        </div>
        <div className="scratchpad-actions">
          <button
            type="button"
            className="scratch-icon-btn"
            onClick={() => setText('')}
            title="Notizen leeren"
          >
            <Trash2 size={14} />
          </button>
          <button
            type="button"
            className="scratch-icon-btn"
            onClick={onClose}
            title="Schließen"
          >
            <X size={15} />
          </button>
        </div>
      </div>
      <textarea
        className="scratchpad-textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Eigene Notizen, Codes, Zuordnungen (z.B. I=Gelb, 04:30=Sonne, PIN 7394)…"
      />
    </aside>
  );
};
