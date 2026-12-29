import { ChapterConfig } from './chapterTypes';

export const ORBITAL_CONFIG: ChapterConfig = {
  id: 'orbital',
  title: 'ORBITAL-4',
  subtitle: 'RAUMSTATION · 3 WÄNDE & 8 SYSTEME',
  badge: 'GROSSES KAPITEL · RAUM 8 (8 RÄTSEL)',
  p1Name: 'KOMMANDO-BRÜCKE (S1)',
  p2Name: 'SOLAR-DECK (S2)',
  p1Walls: ['1. DOCKING & SPEKTRUM', '2. HAUPTKONSOLE', '3. BORD-LOG & BUS'],
  p2Walls: ['1. SOLAR & DÜSEN', '2. BINÄR-BUS & BAKE', '3. SCHLEUSE & ZELLEN'],
  themeClass: 'theme-orbital',

  // Sys 1: 4 Solar Arrays -> F1=12, F2=10, F3=15 -> (5, 2, 4, 3)
  sys1: {
    kind: 'equation',
    titleP1: 'SOLAR-FLUX-SOLLWERTE (SYSTEM 1)',
    titleP2: 'SOLAR-ARRAYS A1–A4 (SYSTEM 1)',
    unit: 'MW',
    gauges: [
      { label: 'FLUX 1', formula: '2·A1 + A2', target: 12 },
      { label: 'FLUX 2', formula: 'A2 + 2·A3', target: 10 },
      { label: 'FLUX 3', formula: 'A1 + A3 + 2·A4', target: 15 },
    ],
    controlLabel: 'ARRAY A',
    ruleTextP1: 'Alle 4 Solar-Arrays (A1–A4 auf Solar-Deck Links) auf verschiedenen Stufen (1–5).',
    rewardText: 'SOLAR STABIL: ORBIT = 41 · SCHABLONE IN LUFTSCHLEUSE!',
  },

  // Sys 2: 6-Bit Binary Bus -> Decimal 45 = 1-0-1-1-0-1
  sys2: {
    kind: 'binary-6',
    titleP1: 'ENERGIE-BUS · ZIEL-WERT (SYSTEM 2)',
    titleP2: '6-BIT-BINÄR-SCHALTER (SYSTEM 2)',
    targetDecimal: 45,
    ruleTextP1: 'Übertrage den Dezimalwert 45 exakt als 6-Bit-Binärzahl an das Solar-Deck (Mitte).',
    ruleTextP2: 'Bit-Wertigkeiten von links nach rechts: 32 · 16 · 8 · 4 · 2 · 1',
    rewardText: 'BINÄR-BUS AKTIV · FUNKBAKE SENDET!',
  },

  // Sys 3: Beacon Pulses (2, 5, 1, 4) + Ship Log -> 8493
  sys3: {
    kind: 'pulse-safe',
    titleP1: 'BORD-LOG · SYSTEM-KENNZIFFERN (SYSTEM 3)',
    titleP2: 'NOT-FUNKBAKE · IMPULSE (SYSTEM 3)',
    safeTitle: 'DATEN-TRESOR (SYSTEM 3)',
    pulses: [2, 5, 1, 4],
    logEntries: [
      { num: 1, text: 'Log #1 – Haupttriebwerk: Prüf-Ziffer 9' },
      { num: 2, text: 'Log #2 – Sauerstoff-Tank: Prüf-Ziffer 8' },
      { num: 3, text: 'Log #3 – Funk-Antenne: Prüf-Ziffer 2' },
      { num: 4, text: 'Log #4 – Reaktor-Kühlung: Prüf-Ziffer 3' },
      { num: 5, text: 'Log #5 – Schild-Kern: Prüf-Ziffer 4' },
    ],
    targetCode: '8493',
    rewardText: 'TRESOR OFFEN: SCHUB = 16 · 4×4-TELEMETRIE FREI!',
  },

  // Sys 4: Airlock Cardan 4x4 -> 270° CW reveals M A R S
  sys4: {
    kind: 'cardan-4x4',
    titleP1: '4×4-TELEMETRIE & LUFTSCHLEUSE (SYSTEM 4)',
    titleP2: 'ZIELPLANET-SCHLOSS & SCHLEUSE (SYSTEM 4)',
    transferName: 'Telemetrie-Schablone',
    grid: [
      ['Q', 'V', 'M', 'X'],
      ['K', 'Z', 'A', 'N'],
      ['R', 'B', 'P', 'T'],
      ['S', 'D', 'W', 'L'],
    ],
    baseHoles: [
      [0, 0],
      [0, 1],
      [2, 2],
      [2, 3],
    ],
    lockOn: 'p2',
    targetWord: 'MARS',
    rewardText: 'FREIGESCHALTET: VEKTOR = 23 · SPEKTRAL-TAFEL OFFEN!',
  },

  // Sys 5: Caesar -3 Spectral Cipher -> RUELW = ORBIT
  sys5: {
    kind: 'caesar-minus-3',
    titleClue: 'SPEKTRAL-SIGNAL (SYSTEM 5)',
    titleKey: 'SPEKTRAL-SHIFT-TAFEL (−3) (SYSTEM 5)',
    titleLock: 'DOCKING-FREIGABE · CODEWORT (SYSTEM 5)',
    clueOn: 'p1',
    keyOn: 'p2',
    lockOn: 'p1',
    clueDisplay: 'R · U · E · L · W',
    clueSub: 'Eingabe auf Kommando-Brücke Mitte (5 Buchstaben A–Z)',
    targetWord: 'ORBIT',
    rewardText: 'DOCKING-RADAR & DÜSEN AKTIV!',
  },

  // Sys 6: 5x5 Debris Field Docking (Start E5 -> B4 -> A2 -> D1 -> Goal C3)
  sys6: {
    titleMap: 'DOCKING-RADAR · TRÜMMERFELD (SYSTEM 6)',
    titleSteer: 'SCHUBDÜSEN & ANDOCK-BOJEN (SYSTEM 6)',
    obstacleLabel: '☄ SCHROTT',
    vehicleEmoji: '🛰️',
    startPos: { x: 4, y: 4 },
    startCoord: 'E5',
    waypointLabels: ['1. Boje B4', '2. Boje A2', '3. Boje D1', '4. Port C3'],
    map: [
      ['empty', 'empty', 'obstacle', 'w3', 'empty'],
      ['w2', 'obstacle', 'empty', 'empty', 'empty'],
      ['empty', 'empty', 'goal', 'obstacle', 'empty'],
      ['obstacle', 'w1', 'empty', 'empty', 'obstacle'],
      ['empty', 'empty', 'obstacle', 'empty', 'start'],
    ],
  },

  // Sys 7: 7 Battery Cells -> {2,3,5,6,8,9,11} (Sum 44 -> Bus A 20, Bus B 24, 11 & 9 separated)
  sys7: {
    kind: 'balance-7',
    titleP1: 'LAST-DIAGNOSE · SOLLWERTE (SYSTEM 7)',
    titleP2: '7 BATTERIE-ZELLEN · BUS A / B (SYSTEM 7)',
    unit: 'kW',
    leftLabel: 'BUS A',
    rightLabel: 'BUS B',
    weights: [2, 3, 5, 6, 8, 9, 11],
    targetLeft: 20,
    targetRight: 24,
    separatedIndices: [5, 6], // 9kW & 11kW separated
    ruleTextP1: 'Sicherheitsregel: 11 kW und 9 kW dürfen nicht am selben Bus hängen!',
  },

  // Sys 8: Meta Finale -> ORBIT=41, SCHUB=16, VEKTOR=23 -> 643225
  sys8: {
    fragments: [
      { label: 'ORBIT', value: '41', unlockedBy: 'sys1' },
      { label: 'SCHUB', value: '16', unlockedBy: 'sys3' },
      { label: 'VEKTOR', value: '23', unlockedBy: 'sys4' },
    ],
    formulaRows: [
      { digits: 'Stellen 1–2', expr: 'ORBIT + VEKTOR' },
      { digits: 'Stellen 3–4', expr: 'SCHUB × 2' },
      { digits: 'Stellen 5–6', expr: 'ORBIT − SCHUB' },
    ],
    targetMetaCode: '643225',
    finaleTitle: 'RETTUNGSKAPSEL · ABKOPPELN',
    finaleBtnLine1: 'KAPSEL',
    finaleBtnLine2: 'STARTEN',
    victoryTag: 'KAPSEL ABGEKOPPELT · SICHERER ORBIT',
    victoryTitle: 'ORBITAL-4 EVAKUIERT!',
    victorySub: 'Perfekte Mission! Solar-Gleichung, 6-Bit-Binärbus, Funkbake, Telemetrie-Schablone, Spektral-Code und Docking-Navigation fehlerfrei gemeistert.',
  },

  topicLabels: ['1. Solar', '2. Binär', '3. Bake', '4. Schleuse', '5. Spektrum', '6. Docking', '7. Zellen', '8. Finale'],
  hints: {
    1: {
      title: 'System 1: Solar-Flux-Gleichung',
      tiers: [
        'Zielwerte (Brücke Links): F1=12, F2=10, F3=15 mit 4 verschiedenen Arrays (1–5). Formeln (Solar-Deck Links): F1=2·A1+A2, F2=A2+2·A3, F3=A1+A3+2·A4.',
        'Da A2 gerade sein muss (2·A1+A2=12), scheidet A1=4,A2=4 wegen Dopplung aus → A1=5, A2=2.',
        'Lösung (Solar-Deck Links): A1=5, A2=2, A3=4, A4=3.',
      ],
    },
    2: {
      title: 'System 2: 6-Bit-Binär-Energiebus',
      tiers: [
        'Stellt die Dezimalzahl 45 (Brücke Mitte) mit den Wertigkeiten 32, 16, 8, 4, 2, 1 auf Solar-Deck Mitte ein.',
        '45 = 32 + 8 + 4 + 1 (also 16 und 2 bleiben AUS).',
        'Lösung (Solar-Deck Mitte): 1 - 0 - 1 - 1 - 0 - 1.',
      ],
    },
    3: {
      title: 'System 3: Funkbake & Bord-Log',
      tiers: [
        'Zählt die 4 Impuls-Gruppen der Funkbake (Solar-Deck Mitte) und lest die Prüf-Ziffern im Bord-Log (Brücke Rechts) ab.',
        'Impulse: 2 (Tank=8), 5 (Schild=4), 1 (Triebwerk=9), 4 (Kühlung=3).',
        'Lösung (Brücke Rechts): 8 4 9 3.',
      ],
    },
    4: {
      title: 'System 4: Luftschleuse & Telemetrie-Schablone',
      tiers: [
        'Sendet nach System 1 die Telemetrie-Schablone durch die Luftschleuse zur Brücke (Rechts) und öffnet dort den Daten-Tresor (System 3).',
        'Dreht die 4×4-Schablone auf 270°: Die 4 sichtbaren Buchstaben bilden einen Nachbarplaneten.',
        'Lösung (Solar-Deck Rechts): M A R S.',
      ],
    },
    5: {
      title: 'System 5: Spektral-Code (−3)',
      tiers: [
        'Brücke Links zeigt R-U-E-L-W. Nach MARS öffnet sich auf Solar-Deck Rechts die Shift-Tafel (−3 im Alphabet zurück).',
        'R→O, U→R, E→B, L→I, W→T.',
        'Lösung (Brücke Mitte): O R B I T.',
      ],
    },
    6: {
      title: 'System 6: 5×5-Orbital-Docking',
      tiers: [
        'Brücke Links sieht Trümmer & Satellit; Solar-Deck Links steuert die Düsen und kennt die Reihenfolge: Start E5 → B4 → A2 → D1 → Ziel C3.',
        'Von E5 über D5→D4→C4 nach B4, dann B3→A3→A2, dann über A3→B3→C3→C2→D2 nach D1 und zurück über D2→C2 nach C3.',
        'Pfad: W,N,W,W (B4) → N,W,N (A2) → S,O,O,N,O,N (D1) → S,W,S (C3).',
      ],
    },
    7: {
      title: 'System 7: 7 Batteriezellen',
      tiers: [
        'Bus A = 20 kW, Bus B = 24 kW; 11 kW und 9 kW dürfen nicht am selben Bus hängen.',
        'Mit 11 kW auf Bus A fehlen 9 kW (6 kW + 3 kW).',
        'Gültige Lösung (Solar-Deck Rechts): Bus A = 11, 6, 3 kW (20) · Bus B = 9, 8, 5, 2 kW (24).',
      ],
    },
    8: {
      title: 'System 8: Rettungskapsel-Meta-Code',
      tiers: [
        'Verrechnet ORBIT=41, SCHUB=16 und VEKTOR=23 laut Formel auf Solar-Deck Mitte.',
        '41+23=64 · 16×2=32 · 41−16=25.',
        'Lösung (Brücke Mitte): 6 4 3 2 2 5 – danach synchron „KAPSEL STARTEN“!',
      ],
    },
  },
};
