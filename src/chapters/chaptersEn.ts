import { Lang } from '../i18n/lang';
import { ChapterConfig } from './chapterTypes';

const EXPRESS_PASSENGER_EN: Record<string, string> = {
  Diplomat: 'Diplomat',
  Spion: 'Spy',
  Arzt: 'Doctor',
  Gräfin: 'Countess',
  Bankier: 'Banker',
};

export function translateOptionLabel(opt: string, lang: Lang): string {
  if (lang === 'de') return opt;
  return EXPRESS_PASSENGER_EN[opt] ?? opt;
}

export function getLocalizedChapterConfig(cfg: ChapterConfig, lang: Lang): ChapterConfig {
  if (lang === 'de') return cfg;

  if (cfg.id === 'express') {
    return {
      ...cfg,
      title: 'EXPRESS 1928',
      subtitle: 'ORIENT NIGHT TRAIN · 3 WALLS & 8 SYSTEMS',
      badge: 'MAJOR CHAPTER · ROOM 6 (8 PUZZLES)',
      p1Name: 'SLEEPER CAR (P1)',
      p2Name: 'BAGGAGE CAR (P2)',
      p1Walls: ['1. WINDOW & TRACK', '2. CABIN & BRAKE', '3. PASSENGER TABLE'],
      p2Walls: ['1. SWITCHES & BOILER', '2. CONDUCTOR DESK', '3. LUGGAGE VAULT'],

      sys1:
        cfg.sys1.kind === 'timetable'
          ? {
              ...cfg.sys1,
              titleP1: 'TIMETABLE · PARIS – ISTANBUL (SYSTEM 1)',
              titleP2: 'SUITCASE COMBINATION LOCK (SYSTEM 1)',
              schedule: [
                { route: 'Paris → Vienna', detail: 'Departs 20:15 · Travel 14h 20m · +35m delay' },
                { route: 'Vienna → Budapest', detail: 'Departs 11:45 · Travel 3h 40m · −15m made up' },
                { route: 'Budapest → Belgrade', detail: 'Departs 15:30 · Travel 5h 55m · +20m customs delay' },
              ],
              ruleTextP2: 'Code = Arrival time in Belgrade (HHMM) minus 10 minutes.',
              rewardText: 'SUITCASE OPEN: TRAIN = 19 · PUNCH CARD IN MAIL SLOT!',
            }
          : cfg.sys1,

      sys2:
        cfg.sys2.kind === 'switches-lr'
          ? {
              ...cfg.sys2,
              titleP1: 'SWITCH PLAN · EAST LINE (SYSTEM 2)',
              titleP2: 'TRACK SWITCHES W1–W5 (SYSTEM 2)',
              rulesP1: [
                'W1 must be set to RIGHT (R) (East main line).',
                'W2 is always opposite to W1.',
                'W4 is set to RIGHT (R), W5 to LEFT (L).',
                'In total, exactly 3 of the 5 switches are set to RIGHT (R).',
              ],
              rewardText: 'SWITCHES LOCKED · TRAIN TELEGRAPH ACTIVE!',
            }
          : cfg.sys2,

      sys3:
        cfg.sys3.kind === 'einstein-5'
          ? {
              ...cfg.sys3,
              titleP1: 'PASSENGER MANIFEST · CABINS 1–5 (SYSTEM 3)',
              titleP2: 'CONDUCTOR NOTES · PASSENGERS (SYSTEM 3)',
              // Keep cfg.sys3.options and cfg.sys3.target intact for DE/EN multiplayer sync
              rulesP1: [
                'The Diplomat sits in Cabin 1.',
                'The Doctor sits right in the middle (Cabin 3).',
                'The Countess sits right next to the Doctor, but not next to the Diplomat.',
              ],
              rulesP2: [
                'The Spy sits in an even-numbered cabin.',
                'The Banker takes the last remaining cabin.',
              ],
              rewardText: 'MANIFEST OK: CAR = 07 · PUNCH-TICKET TABLE OPEN!',
            }
          : cfg.sys3,

      sys4:
        cfg.sys4.kind === 'punch-ticket'
          ? {
              ...cfg.sys4,
              titleP1: 'PUNCH-TICKET TABLE & MAIL SLOT (SYSTEM 4)',
              titleP2: 'CONDUCTOR PUNCH CARD & MAIL SLOT (SYSTEM 4)',
              transferName: 'Conductor Punch Card',
              rewardText: 'UNLOCKED: TRACK = 14 · TRACK RADAR ACTIVE!',
            }
          : cfg.sys4,

      sys5: {
        ...cfg.sys5,
        titleClue: 'TRAIN TELEGRAPH · COORDINATES (SYSTEM 5)',
        titleKey: 'POLYBIUS 5×5 TABLE (SYSTEM 5)',
        titleLock: 'BRAKE RELEASE · CODEWORD (SYSTEM 5)',
        clueSub: 'Row (1–5) first, then Column (1–5)',
        rewardText: 'BRAKE HYDRAULICS ACTIVE · TRACK CONTROLS READY!',
      },

      sys6: {
        ...cfg.sys6,
        titleMap: 'NIGHT TRACK · STOP SIGNALS (SYSTEM 6)',
        titleSteer: 'LOCO CONTROLS & STATIONS (SYSTEM 6)',
        obstacleLabel: '✖ RED',
        waypointLabels: ['1. Vienna (B2)', '2. Budapest (E3)', '3. Belgrade (C5)', '4. Istanbul (E1)'],
      },

      sys7:
        cfg.sys7.kind === 'boiler-eq'
          ? {
              ...cfg.sys7,
              titleP1: 'BOILER TARGETS (SYSTEM 7)',
              titleP2: 'COAL SLIDERS S1–S4 (SYSTEM 7)',
              gauges: [
                { ...cfg.sys7.gauges[0], label: 'K1 (FRONT)' },
                { ...cfg.sys7.gauges[1], label: 'K2 (MID)' },
                { ...cfg.sys7.gauges[2], label: 'K3 (REAR)' },
              ],
              controlLabel: 'SLIDER S',
              ruleTextP1: 'All 4 coal sliders (S1–S4 in Baggage Car Left) must be on distinct levels (1–5).',
            }
          : cfg.sys7,

      sys8: {
        ...cfg.sys8,
        fragments: [
          { ...cfg.sys8.fragments[0], label: 'TRAIN' },
          { ...cfg.sys8.fragments[1], label: 'CAR' },
          { ...cfg.sys8.fragments[2], label: 'TRACK' },
        ],
        formulaRows: [
          { digits: 'Digits 1–2', expr: 'TRAIN + TRACK' },
          { digits: 'Digits 3–4', expr: 'CAR × 4' },
          { digits: 'Digits 5–6', expr: 'TRAIN − CAR' },
        ],
        finaleTitle: 'EMERGENCY BRAKE · SYNC STOP',
        finaleBtnLine1: 'EMERGENCY',
        finaleBtnLine2: 'BRAKE',
        victoryTag: 'EMERGENCY BRAKE PULLED · TRAIN STOPPED',
        victoryTitle: 'EXPRESS 1928 STOPPED!',
        victorySub:
          'Magnificent! Timetable, track switches, passenger manifest, punch card, Polybius telegraph, night track, and boiler equations masterfully solved.',
      },

      topicLabels: ['1. Timetable', '2. Switches', '3. Passengers', '4. Punch Card', '5. Telegraph', '6. Track', '7. Boiler', '8. Finale'],
      hints: {
        1: {
          title: 'System 1: Timetable & Suitcase Lock',
          tiers: [
            'Calculate the arrival time in Belgrade on Sleeper Car Left: Budapest departure 15:30 + 5h 55m travel + 20m customs delay.',
            '15:30 + 5h 55m = 21:25; + 20m = 21:45. According to the conductor note (P2), subtract 10 minutes.',
            'Solution on the suitcase lock (Baggage Car Right): 2 1 3 5.',
          ],
        },
        2: {
          title: 'System 2: Track Switches W1–W5',
          tiers: [
            'Sleeper Car Left lists 4 unambiguous rules for the 5 switches W1–W5 in Baggage Car Left.',
            'W1=R, W2=L (opposite of W1), W4=R, W5=L. For exactly 3 switches to be set to R, W3 must be R.',
            'Solution (Baggage Car Left): W1=R, W2=L, W3=R, W4=R, W5=L.',
          ],
        },
        3: {
          title: 'System 3: Passenger Manifest (Cabins 1–5)',
          tiers: [
            'Combine the 3 rules on Sleeper Car Right with the 2 rules in Baggage Car Right.',
            '1=Diplomat, 3=Doctor → Countess next to Doctor, not next to Diplomat = 4 → Spy in even cabin = 2 → Banker = 5.',
            'Solution (Sleeper Car Right): 1=Diplomat, 2=Spy, 3=Doctor, 4=Countess, 5=Banker.',
          ],
        },
        4: {
          title: 'System 4: Mail Slot Punch Card',
          tiers: [
            'After opening the suitcase lock (System 1), send the conductor punch card via the mail slot to Sleeper Car (Right) and solve System 3 for the 3×5 letter table.',
            'The 5 punched positions (columns 1→5) are: Row 2 (D), Row 1 (A), Row 3 (M), Row 1 (P), Row 2 (F).',
            'Solution (Sleeper Car Center): D A M P F.',
          ],
        },
        5: {
          title: 'System 5: Polybius Telegraph',
          tiers: [
            'After locking the track switches (System 2), the telegraph (P2 Center) displays 5 coordinate pairs. Look them up in the 5×5 Polybius table (P1 Left) — row first, then column.',
            '33=N, 11=A, 13=C, 23=H, 44=T.',
            'Solution (Baggage Car Center): N A C H T.',
          ],
        },
        6: {
          title: 'System 6: 5×5 Night Track',
          tiers: [
            'Sleeper Car Left sees all red stop signals and the locomotive; Baggage Car Left steers and knows the 4 stations: B2 → E3 → C5 → E1.',
            'From A5, go east around B4/C4 up to B2, then east to E3, down to C5, and up the right edge to E1.',
            'Path: E,E,E,N,N,W,W,N (B2) → S,E,E,E (E3) → W,S,S,W (C5) → E,N,N,E,N,N (E1).',
          ],
        },
        7: {
          title: 'System 7: Boiler Equation System',
          tiers: [
            'Target values (P1 Right): K1=13, K2=11, K3=13 with 4 distinct sliders (1–5). Formulas (P2 Left): K1=2·S1+S2, K2=S2+2·S3, K3=S1+S3+2·S4.',
            'For 2·S1+S2=13, only S1=4,S2=5 (leads to S3=S4=3, invalid!) or S1=5,S2=3 work.',
            'Solution (Baggage Car Left): S1=5, S2=3, S3=4, S4=2.',
          ],
        },
        8: {
          title: 'System 8: Emergency Brake Meta-Code',
          tiers: [
            'Combine TRAIN=19, CAR=07, and TRACK=14 using the formula in Baggage Car Center.',
            '19+14=33 · 7×4=28 · 19−7=12.',
            'Solution (Sleeper Car Center): 3 3 2 8 1 2 — then pull the emergency brake in sync!',
          ],
        },
      },
    };
  }

  if (cfg.id === 'sternwarte') {
    return {
      ...cfg,
      title: 'OBSERVATORY X',
      subtitle: 'OBSERVATORY · 3 WALLS & 8 SYSTEMS',
      badge: 'MAJOR CHAPTER · ROOM 7 (8 PUZZLES)',
      p1Name: 'DOME (P1)',
      p2Name: 'BASEMENT ARCHIVE (P2)',
      p1Walls: ['1. STAR MAP & ENGRAVING', '2. DOME CONSOLE', '3. CATALOG & STATICS'],
      p2Walls: ['1. PLANETS & MOTORS', '2. LENSES & PENDULUM', '3. ARCHIVE & WEIGHTS'],

      sys1:
        cfg.sys1.kind === 'equation'
          ? {
              ...cfg.sys1,
              titleP1: 'PLANETARY ORBIT TARGETS (SYSTEM 1)',
              titleP2: 'PLANET RINGS P1–P4 (SYSTEM 1)',
              unit: 'AU',
              controlLabel: 'RING P',
              ruleTextP1: 'All 4 planet rings (P1–P4 in Archive Left) must be on distinct levels (1–5).',
              rewardText: 'ORBITS SYNCED: DEGREE = 38 · STAR MASK IN LIFT!',
            }
          : cfg.sys1,

      sys2:
        cfg.sys2.kind === 'logic-gates'
          ? {
              ...cfg.sys2,
              titleP1: 'OPTICS SCHEMATIC · LENSES L1–L6 (SYSTEM 2)',
              titleP2: 'LENS APERTURES L1–L6 (SYSTEM 2)',
              conditionText: 'All 4 outputs O1–O4 = 1 and exactly 3 of the 6 apertures open.',
              rewardText: 'OPTICS CALIBRATED · FOUCAULT PENDULUM ACTIVE!',
            }
          : cfg.sys2,

      sys3:
        cfg.sys3.kind === 'pulse-safe'
          ? {
              ...cfg.sys3,
              titleP1: 'STAR CATALOG · MAGNITUDE (SYSTEM 3)',
              titleP2: 'FOUCAULT PENDULUM · PULSE COUNTER (SYSTEM 3)',
              safeTitle: 'CATALOG SAFE (SYSTEM 3)',
              logEntries: [
                { num: 1, text: 'Entry #1 – Vega (Lyra): Spectral digit 2' },
                { num: 2, text: 'Entry #2 – Altair (Aquila): Spectral digit 5' },
                { num: 3, text: 'Entry #3 – Sirius (Canis Major): Spectral digit 6' },
                { num: 4, text: 'Entry #4 – Rigel (Orion): Spectral digit 8' },
                { num: 5, text: 'Entry #5 – Deneb (Cygnus): Spectral digit 9' },
              ],
              rewardText: 'SAFE OPEN: LIGHT = 26 · 4×4 CONSTELLATION SHEET READY!',
            }
          : cfg.sys3,

      sys4:
        cfg.sys4.kind === 'cardan-4x4'
          ? {
              ...cfg.sys4,
              titleP1: '4×4 CONSTELLATION & LIFT (SYSTEM 4)',
              titleP2: 'ARCHIVE LOCK & LIFT (SYSTEM 4)',
              transferName: 'Star Stencil Mask',
              rewardText: 'UNLOCKED: PARSEC = 12 · ATBASH TABLE OPEN!',
            }
          : cfg.sys4,

      sys5: {
        ...cfg.sys5,
        titleClue: 'CELESTIAL ENGRAVING (SYSTEM 5)',
        titleKey: 'ATBASH MIRROR KEY (SYSTEM 5)',
        titleLock: 'TELESCOPE RELEASE · CODEWORD (SYSTEM 5)',
        clueSub: 'Enter on Dome Center (5 letters A–Z)',
        rewardText: 'TELESCOPE MOTORS ACTIVE!',
      },

      sys6: {
        ...cfg.sys6,
        titleMap: 'SKY RADAR · CLOUD FIELDS (SYSTEM 6)',
        titleSteer: 'TELESCOPE MOTORS & TARGET STARS (SYSTEM 6)',
        obstacleLabel: '☁ CLOUD',
        waypointLabels: ['1. Star D2', '2. Star B4', '3. Star E5', '4. Nebula C3'],
      },

      sys7:
        cfg.sys7.kind === 'balance-7'
          ? {
              ...cfg.sys7,
              titleP1: 'DOME STATICS · COUNTERWEIGHTS (SYSTEM 7)',
              titleP2: '7 COUNTERWEIGHTS · DISTRIBUTION (SYSTEM 7)',
              leftLabel: 'EAST ARM',
              rightLabel: 'WEST ARM',
              ruleTextP1: 'Safety rule: 11 kg and 8 kg must not hang on the same arm!',
            }
          : cfg.sys7,

      sys8: {
        ...cfg.sys8,
        fragments: [
          { ...cfg.sys8.fragments[0], label: 'DEGREE' },
          { ...cfg.sys8.fragments[1], label: 'LIGHT' },
          { ...cfg.sys8.fragments[2], label: 'PARSEC' },
        ],
        formulaRows: [
          { digits: 'Digits 1–2', expr: 'DEGREE + LIGHT' },
          { digits: 'Digits 3–4', expr: 'DEGREE − PARSEC' },
          { digits: 'Digits 5–6', expr: 'LIGHT + PARSEC' },
        ],
        finaleTitle: 'DOME EMERGENCY OPENING',
        finaleBtnLine1: 'OPEN',
        finaleBtnLine2: 'DOME',
        victoryTag: 'DOME OPENED · SKIES CLEAR',
        victoryTitle: 'OBSERVATORY X SOLVED!',
        victorySub:
          'Outstanding! Planetary equations, lens logic, Foucault pendulum, star stencil mask, Atbash cipher, and telescope alignment brilliantly solved.',
      },

      topicLabels: ['1. Planets', '2. Optics', '3. Pendulum', '4. Mask', '5. Atbash', '6. Telescope', '7. Statics', '8. Finale'],
      hints: {
        1: {
          title: 'System 1: Planetary Equations',
          tiers: [
            'Target values (Dome Left): R1=9, R2=13, R3=12 with 4 distinct rings (1–5). Formulas (Archive Left): R1=2·P1+P2, R2=P2+2·P3, R3=P1+P3+2·P4.',
            'For 2·P1+P2=9 with distinct values, only P1=2, P2=5 fits.',
            'Solution (Archive Left): P1=2, P2=5, P3=4, P4=3.',
          ],
        },
        2: {
          title: 'System 2: Lens Logic L1–L6',
          tiers: [
            'Dome Center shows 4 logic gates for L1–L6 (exactly 3 apertures open).',
            'O1→L1=0,L2=1; O3→L5=1; O4→L4=1,L6=0; O2 (L3 XOR 1 = 1)→L3=0.',
            'Solution (Archive Center): L1=OFF, L2=ON, L3=OFF, L4=ON, L5=ON, L6=OFF.',
          ],
        },
        3: {
          title: 'System 3: Foucault Pendulum & Star Catalog',
          tiers: [
            'Count the beats in each of the 4 pendulum groups in Archive Center (audio + lamp) and look up those entries in the Star Catalog (Dome Right).',
            'The 4 beat counts are: 3 (Sirius=6), 1 (Vega=2), 4 (Rigel=8), 2 (Altair=5).',
            'Solution (Dome Right): 6 2 8 5.',
          ],
        },
        4: {
          title: 'System 4: Lift Star Mask (Cardan)',
          tiers: [
            'After System 1, send the Star Stencil Mask via the lift from Archive (Right) to Dome (Right), and open the Catalog Safe (System 3).',
            'Rotate the 4×4 mask to 90°: the 4 visible letters spell the German word for moon (MOND).',
            'Solution (Archive Right): M O N D.',
          ],
        },
        5: {
          title: 'System 5: Atbash Celestial Cipher',
          tiers: [
            'Dome Left displays P-L-N-V-G. In Archive Right, entering MOND unlocks the Atbash mirror table (A↔Z, B↔Y, …).',
            'P↔K, L↔O, N↔M, V↔E, G↔T.',
            'Solution (Dome Center): K O M E T.',
          ],
        },
        6: {
          title: 'System 6: 5×5 Telescope Alignment',
          tiers: [
            'Dome Left sees the cloud fields and telescope; Archive Left steers and knows the order: Start A1 → D2 → B4 → E5 → Goal C3.',
            'From D2, loop around the right via E3→E4→E5→D5→C5→B5 to B4, then back to E5 and up via E4→E3→D3 to C3.',
            'Path: E,S,E,E (D2) → S,E,S,S,W,W,W,N (B4) → S,E,E,E (E5) → N,N,W,W (C3).',
          ],
        },
        7: {
          title: 'System 7: 7 Counterweights',
          tiers: [
            'East Arm = 21 kg, West Arm = 25 kg; 11 kg and 8 kg must hang on opposite arms.',
            'Place 11 kg on the East Arm — that leaves 10 kg needed (6 kg + 4 kg).',
            'Valid solution (Archive Right): East = 11, 6, 4 kg (21) · West = 9, 8, 5, 3 kg (25).',
          ],
        },
        8: {
          title: 'System 8: Dome Meta-Code',
          tiers: [
            'Combine DEGREE=38, LIGHT=26, and PARSEC=12 using the formula in Archive Center.',
            '38+26=64 · 38−12=26 · 26+12=38.',
            'Solution (Dome Center): 6 4 2 6 3 8 — then press "OPEN DOME" in sync!',
          ],
        },
      },
    };
  }

  // orbital
  return {
    ...cfg,
    title: 'ORBITAL-4',
    subtitle: 'SPACE STATION · 3 WALLS & 8 SYSTEMS',
    badge: 'MAJOR CHAPTER · ROOM 8 (8 PUZZLES)',
    p1Name: 'COMMAND BRIDGE (P1)',
    p2Name: 'SOLAR DECK (P2)',
    p1Walls: ['1. DOCKING & SPECTRUM', '2. MAIN CONSOLE', '3. SHIP LOG & BUS'],
    p2Walls: ['1. SOLAR & THRUSTERS', '2. BINARY BUS & BEACON', '3. AIRLOCK & CELLS'],

    sys1:
      cfg.sys1.kind === 'equation'
        ? {
            ...cfg.sys1,
            titleP1: 'SOLAR FLUX TARGETS (SYSTEM 1)',
            titleP2: 'SOLAR ARRAYS A1–A4 (SYSTEM 1)',
            controlLabel: 'ARRAY A',
            ruleTextP1: 'All 4 solar arrays (A1–A4 on Solar Deck Left) must be on distinct levels (1–5).',
            rewardText: 'SOLAR STABLE: ORBIT = 41 · STENCIL IN AIRLOCK!',
          }
        : cfg.sys1,

    sys2:
      cfg.sys2.kind === 'binary-6'
        ? {
            ...cfg.sys2,
            titleP1: 'POWER BUS · TARGET VALUE (SYSTEM 2)',
            titleP2: '6-BIT BINARY SWITCHES (SYSTEM 2)',
            ruleTextP1: 'Transmit the decimal value 45 as an exact 6-bit binary number to the Solar Deck (Center).',
            ruleTextP2: 'Bit weights from left to right: 32 · 16 · 8 · 4 · 2 · 1',
            rewardText: 'BINARY BUS ACTIVE · RADIO BEACON TRANSMITTING!',
          }
        : cfg.sys2,

    sys3:
      cfg.sys3.kind === 'pulse-safe'
        ? {
            ...cfg.sys3,
            titleP1: 'SHIP LOG · SYSTEM DIGITS (SYSTEM 3)',
            titleP2: 'EMERGENCY BEACON · PULSES (SYSTEM 3)',
            safeTitle: 'DATA VAULT (SYSTEM 3)',
            logEntries: [
              { num: 1, text: 'Log #1 – Main Engine: Check digit 9' },
              { num: 2, text: 'Log #2 – Oxygen Tank: Check digit 8' },
              { num: 3, text: 'Log #3 – Radio Antenna: Check digit 2' },
              { num: 4, text: 'Log #4 – Reactor Cooling: Check digit 3' },
              { num: 5, text: 'Log #5 – Shield Core: Check digit 4' },
            ],
            rewardText: 'VAULT OPEN: THRUST = 16 · 4×4 TELEMETRY READY!',
          }
        : cfg.sys3,

    sys4:
      cfg.sys4.kind === 'cardan-4x4'
        ? {
            ...cfg.sys4,
            titleP1: '4×4 TELEMETRY & AIRLOCK (SYSTEM 4)',
            titleP2: 'TARGET PLANET LOCK & AIRLOCK (SYSTEM 4)',
            transferName: 'Telemetry Stencil',
            rewardText: 'UNLOCKED: VECTOR = 23 · SPECTRAL TABLE OPEN!',
          }
        : cfg.sys4,

    sys5: {
      ...cfg.sys5,
      titleClue: 'SPECTRAL SIGNAL (SYSTEM 5)',
      titleKey: 'SPECTRAL SHIFT TABLE (−3) (SYSTEM 5)',
      titleLock: 'DOCKING RELEASE · CODEWORD (SYSTEM 5)',
      clueSub: 'Enter on Command Bridge Center (5 letters A–Z)',
      rewardText: 'DOCKING RADAR & THRUSTERS ACTIVE!',
    },

    sys6: {
      ...cfg.sys6,
      titleMap: 'DOCKING RADAR · DEBRIS FIELD (SYSTEM 6)',
      titleSteer: 'THRUSTERS & DOCKING BUOYS (SYSTEM 6)',
      obstacleLabel: '☄ DEBRIS',
      waypointLabels: ['1. Buoy B4', '2. Buoy A2', '3. Buoy D1', '4. Port C3'],
    },

    sys7:
      cfg.sys7.kind === 'balance-7'
        ? {
            ...cfg.sys7,
            titleP1: 'LOAD DIAGNOSTICS · TARGETS (SYSTEM 7)',
            titleP2: '7 BATTERY CELLS · BUS A / B (SYSTEM 7)',
            ruleTextP1: 'Safety rule: 11 kW and 9 kW must not be on the same bus!',
          }
        : cfg.sys7,

    sys8: {
      ...cfg.sys8,
      fragments: [
        { ...cfg.sys8.fragments[0], label: 'ORBIT' },
        { ...cfg.sys8.fragments[1], label: 'THRUST' },
        { ...cfg.sys8.fragments[2], label: 'VECTOR' },
      ],
      formulaRows: [
        { digits: 'Digits 1–2', expr: 'ORBIT + VECTOR' },
        { digits: 'Digits 3–4', expr: 'THRUST × 2' },
        { digits: 'Digits 5–6', expr: 'ORBIT − THRUST' },
      ],
      finaleTitle: 'ESCAPE POD · UNDOCK',
      finaleBtnLine1: 'LAUNCH',
      finaleBtnLine2: 'POD',
      victoryTag: 'POD UNDOCKED · SAFE ORBIT',
      victoryTitle: 'ORBITAL-4 EVACUATED!',
      victorySub:
        'Flawless mission! Solar equations, 6-bit binary bus, radio beacon, telemetry stencil, spectral cipher, and docking navigation mastered without a single hitch.',
    },

    topicLabels: ['1. Solar', '2. Binary', '3. Beacon', '4. Airlock', '5. Spectrum', '6. Docking', '7. Cells', '8. Finale'],
    hints: {
      1: {
        title: 'System 1: Solar Flux Equations',
        tiers: [
          'Target values (Bridge Left): F1=12, F2=10, F3=15 with 4 distinct arrays (1–5). Formulas (Solar Deck Left): F1=2·A1+A2, F2=A2+2·A3, F3=A1+A3+2·A4.',
          'Since A2 must be even (2·A1+A2=12), A1=4,A2=4 is ruled out as duplicate → A1=5, A2=2.',
          'Solution (Solar Deck Left): A1=5, A2=2, A3=4, A4=3.',
        ],
      },
      2: {
        title: 'System 2: 6-Bit Binary Power Bus',
        tiers: [
          'Set the decimal number 45 (Bridge Center) using bit weights 32, 16, 8, 4, 2, 1 on Solar Deck Center.',
          '45 = 32 + 8 + 4 + 1 (so 16 and 2 stay OFF).',
          'Solution (Solar Deck Center): 1 - 0 - 1 - 1 - 0 - 1.',
        ],
      },
      3: {
        title: 'System 3: Radio Beacon & Ship Log',
        tiers: [
          'Count the 4 pulse groups from the radio beacon (Solar Deck Center) and read the check digits in the Ship Log (Bridge Right).',
          'Pulses: 2 (Tank=8), 5 (Shield=4), 1 (Engine=9), 4 (Cooling=3).',
          'Solution (Bridge Right): 8 4 9 3.',
        ],
      },
      4: {
        title: 'System 4: Airlock & Telemetry Stencil',
        tiers: [
          'After System 1, send the Telemetry Stencil through the airlock to the Bridge (Right) and open the Data Vault (System 3).',
          'Rotate the 4×4 stencil to 270°: the 4 visible letters name a neighboring planet.',
          'Solution (Solar Deck Right): M A R S.',
        ],
      },
      5: {
        title: 'System 5: Spectral Cipher (−3)',
        tiers: [
          'Bridge Left displays R-U-E-L-W. After entering MARS, the shift table (−3 back in the alphabet) unlocks on Solar Deck Right.',
          'R→O, U→R, E→B, L→I, W→T.',
          'Solution (Bridge Center): O R B I T.',
        ],
      },
      6: {
        title: 'System 6: 5×5 Orbital Docking',
        tiers: [
          'Bridge Left sees debris & satellite; Solar Deck Left fires the thrusters and knows the order: Start E5 → B4 → A2 → D1 → Goal C3.',
          'From E5 go via D5→D4→C4 to B4, then B3→A3→A2, then via A3→B3→C3→C2→D2 to D1 and back via D2→C2 to C3.',
          'Path: W,N,W,W (B4) → N,W,N (A2) → S,E,E,N,E,N (D1) → S,W,S (C3).',
        ],
      },
      7: {
        title: 'System 7: 7 Battery Cells',
        tiers: [
          'Bus A = 20 kW, Bus B = 24 kW; 11 kW and 9 kW must not be on the same bus.',
          'With 11 kW on Bus A, you still need 9 kW (6 kW + 3 kW).',
          'Valid solution (Solar Deck Right): Bus A = 11, 6, 3 kW (20) · Bus B = 9, 8, 5, 2 kW (24).',
        ],
      },
      8: {
        title: 'System 8: Escape Pod Meta-Code',
        tiers: [
          'Combine ORBIT=41, THRUST=16, and VECTOR=23 using the formula on Solar Deck Center.',
          '41+23=64 · 16×2=32 · 41−16=25.',
          'Solution (Bridge Center): 6 4 3 2 2 5 — then press "LAUNCH POD" in sync!',
        ],
      },
    },
  };
}
