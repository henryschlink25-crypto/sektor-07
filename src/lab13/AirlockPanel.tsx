import React from 'react';
import { ArrowRightLeft, Eye, Cpu } from 'lucide-react';
import { useLang } from '../i18n/lang';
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

const LAB_ITEMS_META_EN: Record<LabItemId, { title: string; subtitle: string; tag: string }> = {
  badge: {
    title: 'Lab Badge',
    subtitle: 'Dr. M. Voss · Bio-Archive',
    tag: 'BADGE',
  },
  polaroid: {
    title: 'Evidence Polaroid',
    subtitle: 'Antidote Formula #13',
    tag: 'PHOTO',
  },
  keycard: {
    title: 'Decon Keycard',
    subtitle: 'Filter Terminal Access (A)',
    tag: 'CHIP',
  },
  dossier: {
    title: '"PROJECT HELIX" File',
    subtitle: 'Top Secret · Formula',
    tag: 'FILE',
  },
};

export const AirlockPanel: React.FC<AirlockPanelProps> = ({
  state,
  role,
  onInspectItem,
  onSendItem,
  onInsertKeycard,
}) => {
  const { lang, t } = useLang();
  const partnerRole: PlayerRole = role === 'p1' ? 'p2' : 'p1';
  const myItems = ALL_ITEM_IDS.filter((id) => state.items[id] === role);
  const partnerItems = ALL_ITEM_IDS.filter((id) => state.items[id] === partnerRole);

  const getItemMeta = (id: LabItemId) => (lang === 'en' ? LAB_ITEMS_META_EN[id] : LAB_ITEMS_META[id]);

  const recentArrival =
    state.lastTransfer !== null &&
    state.lastTransfer.to === role &&
    Date.now() - state.lastTransfer.at < 4500;

  return (
    <div className={`lab-airlock-body ${recentArrival ? 'arrival-flash' : ''}`}>
      <div className="airlock-section-title">
        <span>{t(`IN DEINER KAMMER (${myItems.length})`, `IN YOUR CHAMBER (${myItems.length})`)}</span>
        {recentArrival && <span className="arrival-badge">{t('⚡ NEU EINGETROFFEN!', '⚡ JUST ARRIVED!')}</span>}
      </div>

      {myItems.length === 0 ? (
        <div className="airlock-empty">
          {t('Keine Gegenstände in deiner Schleuse.', 'No items in your airlock.')}
          <small>
            {t(
              `Partner kann dir Objekte aus Kammer ${role === 'p1' ? 'B' : 'A'} schicken.`,
              `Partner can send you items from Chamber ${role === 'p1' ? 'B' : 'A'}.`
            )}
          </small>
        </div>
      ) : (
        <div className="airlock-item-list">
          {myItems.map((id) => {
            const meta = getItemMeta(id);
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
                    title={t('Groß ansehen & Umdrehen', 'Inspect up close & flip')}
                  >
                    <Eye size={13} /> {t('Prüfen', 'Inspect')}
                  </button>
                  {canInsertChip && (
                    <button
                      type="button"
                      className="mini-lab-btn chip-btn"
                      onClick={onInsertKeycard}
                      title={t('Dekon-Chip in Kartenleser stecken', 'Insert Decon Keycard into card reader')}
                    >
                      <Cpu size={13} /> {t('Einstecken', 'Insert')}
                    </button>
                  )}
                  <button
                    type="button"
                    className="mini-lab-btn send-btn"
                    onClick={() => onSendItem(id)}
                    title={t(
                      `Durch Material-Schleuse an Kammer ${role === 'p1' ? 'B' : 'A'} senden`,
                      `Send through material airlock to Chamber ${role === 'p1' ? 'B' : 'A'}`
                    )}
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
        <span>{t(`Bei Kammer ${role === 'p1' ? 'B' : 'A'}:`, `In Chamber ${role === 'p1' ? 'B' : 'A'}:`)}</span>
        <strong>
          {partnerItems.length > 0
            ? partnerItems.map((id) => getItemMeta(id).title).join(', ')
            : '—'}
        </strong>
      </div>
    </div>
  );
};
