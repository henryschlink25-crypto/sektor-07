import { CableColor, CableConnection, HintSet } from './types';

// Phase 1: Switches -> Lamps wiring
export const SWITCH_LABELS = ['I', 'II', 'III', 'IV', 'V'] as const;

export const SWITCH_SYMBOLS = [
  { id: 'wave', name: 'Welle', label: 'I' },
  { id: 'triangle', name: 'Dreieck', label: 'II' },
  { id: 'bolt', name: 'Blitz', label: 'III' },
  { id: 'circle', name: 'Kreis', label: 'IV' },
  { id: 'diamond', name: 'Raute', label: 'V' },
] as const;

export interface LampConfig {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  colorName: string;
  temp: 'warm' | 'cold' | 'neutral';
  hex: string;
  glow: string;
  controlledBySwitchIndex: number; // 0..4
}

export const LAMPS: LampConfig[] = [
  { id: 'A', colorName: 'ROT', temp: 'warm', hex: '#ef4444', glow: 'rgba(239, 68, 68, 0.85)', controlledBySwitchIndex: 2 },   // Switch III (Blitz)
  { id: 'B', colorName: 'BLAU', temp: 'cold', hex: '#3b82f6', glow: 'rgba(59, 130, 246, 0.85)', controlledBySwitchIndex: 1 },  // Switch II (Dreieck)
  { id: 'C', colorName: 'GRÜN', temp: 'cold', hex: '#22c55e', glow: 'rgba(34, 197, 94, 0.85)', controlledBySwitchIndex: 3 },  // Switch IV (Kreis)
  { id: 'D', colorName: 'GELB', temp: 'warm', hex: '#facc15', glow: 'rgba(250, 204, 21, 0.85)', controlledBySwitchIndex: 0 }, // Switch I (Welle)
  { id: 'E', colorName: 'WEISS', temp: 'neutral', hex: '#f8fafc', glow: 'rgba(248, 250, 252, 0.9)', controlledBySwitchIndex: 4 }, // Switch V (Raute)
];

// Solution for Phase 1: I=ON, II=OFF, III=OFF, IV=OFF, V=ON
export const TARGET_SWITCHES: [boolean, boolean, boolean, boolean, boolean] = [
  true,
  false,
  false,
  false,
  true,
];

// Phase 2: Shortwave target channels
export interface RadioChannelConfig {
  id: number;
  label: string;
  targetFreq: number;
  symbolId: 'triangle-dot' | 'double-wave' | 'cross-circle';
  symbolName: string;
  morse: string;
}

export const RADIO_CHANNELS: RadioChannelConfig[] = [
  {
    id: 0,
    label: 'CH 1',
    targetFreq: 108.5,
    symbolId: 'triangle-dot',
    symbolName: 'Dreieck mit Punkt',
    morse: '● — ●',
  },
  {
    id: 1,
    label: 'CH 2',
    targetFreq: 124.0,
    symbolId: 'double-wave',
    symbolName: 'Doppelwelle',
    morse: '— ● ●',
  },
  {
    id: 2,
    label: 'CH 3',
    targetFreq: 142.5,
    symbolId: 'cross-circle',
    symbolName: 'Kreuz im Kreis',
    morse: '● ● —',
  },
];

// Phase 3: Patchfeld
export const INPUT_JACKS = ['A1', 'A2', 'A3', 'A4'] as const;
export const OUTPUT_JACKS = ['B1', 'B2', 'B3', 'B4', 'B5'] as const;

export const CABLE_META: Record<CableColor, { label: string; hex: string; darkHex: string }> = {
  red: { label: 'ROT', hex: '#dc2626', darkHex: '#7f1d1d' },
  blue: { label: 'BLAU', hex: '#2563eb', darkHex: '#1e3a8a' },
  yellow: { label: 'GELB', hex: '#eab308', darkHex: '#713f12' },
  green: { label: 'GRÜN', hex: '#16a34a', darkHex: '#14532d' },
};

export const TARGET_CABLES: Record<CableColor, CableConnection> = {
  red: { from: 'A2', to: 'B4' },
  blue: { from: 'A4', to: 'B1' },
  yellow: { from: 'A1', to: 'B3' },
  green: { from: 'A3', to: 'B5' },
};

// S1 Cable Handbook (includes 3 real + 3 decoys so S2 must describe carefully!)
export interface HandbookEntry {
  symbolId: string;
  morse: string;
  cableLabel: string;
  cableColor: string;
  connection: string;
}

export const HANDBOOK_ENTRIES: HandbookEntry[] = [
  { symbolId: 'triangle-empty', morse: '● — ●', cableLabel: 'ROT', cableColor: '#dc2626', connection: 'A1 → B2' },
  { symbolId: 'triangle-dot', morse: '● — ●', cableLabel: 'ROT', cableColor: '#dc2626', connection: 'A2 → B4' },
  { symbolId: 'single-wave', morse: '— ● ●', cableLabel: 'BLAU', cableColor: '#2563eb', connection: 'A3 → B1' },
  { symbolId: 'double-wave', morse: '— ● ●', cableLabel: 'BLAU', cableColor: '#2563eb', connection: 'A4 → B1' },
  { symbolId: 'cross-square', morse: '● ● —', cableLabel: 'GELB', cableColor: '#eab308', connection: 'A2 → B3' },
  { symbolId: 'cross-circle', morse: '● ● —', cableLabel: 'GELB', cableColor: '#eab308', connection: 'A1 → B3' },
];

