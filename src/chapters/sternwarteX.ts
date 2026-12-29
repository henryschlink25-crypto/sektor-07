import { ChapterConfig } from './chapterTypes';

export const STERNWARTE_CONFIG: ChapterConfig = {
  id: 'sternwarte',
  title: 'STERNWARTE X',
  subtitle: 'OBSERVATORIUM · 3 WÄNDE & 8 SYSTEME',
  badge: 'GROSSES KAPITEL · RAUM 7 (8 RÄTSEL)',
  p1Name: 'KUPPEL (S1)',
  p2Name: 'KELLER-ARCHIV (S2)',
  p1Walls: ['1. STERNENKARTE & GRAVUR', '2. KUPPEL-PULT', '3. KATALOG & STATIK'],
  p2Walls: ['1. PLANETEN & MOTOREN', '2. LINSEN & PENDEL', '3. ARCHIV & GEWICHTE'],
  themeClass: 'theme-sternwarte',

  // Sys 1: 4-Planet Equation -> R1=9, R2=13, R3=12 -> (2, 5, 4, 3)
  sys1: {
    kind: 'equation',
    titleP1: 'PLANETEN-BAHN-SOLLWERTE (SYSTEM 1)',
    titleP2: 'PLANETEN-RINGE P1–P4 (SYSTEM 1)',
    unit: 'AE',
    gauges: [
      { label: 'RING 1', formula: '2·P1 + P2', target: 9 },
      { label: 'RING 2', formula: 'P2 + 2·P3', target: 13 },
      { label: 'RING 3', formula: 'P1 + P3 + 2·P4', target: 12 },
    ],
    controlLabel: 'RING P',
    ruleTextP1: 'Alle 4 Planeten-Ringe (P1–P4 im Archiv Links) auf verschiedenen Stufen (1–5).',
    rewardText: 'BAHNEN SYNC: GRAD = 38 · STERNMASKE IM AUFZUG!',
  },

  // Sys 2: 6-Lens Logic Gates -> 0-1-0-1-1-0
  sys2: {
    kind: 'logic-gates',
    titleP1: 'OPTIK-SCHALTPLAN · LINSEN L1–L6 (SYSTEM 2)',
    titleP2: 'LINSEN-BLENDEN L1–L6 (SYSTEM 2)',
    labels: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'],
    gates: [
      'O1 = (NOT L1) AND L2',
      'O2 = L3 XOR L4',
      'O3 = L2 AND L5',
      'O4 = L4 AND (NOT L6)',
    ],
    conditionText: 'Alle 4 Ausgänge O1–O4 = 1 und exakt 3 der 6 Blenden geöffnet.',
    target: [false, true, false, true, true, false],
    rewardText: 'OPTIK KALIBRIERT · FOUCAULT-PENDEL AKTIV!',
  },

  // Sys 3: Foucault Pendulum Pulses (3, 1, 4, 2) + Star Catalog -> 6285
  sys3: {
    kind: 'pulse-safe',
    titleP1: 'STERNKATALOG · HELLIGKEIT (SYSTEM 3)',
    titleP2: 'FOUCAULT-PENDEL · SCHLAGZÄHLER (SYSTEM 3)',
    safeTitle: 'KATALOG-TRESOR (SYSTEM 3)',
    pulses: [3, 1, 4, 2],
    logEntries: [
      { num: 1, text: 'Eintrag #1 – Vega (Leier): Spektral-Kennziffer 2' },
      { num: 2, text: 'Eintrag #2 – Altair (Adler): Spektral-Kennziffer 5' },
      { num: 3, text: 'Eintrag #3 – Sirius (Großer Hund): Spektral-Kennziffer 6' },
      { num: 4, text: 'Eintrag #4 – Rigel (Orion): Spektral-Kennziffer 8' },
      { num: 5, text: 'Eintrag #5 – Deneb (Schwan): Spektral-Kennziffer 9' },
    ],
    targetCode: '6285',
    rewardText: 'SAFE OFFEN: LICHT = 26 · 4×4-STERNBILD-BLATT FREI!',
  },

  // Sys 4: Elevator Cardan 4x4 -> 90° CW reveals M O N D
  sys4: {
    kind: 'cardan-4x4',
    titleP1: '4×4-STERNBILD & AUFZUG (SYSTEM 4)',
    titleP2: 'ARCHIV-SCHLOSS & AUFZUG (SYSTEM 4)',
    transferName: 'Sternen-Lochmaske',
    grid: [
      ['K', 'R', 'T', 'M'],
      ['P', 'S', 'W', 'O'],
      ['H', 'N', 'Z', 'V'],
      ['B', 'D', 'X', 'L'],
    ],
    baseHoles: [
      [0, 0],
      [0, 1],
      [2, 2],
      [2, 3],
    ],
    lockOn: 'p2',
    targetWord: 'MOND',
    rewardText: 'FREIGESCHALTET: PARSEC = 12 · ATBASH-TAFEL OFFEN!',
  },

  // Sys 5: Atbash Mirror Cipher -> PLNVG = KOMET
  sys5: {
    kind: 'atbash',
    titleClue: 'HIMMELS-GRAVUR (SYSTEM 5)',
    titleKey: 'ATBASH-SPIEGEL-SCHLÜSSEL (SYSTEM 5)',
    titleLock: 'TELESKOP-FREIGABE · CODEWORT (SYSTEM 5)',
    clueOn: 'p1',
    keyOn: 'p2',
    lockOn: 'p1',
    clueDisplay: 'P · L · N · V · G',
    clueSub: 'Eingabe auf Kuppel Mitte (5 Buchstaben A–Z)',
    targetWord: 'KOMET',
    rewardText: 'TELESKOP-MOTOREN AKTIV!',
  },

  // Sys 6: 5x5 Star Cloud Alignment (New Layout: Start A1 -> D2 -> B4 -> E5 -> Goal C3)
  sys6: {
    titleMap: 'HIMMELS-RADAR · WOLKENFELDER (SYSTEM 6)',
    titleSteer: 'TELESKOP-MOTOREN & ZIELSTERNE (SYSTEM 6)',
    obstacleLabel: '☁ WOLKE',
    vehicleEmoji: '🔭',
    startPos: { x: 0, y: 0 },
    startCoord: 'A1',
    waypointLabels: ['1. Stern D2', '2. Stern B4', '3. Stern E5', '4. Nebel C3'],
    map: [
      ['start', 'empty', 'obstacle', 'empty', 'empty'],
      ['obstacle', 'empty', 'empty', 'w1', 'obstacle'],
      ['empty', 'obstacle', 'goal', 'empty', 'empty'],
      ['empty', 'w2', 'obstacle', 'obstacle', 'empty'],
      ['empty', 'empty', 'empty', 'empty', 'w3'],
    ],
  },

  // Sys 7: 7 Counterweights -> {3,4,5,6,8,9,11} (Sum 46 -> Ost 21, West 25, 11 & 8 separated)
  sys7: {
    kind: 'balance-7',
    titleP1: 'KUPPEL-STATIK · GEGENGEWICHTE (SYSTEM 7)',
    titleP2: '7 GEGENGEWICHTE · VERTEILUNG (SYSTEM 7)',
    unit: 'kg',
    leftLabel: 'OST-ARM',
    rightLabel: 'WEST-ARM',
    weights: [3, 4, 5, 6, 8, 9, 11],
    targetLeft: 21,
    targetRight: 25,
    separatedIndices: [4, 6], // 8kg & 11kg separated
    ruleTextP1: 'Sicherheitsregel: 11 kg und 8 kg dürfen nicht auf demselben Arm hängen!',
  },

  // Sys 8: Meta Finale -> GRAD=38, LICHT=26, PARSEC=12 -> 642638
  sys8: {
    fragments: [
      { label: 'GRAD', value: '38', unlockedBy: 'sys1' },
      { label: 'LICHT', value: '26', unlockedBy: 'sys3' },
      { label: 'PARSEC', value: '12', unlockedBy: 'sys4' },
    ],
    formulaRows: [
      { digits: 'Stellen 1–2', expr: 'GRAD + LICHT' },
      { digits: 'Stellen 3–4', expr: 'GRAD − PARSEC' },
      { digits: 'Stellen 5–6', expr: 'LICHT + PARSEC' },
    ],
    targetMetaCode: '642638',
    finaleTitle: 'KUPPEL-NOTÖFFNUNG',
    finaleBtnLine1: 'KUPPEL',
    finaleBtnLine2: 'ÖFFNEN',
    victoryTag: 'KUPPEL GEÖFFNET · STERNE FREI',
    victoryTitle: 'STERNWARTE X ENTRÄTSELT!',
    victorySub: 'Herausragend! Planeten-Gleichung, Linsen-Logik, Foucault-Pendel, Sternmaske, Atbash-Chiffre und Teleskop-Ausrichtung bravourös gelöst.',
  },

  topicLabels: ['1. Planeten', '2. Optik', '3. Pendel', '4. Maske', '5. Atbash', '6. Teleskop', '7. Statik', '8. Finale'],
  hints: {
    1: {
      title: 'System 1: Planeten-Gleichung',
      tiers: [
        'Zielwerte (Kuppel Links): R1=9, R2=13, R3=12 mit 4 verschiedenen Ringen (1–5). Formeln (Archiv Links): R1=2·P1+P2, R2=P2+2·P3, R3=P1+P3+2·P4.',
        'Für 2·P1+P2=9 mit verschiedenen Werten passt nur P1=2, P2=5.',
        'Lösung (Archiv Links): P1=2, P2=5, P3=4, P4=3.',
      ],
    },
    2: {
      title: 'System 2: Linsen-Logik L1–L6',
      tiers: [
        'Kuppel Mitte zeigt 4 Logik-Gatter für L1–L6 (exakt 3 Blenden offen).',
        'O1→L1=0,L2=1; O3→L5=1; O4→L4=1,L6=0; O2 (L3 XOR 1 = 1)→L3=0.',
        'Lösung (Archiv Mitte): L1=AUS, L2=EIN, L3=AUS, L4=EIN, L5=EIN, L6=AUS.',
      ],
    },
    3: {
      title: 'System 3: Foucault-Pendel & Sternkatalog',
      tiers: [
        'Zählt die Schläge der 4 Pendel-Gruppen im Archiv Mitte (Ton + Blinklicht) und schlagt die Einträge im Sternkatalog (Kuppel Rechts) nach.',
        'Die 4 Schlagzahlen sind: 3 (Sirius=6), 1 (Vega=2), 4 (Rigel=8), 2 (Altair=5).',
        'Lösung (Kuppel Rechts): 6 2 8 5.',
      ],
    },
    4: {
      title: 'System 4: Aufzug-Sternmaske (Cardan)',
      tiers: [
        'Sendet nach System 1 die Sternen-Lochmaske per Aufzug aus dem Archiv (Rechts) in die Kuppel (Rechts) und öffnet dort den Katalog-Safe (System 3).',
        'Dreht die 4×4-Maske um 90°: Die 4 sichtbaren Buchstaben bilden einen Himmelskörper.',
        'Lösung (Archiv Rechts): M O N D.',
      ],
    },
    5: {
      title: 'System 5: Atbash-Himmels-Chiffre',
      tiers: [
        'Kuppel Links zeigt P-L-N-V-G. Im Archiv Rechts öffnet sich nach MOND die Atbash-Spiegeltabelle (A↔Z, B↔Y, …).',
        'P↔K, L↔O, N↔M, V↔E, G↔T.',
        'Lösung (Kuppel Mitte): K O M E T.',
      ],
    },
    6: {
      title: 'System 6: 5×5-Teleskop-Ausrichtung',
      tiers: [
        'Kuppel Links sieht die Wolken und das Teleskop; Archiv Links steuert und kennt die Reihenfolge: Start A1 → D2 → B4 → E5 → Ziel C3.',
        'Von D2 geht es rechts herum über E3→E4→E5→D5→C5→B5 nach B4, dann zurück nach E5 und hoch über E4→E3→D3 nach C3.',
        'Pfad: O,S,O,O (D2) → S,O,S,S,W,W,W,N (B4) → S,O,O,O (E5) → N,N,W,W (C3).',
      ],
    },
    7: {
      title: 'System 7: 7 Gegengewichte',
      tiers: [
        'Ost-Arm = 21 kg, West-Arm = 25 kg; 11 kg und 8 kg müssen auf verschiedenen Armen hängen.',
        'Legt 11 kg auf den Ost-Arm – dazu fehlen 10 kg (6 kg + 4 kg).',
        'Gültige Lösung (Archiv Rechts): Ost = 11, 6, 4 kg (21) · West = 9, 8, 5, 3 kg (25).',
      ],
    },
    8: {
      title: 'System 8: Kuppel-Meta-Code',
      tiers: [
        'Kombiniert GRAD=38, LICHT=26 und PARSEC=12 laut Formel im Archiv Mitte.',
        '38+26=64 · 38−12=26 · 26+12=38.',
        'Lösung (Kuppel Mitte): 6 4 2 6 3 8 – danach synchron „KUPPEL ÖFFNEN“!',
      ],
    },
  },
};
