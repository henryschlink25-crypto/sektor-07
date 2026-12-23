import React from 'react';
import { ArrowRightLeft, Eye, Cpu } from 'lucide-react';
import { LAB_ITEMS_META } from './constants';
import { Lab13State, LabItemId, PlayerRole } from './types';

interface AirlockPanelProps {
  state: Lab13State;
  role: PlayerRole;
  onInspectItem: (item: LabItemId) => void;
  onSendItem: (item: LabItemId) => void;
  onInsertKeycard?: () => void;
}

const ALL_ITEM_IDS: LabItemId[] = ['badge', 'polaroid', 'keycard', 'dossier'];

export const AirlockPanel: React.FC<AirlockPanelProps> = ({
  state,
  role,
  onInspectItem,
  onSendItem,
  onInsertKeycard,
}) => {
  const partnerRole: PlayerRole = role === 'p1' ? 'p2' : 'p1';
  const myItems = ALL_ITEM_IDS.filter((id) => state.items[id] === role);
  const partnerItems = ALL_ITEM_IDS.filter((id) => state.items[id] === partnerRole);

  const recentArrival =
    state.lastTransfer !== null &&
    state.lastTransfer.to === role &&
    Date.now() - state.lastTransfer.at < 4500;

  return (
    <div className={`lab-airlock-body ${recentArrival ? 'arrival-flash' : ''}`}>
      <div className="airlock-section-title">
        <span>IN DEINER KAMMER ({myItems.length})</span>
        {recentArrival && <span className="arrival-badge">⚡ NEU EINGETROFFEN!</span>}
      </div>

      {myItems.length === 0 ? (
        <div className="airlock-empty">
          Keine Gegenstände in deiner Schleuse.
          <small>Partner kann dir Objekte aus Kammer {role === 'p1' ? 'B' : 'A'} schicken.</small>
        </div>
      ) : (
        <div className="airlock-item-list">
          {myItems.map((id) => {
            const meta = LAB_ITEMS_META[id];
            const canInsertChip = role === 'p1' && id === 'keycard' && state.antidoteSolved && onInsertKeycard;
            return (
              <div key={id} className="airlock-item-card">
                <div className="ai-meta">
                  <span className="ai-tag">{meta.tag}</span>
                  <div>
                    <strong>{meta.title}</strong>
                    <small>{meta.subtitle}</small>
                  </div>
                </div>
                <div className="ai-btns">
                  <button
                    type="button"
                    className="mini-lab-btn inspect-btn"
                    onClick={() => onInspectItem(id)}
                    title="Groß ansehen & Umdrehen"
                  >
                    <Eye size={13} /> Prüfen
                  </button>
                  {canInsertChip && (
                    <button
                      type="button"
                      className="mini-lab-btn chip-btn"
                      onClick={onInsertKeycard}
                      title="Dekon-Chip in Kartenleser stecken"
                    >
                      <Cpu size={13} /> Einstecken
                    </button>
                  )}
                  <button
                    type="button"
                    className="mini-lab-btn send-btn"
                    onClick={() => onSendItem(id)}
                    title={`Durch Material-Schleuse an Kammer ${role === 'p1' ? 'B' : 'A'} senden`}
                  >
                    <ArrowRightLeft size={13} /> → {role === 'p1' ? 'B' : 'A'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="airlock-partner-strip">
        <span>Bei Kammer {role === 'p1' ? 'B' : 'A'}:</span>
        <strong>
          {partnerItems.length > 0
            ? partnerItems.map((id) => LAB_ITEMS_META[id].title).join(', ')
            : '—'}
        </strong>
      </div>
    </div>
  );
};