// 3x3 Security Grid on S2 (Start at '2' -> → 4 -> ↓ 3 -> ↓ 6 -> ← 5)
export const SECURITY_GRID: number[][] = [
  [7, 2, 4],
  [1, 8, 3],
  [9, 5, 6],
];

export const GRID_ARROWS = ['→', '↓', '↓', '←'] as const;

// Phase 4: Lochkarten & Code Lock
export interface KeycardConfig {
  id: string;
  symbolId: 'key' | 'antenna' | 'gear' | 'eye' | 'bolt';
  name: string;
  codeNumber: string;
  hiddenUnderNote?: boolean;
}

export const KEYCARDS: KeycardConfig[] = [
  { id: 'c1', symbolId: 'key', name: 'SCHLÜSSEL', codeNumber: '14' },
  { id: 'c2', symbolId: 'antenna', name: 'FUNKMAST', codeNumber: '07' },
  { id: 'c3', symbolId: 'gear', name: 'ZAHNRAD', codeNumber: '29' },
  { id: 'c4', symbolId: 'eye', name: 'AUGE', codeNumber: '42' },
  { id: 'c5', symbolId: 'bolt', name: 'BLITZ', codeNumber: '83', hiddenUnderNote: true },
];

export const CIPHER_PLAQUE = [
  { num: '29', letter: 'K' },
  { num: '83', letter: 'R' },
  { num: '14', letter: 'A' },
  { num: '42', letter: 'E' },
  { num: '07', letter: 'N' },
] as const;

// 10 keys including 5 decoys (B, D, L, O, T) to prevent instant anagramming of ANKER
export const CODE_KEYS = ['A', 'B', 'D', 'E', 'K', 'L', 'N', 'O', 'R', 'T'] as const;
export const TARGET_CODE = 'ANKER';

export const SYNC_WINDOW_ONLINE_MS = 2500;
export const SYNC_WINDOW_SOLO_MS = 8000;

// 3-tier German Hint System per Phase
export const HINTS: Record<number, HintSet> = {
  1: {
    title: 'Phase 1: Notstrom-Matrix',
    tiers: [
      'Lest eure beiden abgerissenen Zettelhälften laut zusammen – sie ergeben 3 vollständige Regeln. Findet durch Live-Schalten heraus, welcher Kippschalter (S1) welche Lampe (S2) steuert.',
      'Zuordnung: I→Gelb (D), II→Blau (B), III→Rot (A), IV→Grün (C), V→Weiß (E). Warme Farben (Rot, Gelb) sollen EIN, kalte AUS – aber die Blitz-Lampe (III = Rot) wird umgekehrt! Und Weiß ist EIN, weil Schalter I oben ist.',
      'Lösung für Spieler 1: Schalter I = EIN, II = AUS, III = AUS, IV = AUS, V = EIN (1-0-0-0-1) und dann „EINSPEISEN“ drücken.',
    ],
  },
  2: {
    title: 'Phase 2: Kurzwellen-Abstimmung',
    tiers: [
      'Spieler 2 dreht langsam am großen Funk-Regler, während Spieler 1 das analoge Zeiger-Messgerät beobachtet. Schlägt der Zeiger in den grünen Bereich aus, zieht Spieler 1 den „KANAL SPERREN“-Hebel.',
      'Es gibt 3 Ziel-Frequenzen zwischen 100 und 150 MHz: eine kurz unter 110, eine bei Mitte 120 und eine etwas über 140 MHz.',
      'Lösung: Ziel-Frequenzen sind 108.5 MHz, 124.0 MHz und 142.5 MHz. Jeweils bei Vollausschlag auf Konsole A sperren.',
    ],
  },
  3: {
    title: 'Phase 3: Kabel-Patchfeld & 3x3-Raster',
    tiers: [
      'Spieler 2 beschreibt die 3 Oszilloskop-Symbole (und Morse-Punkte) sehr genau – im Handbuch von Spieler 1 gibt es ähnliche Fallen! Sobald Rot, Blau und Gelb korrekt stecken, leuchtet bei Spieler 2 ein 3x3-Raster auf.',
      'Kabel 1–3: Rot (Dreieck mit Punkt) = A2→B4, Blau (Doppelwelle) = A4→B1, Gelb (Kreuz im Kreis) = A1→B3. Für Grün startet Spieler 2 im Raster auf „2“ und folgt den 4 Pfeilen von Spieler 1s Karo-Zettel (→ ↓ ↓ ←).',
      'Lösung: Rot A2→B4, Blau A4→B1, Gelb A1→B3, Grün A3→B5.',
    ],
  },
  4: {
    title: 'Phase 4: Lochkarten, Codeschloss & Finale',
    tiers: [
      'Es gibt insgesamt 5 Lochkarten – habt ihr bei Spieler 1 schon unter die verschiebbare gelbe Haftnotiz links unten geschaut? Und bei Spieler 2 verstecken sich 2 Positions-Regeln unter einer verschiebbaren Metallplatte!',
      'Reihenfolge aus den 4 Regeln: 1. Schlüssel (14), 2. Funkmast (07), 3. Zahnrad (29), 4. Auge (42), 5. Blitz (83). Übersetzt die Zahlen mit der Chiffre-Plakette bei Spieler 2 in Buchstaben.',
      'Lösung: Codewort „ANKER“ auf der Kupfer-Tastatur eingeben, Hebel ziehen – und dann beide gleichzeitig „SCHOTT ÖFFNEN“ drücken!',
    ],
  },
};
