import { ChapterConfig } from './chapterTypes';

export const EXPRESS_CONFIG: ChapterConfig = {
  id: 'express',
  title: 'EXPRESS 1928',
  subtitle: 'ORIENT-NACHTZUG · 3 WÄNDE & 8 SYSTEME',
  badge: 'GROSSES KAPITEL · RAUM 6 (8 RÄTSEL)',
  p1Name: 'SCHLAFWAGEN (S1)',
  p2Name: 'GEPÄCKWAGEN (S2)',
  p1Walls: ['1. FENSTER & STRECKE', '2. ABTEIL & NOTBREMSE', '3. PASSAGIER-TISCH'],
  p2Walls: ['1. WEICHEN & KESSEL', '2. SCHAFFNER-PULT', '3. GEPÄCK-TRESOR'],
  themeClass: 'theme-express',

  // Sys 1: Timetable Safe -> Belgrad arrival 21:45 - 10m = 2135
  sys1: {
    kind: 'timetable',
    titleP1: 'FAHRPLAN · PARIS – ISTANBUL (SYSTEM 1)',
    titleP2: 'KOFFER-ZAHLENSCHLOSS (SYSTEM 1)',
    schedule: [
      { route: 'Paris → Wien', detail: 'Abfahrt 20:15 · Fahrt 14h 20m · +35 Min. Verspätung' },
      { route: 'Wien → Budapest', detail: 'Abfahrt 11:45 · Fahrt 3h 40m · −15 Min. aufgeholt' },
      { route: 'Budapest → Belgrad', detail: 'Abfahrt 15:30 · Fahrt 5h 55m · +20 Min. Zollhalt' },
    ],
    ruleTextP2: 'Code = Ankunftszeit in Belgrad (HHMM) minus 10 Minuten.',
    targetCode: '2135',
    rewardText: 'KOFFER OFFEN: ZUG-NR = 19 · LOCHKARTE IM POSTSCHLITZ!',
  },

  // Sys 2: 5 Track Switches L/R -> R-L-R-R-L
  sys2: {
    kind: 'switches-lr',
    titleP1: 'WEICHEN-PLAN · OSTSTRECKE (SYSTEM 2)',
    titleP2: 'WEICHEN-STELLWERK W1–W5 (SYSTEM 2)',
    labels: ['W1', 'W2', 'W3', 'W4', 'W5'],
    rulesP1: [
      'W1 muss auf RECHTS (R) stehen (Hauptstrecke Ost).',
      'W2 steht stets entgegengesetzt zu W1.',
      'W4 steht auf RECHTS (R), W5 auf LINKS (L).',
      'Insgesamt stehen exakt 3 der 5 Weichen auf RECHTS (R).',
    ],
    target: [true, false, true, true, false],
    rewardText: 'STELLWERK FREI · ZUG-TELEGRAPH AKTIV!',
  },

  // Sys 3: 5-Passenger Einstein Seat Logic -> Diplomat, Spion, Arzt, Gräfin, Bankier
  sys3: {
    kind: 'einstein-5',
    titleP1: 'PASSAGIER-MANIFEST · ABTEILE 1–5 (SYSTEM 3)',
    titleP2: 'SCHAFFNER-NOTIZEN · PASSAGIERE (SYSTEM 3)',
    options: ['Diplomat', 'Spion', 'Arzt', 'Gräfin', 'Bankier'],
    rulesP1: [
      'Der Diplomat sitzt in Abteil 1.',
      'Der Arzt sitzt genau in der Mitte (Abteil 3).',
      'Die Gräfin sitzt direkt neben dem Arzt, aber nicht neben dem Diplomat.',
    ],
    rulesP2: [
      'Der Spion sitzt in einem Abteil mit gerader Nummer.',
      'Der Bankier belegt das letzte verbleibende Abteil.',
    ],
    target: ['Diplomat', 'Spion', 'Arzt', 'Gräfin', 'Bankier'],
    rewardText: 'MANIFEST OK: WAGON = 07 · LOCHZANGEN-TABELLE OFFEN!',
  },

  // Sys 4: Punch Ticket Transfer (S2 -> S1) -> D A M P F on S1 Center A-Z Lock
  sys4: {
    kind: 'punch-ticket',
    titleP1: 'LOCHZANGEN-TABELLE & POSTSCHLITZ (SYSTEM 4)',
    titleP2: 'SCHAFFNER-LOCHKARTE & POSTSCHLITZ (SYSTEM 4)',
    transferName: 'Schaffner-Lochkarte',
    letterGrid: [
      ['K', 'A', 'O', 'P', 'L'],
      ['D', 'R', 'E', 'N', 'F'],
      ['S', 'U', 'M', 'B', 'T'],
    ],
    punches: [1, 0, 2, 0, 1], // (0,1)=D, (1,0)=A, (2,2)=M, (3,0)=P, (4,1)=F -> DAMPF
    lockOn: 'p1',
    targetWord: 'DAMPF',
    rewardText: 'FREIGESCHALTET: GLEIS = 14 · STRECKEN-RADAR AKTIV!',
  },

  // Sys 5: Polybius 5x5 Telegraph -> 33-11-13-23-44 = NACHT
  sys5: {
    kind: 'polybius',
    titleClue: 'ZUG-TELEGRAPH · KOORDINATEN (SYSTEM 5)',
    titleKey: 'POLYBIUS-5×5-TAFEL (SYSTEM 5)',
    titleLock: 'BREMS-FREIGABE · CODEWORT (SYSTEM 5)',
    clueOn: 'p2',
    keyOn: 'p1',
    lockOn: 'p2',
    clueDisplay: '33 · 11 · 13 · 23 · 44',
    clueSub: 'Jeweils Zeile (1–5), dann Spalte (1–5)',
    targetWord: 'NACHT',
    rewardText: 'BREMS-HYDRAULIK AKTIV · STRECKEN-STEUERUNG FREI!',
  },

  // Sys 6: 5x5 Night Track Navigation
  sys6: {
    titleMap: 'NACHTSTRECKE · SPERRSIGNALE (SYSTEM 6)',
    titleSteer: 'LOK-STEUERUNG & BAHNHÖFE (SYSTEM 6)',
    obstacleLabel: '✖ ROT',
    vehicleEmoji: '🚂',
    startPos: { x: 0, y: 4 },
    startCoord: 'A5',
    waypointLabels: ['1. Wien (B2)', '2. Budapest (E3)', '3. Belgrad (C5)', '4. Istanbul (E1)'],
    map: [
      ['empty', 'obstacle', 'empty', 'empty', 'goal'],
      ['empty', 'w1', 'obstacle', 'obstacle', 'empty'],
      ['obstacle', 'empty', 'empty', 'empty', 'w2'],
      ['empty', 'obstacle', 'obstacle', 'empty', 'obstacle'],
      ['start', 'empty', 'w3', 'empty', 'empty'],
    ],
  },

  // Sys 7: 4-Slider Boiler Equation -> K1=13, K2=11, K3=13 -> (5, 3, 4, 2)
  sys7: {
    kind: 'boiler-eq',
    titleP1: 'KESSEL-SOLLWERTE (SYSTEM 7)',
    titleP2: 'KOHLE-SCHIEBER S1–S4 (SYSTEM 7)',
    unit: 'bar',
    gauges: [
      { label: 'K1 (VORN)', formula: '2·S1 + S2', target: 13 },
      { label: 'K2 (MITTE)', formula: 'S2 + 2·S3', target: 11 },
      { label: 'K3 (HECK)', formula: 'S1 + S3 + 2·S4', target: 13 },
    ],
    controlLabel: 'SCHIEBER S',
    ruleTextP1: 'Alle 4 Kohle-Schieber (S1–S4 im Gepäckwagen Links) auf verschiedenen Stufen (1–5).',
  },

  // Sys 8: Meta Finale -> ZUG=19, WAGON=07, GLEIS=14 -> 332812
  sys8: {
    fragments: [
      { label: 'ZUG-NR', value: '19', unlockedBy: 'sys1' },
      { label: 'WAGON', value: '07', unlockedBy: 'sys3' },
      { label: 'GLEIS', value: '14', unlockedBy: 'sys4' },
    ],
    formulaRows: [
      { digits: 'Stellen 1–2', expr: 'ZUG + GLEIS' },
      { digits: 'Stellen 3–4', expr: 'WAGON × 4' },
      { digits: 'Stellen 5–6', expr: 'ZUG − WAGON' },
    ],
    targetMetaCode: '332812',
    finaleTitle: 'NOTBREMSE · SYNCHRON-STOPP',
    finaleBtnLine1: 'NOTBREMSE',
    finaleBtnLine2: 'ZIEHEN',
    victoryTag: 'NOTBREMSE GEZOGEN · ZUG GESTOPPT',
    victoryTitle: 'EXPRESS 1928 GESTOPPT!',
    victorySub: 'Grandios! Fahrplan, Weichen-Stellwerk, Passagier-Manifest, Lochkarte, Polybius-Telegraph, Nachtstrecke und Kessel-Gleichung meisterhaft gelöst.',
  },

  topicLabels: ['1. Fahrplan', '2. Weichen', '3. Passagiere', '4. Lochkarte', '5. Telegraph', '6. Strecke', '7. Kessel', '8. Finale'],
  hints: {
    1: {
      title: 'System 1: Fahrplan & Koffer-Schloss',
      tiers: [
        'Berechnet auf Schlafwagen Links die Ankunftszeit in Belgrad: Abfahrt Budapest 15:30 + 5h 55m Fahrt + 20 Min. Zollhalt.',
        '15:30 + 5h 55m = 21:25; + 20 Min. = 21:45 Uhr. Laut Schaffner-Notiz (S2) zieht ihr 10 Minuten ab.',
        'Lösung am Koffer-Schloss (Gepäckwagen Rechts): 2 1 3 5.',
      ],
    },
    2: {
      title: 'System 2: Weichen-Stellwerk W1–W5',
      tiers: [
        'Schlafwagen Mitte enthält 4 eindeutige Regeln für die 5 Weichen W1–W5 im Gepäckwagen Links.',
        'W1=R, W2=L (entgegengesetzt zu W1), W4=R, W5=L. Damit exakt 3 Weichen auf R stehen, muss W3=R sein.',
        'Lösung (Gepäckwagen Links): W1=R, W2=L, W3=R, W4=R, W5=L.',
      ],
    },
    3: {
      title: 'System 3: Passagier-Manifest (Abteile 1–5)',
      tiers: [
        'Kombiniert die 3 Regeln auf Schlafwagen Rechts mit den 2 Regeln im Gepäckwagen Rechts.',
        '1=Diplomat, 3=Arzt → Gräfin neben Arzt, nicht neben Diplomat = 4 → Spion auf gerader Nummer = 2 → Bankier = 5.',
        'Lösung (Schlafwagen Rechts): 1=Diplomat, 2=Spion, 3=Arzt, 4=Gräfin, 5=Bankier.',
      ],
    },
    4: {
      title: 'System 4: Postschlitz-Lochkarte',
      tiers: [
        'Sendet nach dem Koffer-Schloss (System 1) die Schaffner-Lochkarte per Postschlitz an den Schlafwagen (Rechts) und löst System 3 für die 3×5-Buchstaben-Tabelle.',
        'Die 5 gelochten Positionen (Spalte 1→5) sind: Zeile 2 (D), Zeile 1 (A), Zeile 3 (M), Zeile 1 (P), Zeile 2 (F).',
        'Lösung (Schlafwagen Mitte): D A M P F.',
      ],
    },
    5: {
      title: 'System 5: Polybius-Telegraph',
      tiers: [
        'Nach dem Weichen-Stellwerk (System 2) zeigt der Telegraph (S2 Mitte) 5 Koordinatenpaare. Schaut sie in der 5×5-Polybius-Tafel (S1 Links) nach (erst Zeile, dann Spalte).',
        '33=N, 11=A, 13=C, 23=H, 44=T.',
        'Lösung (Gepäckwagen Mitte): N A C H T.',
      ],
    },
    6: {
      title: 'System 6: 5×5-Nachtstrecke',
      tiers: [
        'Schlafwagen Links sieht alle roten Sperrsignale und die Lok; Gepäckwagen Links steuert und kennt die 4 Bahnhöfe: B2 → E3 → C5 → E1.',
        'Von A5 zuerst rechts um B4/C4 herum nach B2, dann rüber nach E3, runter nach C5 und rechts außen hoch nach E1.',
        'Pfad: O,O,O,N,N,W,W,N (B2) → S,O,O,O (E3) → W,S,S,W (C5) → O,N,N,O,N,N (E1).',
      ],
    },
    7: {
      title: 'System 7: Kessel-Gleichungssystem',
      tiers: [
        'Zielwerte (S1 Rechts): K1=13, K2=11, K3=13 mit 4 verschiedenen Schiebern (1–5). Formeln (S2 Links): K1=2·S1+S2, K2=S2+2·S3, K3=S1+S3+2·S4.',
        'Für 2·S1+S2=13 bleibt nur S1=4,S2=5 (führt zu S3=S4=3, ungültig!) oder S1=5,S2=3.',
        'Lösung (Gepäckwagen Links): S1=5, S2=3, S3=4, S4=2.',
      ],
    },
    8: {
      title: 'System 8: Notbremsen-Meta-Code',
      tiers: [
        'Verrechnet ZUG=19, WAGON=07 und GLEIS=14 laut Formel im Gepäckwagen Mitte.',
        '19+14=33 · 7×4=28 · 19−7=12.',
        'Lösung (Schlafwagen Mitte): 3 3 2 8 1 2 – danach synchron die Notbremse ziehen!',
      ],
    },
  },
};
