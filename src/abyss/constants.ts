import { HintSet } from '../game/types';

// Puzzle 1: Valves (Unique solution: [4, 2, 5, 3] for M1=10, M2=12, M3=15 & all distinct in 1..5)
export const TARGET_MANOMETERS = { m1: 10, m2: 12, m3: 15 } as const;

// Puzzle 2: Logic Circuit A-F -> [true, false, true, false, true, false]
export const LOGIC_SW_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

// Puzzle 3: Hydrophone Morse (D-B-E-C) + Captain's Logbook -> 9743
export const HYDROPHONE_MORSE: { char: string; pattern: string }[] = [
  { char: 'D', pattern: '-..' },
  { char: 'B', pattern: '-...' },
  { char: 'E', pattern: '.' },
  { char: 'C', pattern: '-.-.' },
];

export const MORSE_TABLE: { char: string; code: string }[] = [
  { char: 'A', code: '• —' },
  { char: 'B', code: '— • • •' },
  { char: 'C', code: '— • — •' },
  { char: 'D', code: '— • •' },
  { char: 'E', code: '•' },
  { char: 'F', code: '• • — •' },
  { char: 'G', code: '— — •' },
  { char: 'H', code: '• • • •' },
  { char: 'I', code: '• •' },
  { char: 'J', code: '• — — —' },
  { char: 'K', code: '— • —' },
  { char: 'L', code: '• — • •' },
  { char: 'M', code: '— —' },
  { char: 'N', code: '— •' },
  { char: 'O', code: '— — —' },
  { char: 'P', code: '• — — •' },
  { char: 'R', code: '• — •' },
  { char: 'S', code: '• • •' },
  { char: 'T', code: '—' },
  { char: 'U', code: '• • —' },
];

export const CAPTAIN_LOG_ENTRIES = [
  { id: 'A', text: '14. Okt – Schwerer Sturm bei 12 Knoten. Sicht am Periskop gleich null.' },
  { id: 'B', text: '16. Okt – Metallisches Sonar-Echo bei 7 Knoten. Rumpfdruck steigt.' },
  { id: 'C', text: '18. Okt – Maschinen gedrosselt auf 3 Knoten. Leck in Sektion IV gestopft.' },
  { id: 'D', text: '19. Okt – Not-Abtauchen mit 9 Knoten. Funkkontakt zur Basis reißt ab.' },
  { id: 'E', text: '21. Okt – Schleichfahrt bei 4 Knoten. Totenstille am Meeresgrund.' },
] as const;

export const TARGET_LOG_SAFE = '9743';

// Puzzle 4: 4x4 Cardan Grille -> 180° reveals K-I-E-L
export const CARDAN_GRID: string[][] = [
  ['M', 'P', 'T', 'V'],
  ['K', 'I', 'W', 'N'],
  ['H', 'X', 'Z', 'R'],
  ['D', 'B', 'E', 'L'],
];

// Base holes at 0°: (0,0), (0,1), (2,2), (2,3)
export const CARDAN_BASE_HOLES: [number, number][] = [
  [0, 0],
  [0, 1],
  [2, 2],
  [2, 3],
];

export const TARGET_KIEL = 'KIEL';

// Puzzle 5: Pigpen Cipher -> ORKAN
export const TARGET_PIGPEN_WORD = 'ORKAN';
export const PIGPEN_CLUE_LETTERS = ['O', 'R', 'K', 'A', 'N'] as const;

// Puzzle 6: 5x5 Sonar Reef Navigation (A..E = x:0..4, 1..5 = y:0..4)
export const SONAR_COLS = ['A', 'B', 'C', 'D', 'E'] as const;
export const SONAR_ROWS = ['1', '2', '3', '4', '5'] as const;

export type SonarCellKind = 'empty' | 'reef' | 'start' | 'b1' | 'b2' | 'b3' | 'goal';

export const SONAR_MAP: SonarCellKind[][] = [
  ['empty', 'reef', 'empty', 'empty', 'goal'],   // Row 1: B1=reef, E1=goal
  ['empty', 'b1', 'reef', 'reef', 'empty'],      // Row 2: B2=b1, C2/D2=reef
  ['reef', 'empty', 'empty', 'empty', 'b2'],     // Row 3: A3=reef, E3=b2
  ['empty', 'reef', 'reef', 'empty', 'reef'],    // Row 4: B4/C4/E4=reef
  ['start', 'empty', 'b3', 'empty', 'empty'],    // Row 5: A5=start, C5=b3
];

