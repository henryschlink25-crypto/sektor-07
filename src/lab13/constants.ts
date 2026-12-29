import { HintSet } from '../game/types';
import { LabItemId, SeqSymbolId } from './types';

export const LAB_TARGET_PIN = '7394';

export const LAB_TARGET_REAGENTS: [number, number, number] = [40, 70, 20];
export const LAB_TARGET_TEMP = 60;

export const LAB_REAGENT_META = [
  { label: 'REAGENZ I', colorName: 'CYAN', hex: '#06b6d4' },
  { label: 'REAGENZ II', colorName: 'MAGENTA', hex: '#d946ef' },
  { label: 'REAGENZ III', colorName: 'AMBER', hex: '#f59e0b' },
] as const;

export const LAB_SEQ_SYMBOLS: { id: SeqSymbolId; label: string }[] = [
  { id: 'dna', label: 'DNA' },
  { id: 'biohazard', label: 'BIOHAZARD' },
  { id: 'molecule', label: 'MOLEKÜL' },
  { id: 'shield', label: 'SCHILD' },
  { id: 'atom', label: 'ATOM' },
  { id: 'pipette', label: 'PIPETTE' },
];

export const LAB_TARGET_SEQUENCE: SeqSymbolId[] = ['dna', 'biohazard', 'molecule', 'shield'];

// 10 keys incl. 5 decoys (A, H, L, N, T) to prevent instant anagramming of SERUM
export const LAB_CODE_KEYS = ['A', 'E', 'H', 'L', 'M', 'N', 'R', 'S', 'T', 'U'] as const;
export const LAB_TARGET_CODE = 'SERUM';

export const LAB_SYNC_ONLINE_MS = 2500;
export const LAB_SYNC_SOLO_MS = 8000;

export interface LabItemMeta {
  id: LabItemId;
  title: string;
  subtitle: string;
  tag: string;
}

export const LAB_ITEMS_META: Record<LabItemId, LabItemMeta> = {
  badge: {
    id: 'badge',
    title: 'Labor-Ausweis',
    subtitle: 'Dr. M. Voss · Bio-Archiv',
    tag: 'AUSWEIS',
  },
  polaroid: {
    id: 'polaroid',
    title: 'Tatort-Polaroid',
    subtitle: 'Antidot-Rezeptur #13',
    tag: 'FOTO',
  },
  keycard: {
    id: 'keycard',
    title: 'Dekon-Chipkarte',
    subtitle: 'Zugang Filter-Terminal (A)',
    tag: 'CHIP',
  },
  dossier: {
    id: 'dossier',
    title: 'Akte „PROJEKT HELIX“',
    subtitle: 'Streng geheim · Formel',
    tag: 'AKTE',
  },
};

export const LAB13_HINTS: Record<number, HintSet> = {
  1: {
    title: 'Phase 1: Labor-Ausweis & Material-Schleuse',
    tiers: [
      'Spieler 1 inspiziert den Labor-Ausweis und dreht ihn um („UMDREHEN“): Auf der Rückseite steht, dass er unter UV-Licht geprüft werden muss! Schickt den Ausweis durch die Material-Schleuse an Kammer B.',
      'Spieler 2 schaltet die UV-Lampe AN, öffnet den empfangenen Labor-Ausweis in der Großansicht und fährt mit dem UV-Lichtkegel über die VORDERSEITE (Stellen 1 & 2) UND dreht ihn auf die RÜCKSEITE (Stellen 3 & 4)!',
      'Lösung für das Biometrie-PIN-Terminal auf Kammer A: 7 - 3 - 9 - 4.',
    ],
  },
  2: {
    title: 'Phase 2: Tatort-Polaroid & Antidot-Synthese',
    tiers: [
      'Nach dem PIN erscheint auf Kammer A das Tatort-Polaroid. Schickt es durch die Schleuse an Kammer B! Spieler 2 untersucht Vorder- und Rückseite im Inspektor mit der UV-Lampe.',
      'UV-Formeln auf dem Polaroid ergeben: Reagenz I = 40 ml, Reagenz II = I + 30 = 70 ml, Reagenz III = II − 50 = 20 ml (Vorderseite) und Temperatur = I + III = 60 °C (Rückseite). Spieler 2 stellt 60 °C ein, Spieler 1 die 3 Dosierer!',
      'Lösung: Kammer B auf 60 °C stellen, Kammer A auf 40 / 70 / 20 ml einstellen und „SYNTHETISIEREN“ drücken.',
    ],
  },
  3: {
    title: 'Phase 3: Dekon-Chipkarte & UV-Wandtafel',
    tiers: [
      'Nach der Synthese findet Spieler 2 die grüne Dekon-Chipkarte – schickt sie durch die Schleuse ZURÜCK an Kammer A, damit Spieler 1 sie in den Kartenleser stecken kann! Gleichzeitig leuchtet Spieler 2 mit der UV-Lampe über die dunkle „UV-WANDTAFEL“ links auf Kammer B.',
      'Unter dem UV-Kegel erscheinen an der Wand von Kammer B 4 nummerierte Symbole: 1. DNA, 2. BIOHAZARD, 3. MOLEKÜL, 4. SCHILD.',
      'Lösung: Dekon-Chip auf Kammer A einstecken, dann Sequenz DNA → BIOHAZARD → MOLEKÜL → SCHILD eingeben und „FILTER AKTIVIEREN“ drücken.',
    ],
  },
  4: {
    title: 'Phase 4: Akte „PROJEKT HELIX“, Codewort & Finale',
    tiers: [
      'Spieler 1 erhält die Akte „PROJEKT HELIX“ (Vorderseite: 5 Symbole mit Buchstaben; Rückseite: Regeln 1 & 2). Schickt die Akte durch die Schleuse an Kammer B für UV-Regel 3! Außerdem verstecken sich Regeln 4 & 5 auf Kammer B hinter der verschiebbaren Labor-Checkliste (ebenfalls mit UV-Licht lesbar!).',
      'Reihenfolge: 1. Tropfen (S), 2. Blatt (E), 3. Flamme (R), 4. Kristall (U), 5. Kapsel (M).',
      'Lösung: Auf Kammer B „SERUM“ eingeben, bestätigen – und dann beide gleichzeitig „SCHLEUSE ÖFFNEN“ drücken!',
    ],
  },
};