// Puzzle 7: 7-Module Weight Trim Balance (Sum = 44t -> Port 19t, Starboard 25t, 11 & 9 separated)
export const TRIM_WEIGHTS = [2, 4, 5, 6, 7, 9, 11] as const;
export const TARGET_PORT_WEIGHT = 19;
export const TARGET_STARBOARD_WEIGHT = 25;

// Puzzle 8: Meta Surface Code
// LAT = 54 (from Safe), LON = 18 (from Kiel), TIEFE = 420 (from Orkan)
// 1-2: LAT+LON = 72 | 3-4: TIEFE/10 = 42 | 5-6: LAT-LON = 36 => 724236
export const TARGET_META_CODE = '724236';

export const ABYSS_SYNC_ONLINE_MS = 2500;
export const ABYSS_SYNC_SOLO_MS = 8000;

export const ABYSS_TOPIC_LABELS = [
  '1. Ventile',
  '2. Reaktor',
  '3. Morse',
  '4. Cardan',
  '5. Pigpen',
  '6. Sonar',
  '7. Trimm',
  '8. Finale',
];

export const ABYSS_HINTS: Record<number, HintSet> = {
  1: {
    title: 'System 1: Druckventile (Brücke Links ↔ Masch. Links)',
    tiers: [
      'Brücke Links zeigt die 3 Ziel-Drücke (M1=10, M2=12, M3=15 bar) und steuert die Ventile V1 & V2. Maschinenraum Links zeigt die Rohr-Gleichungen (M1 = 2·V1 + V2, M2 = V2 + 2·V3, M3 = V1 + V3 + 2·V4), steuert V3 & V4 und sperrt den Druck. Alle 4 Ventile müssen verschiedene Werte (1–5) haben.',
      'Für M1 = 2·V1 + V2 = 10 mit verschiedenen Werten (1–5) kommt nur V1=3 (→ V2=4, führt zu V3=4, Kollision!) oder V1=4 (→ V2=2) infrage.',
      'Lösung: Brücke Links stellt V1 = 4, V2 = 2 ein · Maschinenraum Links stellt V3 = 5, V4 = 3 ein und drückt „DRUCK SPERREN“.',
    ],
  },
  2: {
    title: 'System 2: Logik-Schaltkreis (Brücke Mitte ↔ Masch. Mitte)',
    tiers: [
      'Brücke Mitte zeigt den Schaltplan mit den 4 Logik-Gattern (Q1–Q4) und steuert die Schalter A, B, C. Maschinenraum Mitte zeigt die Live-Gatter-Anzeige, steuert die Schalter D, E, F und zündet den Reaktor. Alle 4 Ausgänge Q1–Q4 müssen 1 sein und exakt 3 Schalter auf EIN stehen.',
      'Aus Q1 = A AND (NOT B) folgt A=1, B=0. Aus Q2 = B XOR C folgt C=1 (Brücke). Aus Q4 = (NOT D) AND (NOT F) folgt D=0, F=0. Dann ergibt Q3 = (C AND D) XOR E = 1 zwingend E=1 (Maschinenraum).',
      'Lösung: Brücke Mitte stellt A=EIN, B=AUS, C=EIN ein · Maschinenraum Mitte stellt D=AUS, E=EIN, F=AUS ein (1-0-1-0-1-0) und zündet den Reaktor.',
    ],
  },
  3: {
    title: 'System 3: Morse-Hydrophon & Logbuch (Masch. Mitte/Rechts ↔ Brücke Rechts)',
    tiers: [
      'Sobald der Reaktor läuft, spielt das Hydrophon (Maschinenraum Mitte) 4 Morse-Zeichen ab. Übersetzt sie mit der Morse-Tabelle (Maschinenraum Rechts) in 4 Buchstaben und lest im Kapitäns-Logbuch (Brücke Rechts) die Knoten-Zahlen ab.',
      'Die 4 Morse-Zeichen sind: 1. — • • (D), 2. — • • • (B), 3. • (E), 4. — • — • (C). Sucht die Knoten-Werte in den Log-Einträgen D, B, E und C.',
      'Lösung für den Kapitäns-Safe (Brücke Rechts): D=9, B=7, E=4, C=3 → 9 7 4 3.',
    ],
  },
  4: {
    title: 'System 4: Cardan-Lochschablone & Rohrpost (Masch. Rechts ↔ Brücke Rechts)',
    tiers: [
      'Nach dem Lösen der Druckventile (System 1) liegt im Werkzeug-Spind (Maschinenraum Rechts) die 4×4-Cardan-Schablone. Sendet sie per Rohrpost an die Brücke (Rechts)! Nach dem Kapitäns-Safe (System 3) liegt dort das 4×4-Buchstabenfeld.',
      'Legt die Cardan-Schablone auf das 4×4-Feld und dreht sie schrittweise (0°, 90°, 180°, 270°). Bei 180° erscheint von oben nach unten gelesen ein norddeutscher Hafenname.',
      'Lösung für das A–Z-Schloss (Maschinenraum Rechts): K I E L.',
    ],
  },
  5: {
    title: 'System 5: Pigpen-Chiffre (Brücke Links ↔ Masch. Rechts → Brücke Mitte)',
    tiers: [
      'Auf Brücke Links hängen 5 geometrische Freimaurer-Symbole (Pigpen). Sobald KIEL (System 4) gelöst ist, erscheint im Maschinenraum Rechts der vollständige Pigpen-Schlüssel.',
      'Achtet genau auf den Punkt in jedem Symbol (mit Punkt = J–R, ohne Punkt = A–I): 1. ⊏• (O), 2. ┌• (R), 3. ⊔• (K), 4. ┘ (A), 5. □• (N).',
      'Lösung für das A–Z-Schloss (Brücke Mitte): O R K A N.',
    ],
  },
  6: {
    title: 'System 6: 5×5-Sonar-Riff-Navigation (Brücke Links ↔ Masch. Links)',
    tiers: [
      'Sobald Reaktor (2) & Pigpen (5) gelöst sind, aktiviert sich das 5×5-Sonar. Spieler 1 sieht alle roten Riffe und die U-Boot-Position; Spieler 2 steuert das Ruder (N/S/W/O) und kennt die Bojen-Reihenfolge: B2 → E3 → C5 → Ziel E1.',
      'Von A5 müsst ihr erst rechts herum (B5→C5→D5→D4→D3→C3→B3→B2), dann gerade rüber nach E3, wieder runter nach C5 und schließlich rechts außen (D5→D4→D3→E3→E2→E1) ins Ziel.',
      'Pfad: O,O,O,N,N,W,W,N (Boje 1 B2) → S,O,O,O (Boje 2 E3) → W,S,S,W (Boje 3 C5) → O,N,N,O,N,N (Ziel E1).',
    ],
  },
  7: {
    title: 'System 7: 7-Modul-Trimm-Balance (Brücke Rechts ↔ Masch. Rechts)',
    tiers: [
      'Auf Brücke Rechts zeigt der Krängungsmesser das Ziel: Backbord = 19 t, Steuerbord = 25 t, und die beiden schwersten Module (11 t & 9 t) müssen auf entgegengesetzten Seiten liegen.',
      'Testet z. B. das 11t-Modul auf Backbord: dazu fehlen genau 8 t (6 t + 2 t = 8 t!). Die übrigen 4 Module (9 + 7 + 5 + 4) ergeben exakt 25 t für Steuerbord.',
      'Gültige Lösung (Maschinenraum Rechts): Backbord = 11 t, 6 t, 2 t (19 t) · Steuerbord = 9 t, 7 t, 5 t, 4 t (25 t).',
    ],
  },
  8: {
    title: 'System 8: Meta-Auftauch-Code & Finale (Brücke Mitte ↔ Masch. Mitte)',
    tiers: [
      'Sobald alle 7 Systeme grün sind, kombiniert die 3 gesammelten Koordinaten (LAT=54 aus Safe, LON=18 aus KIEL, TIEFE=420 aus ORKAN) mit der Auftauch-Formel im Maschinenraum Mitte.',
      'Stellen 1–2: LAT + LON = 54 + 18 = 72 · Stellen 3–4: TIEFE / 10 = 420 / 10 = 42 · Stellen 5–6: LAT − LON = 54 − 18 = 36.',
      'Lösung für das Auftauch-Terminal (Brücke Mitte): 7 2 4 2 3 6 – danach beide synchron „BALLAST AUSBLASEN“ drücken!',
    ],
  },
};
