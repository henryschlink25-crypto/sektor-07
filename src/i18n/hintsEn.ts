import { ScenarioId } from '../components/Lobby';
import { HintSet } from '../game/types';

export const TOPIC_LABELS_EN: Partial<Record<ScenarioId, string[]>> = {
  nocturne: ['📯 Safe', '🦉 Glyphs', '❖ Matrix', '✒ Cipher'],
  abyss: ['1. Valves', '2. Reactor', '3. Morse', '4. Cardan', '5. Pigpen', '6. Sonar', '7. Trim', '8. Finale'],
  express: ['1. Timetable', '2. Switches', '3. Passengers', '4. Ticket', '5. Telegraph', '6. Track', '7. Boiler', '8. Finale'],
  sternwarte: ['1. Orbits', '2. Optics', '3. Pendulum', '4. Mask', '5. Atbash', '6. Telescope', '7. Weights', '8. Finale'],
  orbital: ['1. Solar', '2. Binary', '3. Beacon', '4. Airlock', '5. Spectrum', '6. Docking', '7. Cells', '8. Finale'],
};

export const HINTS_EN: Record<ScenarioId, Record<number, HintSet>> = {
  sektor07: {
    1: {
      title: 'Phase 1: Emergency Power Matrix',
      tiers: [
        'Read both torn note halves aloud together — they form 3 complete rules. Flip switches live on Desk A to discover which switch controls which lamp on Desk B.',
        'Mapping: I→Yellow (D), II→Blue (B), III→Red (A), IV→Green (C), V→White (E). Warm colors (Red, Yellow) should be ON, cool colors OFF — EXCEPT the Lightning switch (III = Red) is inverted! White is ON because Switch I is UP.',
        'Solution (Player 1): Switch I = ON, II = OFF, III = OFF, IV = OFF, V = ON (1-0-0-0-1), then press "ENGAGE POWER".',
      ],
    },
    2: {
      title: 'Phase 2: Shortwave Radio Tuning',
      tiers: [
        'Player 2 slowly turns the large frequency dial while Player 1 watches the analog signal needle. When the needle hits the green peak zone, Player 1 pulls "LOCK CHANNEL".',
        'There are 3 target frequencies between 100 and 150 MHz: one just below 110, one in the mid-120s, and one just above 140 MHz.',
        'Solution: Target frequencies are 108.5 MHz, 124.0 MHz, and 142.5 MHz. Lock each on Desk A at peak signal.',
      ],
    },
    3: {
      title: 'Phase 3: Cable Patchbay & 3×3 Grid',
      tiers: [
        "Player 2 must describe the 3 oscilloscope symbols accurately — Player 1's handbook has decoy entries with identical Morse patterns! Once Red, Blue, and Yellow are plugged in, a 3×3 grid lights up on Desk B.",
        'Cables 1–3: Red (Triangle with dot) = A2→B4, Blue (Double wave) = A4→B1, Yellow (Cross in circle) = A1→B3. For Green, start at "2" in the 3×3 grid and follow the 4 arrows on Player 1\'s grid note (→ ↓ ↓ ←).',
        'Solution: Red A2→B4, Blue A4→B1, Yellow A1→B3, Green A3→B5.',
      ],
    },
    4: {
      title: 'Phase 4: Punch Cards, Code Lock & Finale',
      tiers: [
        'There are 5 punch cards total — did Player 1 drag aside the yellow sticky note at the bottom-left? And on Desk B, 2 position rules are hidden under a draggable metal plate!',
        'Order from the 4 rules: 1. Key (14), 2. Antenna (07), 3. Gear (29), 4. Eye (42), 5. Bolt (83). Translate each number into a letter using the cipher plaque on Desk B.',
        'Solution: Enter callsign "ANKER" on the copper keypad, pull the lever — then both players press "OPEN HATCH" simultaneously!',
      ],
    },
  },
  chronos: {
    1: {
      title: 'Phase 1: Torn Postcard & Playing Cards',
      tiers: [
        'Read both torn postcard halves sentence by sentence together. Check suits, ranks, and brass digits on the 4 playing cards on Workbench A — and watch the diagnostic lamp on Workbench B after wrong attempts.',
        '1. Ace of Hearts = 6 · 2. Highest black card is Queen of Spades (Q > J) = 8 · 3. Red diamond royal is King of Diamonds = 2 · 4. Remaining card is Jack of Clubs (5), add 3 = 8.',
        'Solution for the 4-digit brass lock on Workbench A: 6 - 8 - 2 - 8.',
      ],
    },
    2: {
      title: 'Phase 2: Astro Clock & Coupled Gears',
      tiers: [
        'Player 2 adjusts the hour and minute hands on the astro clock. Player 1 sees two live gears with red notches: align both notches exactly under the top gold arrows, then pull "ENGAGE BELL".',
        'After each locked bell, gear offsets shift for the next stage. Unlock all 3 bells — each reveals a crucial symbol and order for the labyrinth on Workbench B!',
        'Solution (3 target times): Bell I = 04:30, Bell II = 09:15, Bell III = 02:45.',
      ],
    },
    3: {
      title: 'Phase 3: 4×4 Clockwork Labyrinth',
      tiers: [
        'Player 1 sees their green marker on the 4×4 grid (A1–D4), but no traps. Player 2 sees all traps (X) and seals on the blueprint. Collect the 3 seals in bell order (1. Sun → 2. Moon → 3. Star), then step onto D4 (Goal)!',
        'Traps are on C1, A2, B3, and C3. Go A1 → B1 → B2 (Sun) → C2 → D2 → D1 (Moon), then down the right edge to D4 and along the bottom to A4 → A3 (Star), then back to D4.',
        'Full path: A1 → B1 → B2 (Sun) → C2 → D2 → D1 (Moon) → D2 → D3 → D4 → C4 → B4 → A4 → A3 (Star) → A4 → B4 → C4 → D4 (Goal).',
      ],
    },
    4: {
      title: 'Phase 4: Brass Plaques, Vault Word & Dual Key',
      tiers: [
        'There are 6 brass plaques — check under the draggable "Receipt 1894" on Workbench A (bottom-left) and under the loose "MASTER SIGNATURE" plaque on Workbench B!',
        'Order from the 5 rules: 1. Crown (XVIII), 2. Feather (XXII), 3. Hourglass (IX), 4. Hammer (XIV), 5. Compass (XXXI), 6. Lantern (VII). Translate using the Roman cipher table on Workbench B.',
        'Solution: Enter vault word "GLOCKE" on Workbench B, pull the lever — then both players turn "TURN VAULT KEY" simultaneously!',
      ],
    },
  },
  lab13: {
    1: {
      title: 'Phase 1: Lab Badge & Pneumatic Airlock',
      tiers: [
        'Player 1 inspects the Lab Badge and flips it over ("FLIP"): the back notes it must be checked under UV light! Send the badge through the pneumatic airlock to Chamber B.',
        'Player 2 turns the UV lamp ON, opens the received Lab Badge in the inspector, and sweeps the UV beam across both the FRONT (digits 1 & 2) and the BACK (digits 3 & 4)!',
        'Solution for the Biometric PIN terminal in Chamber A: 7 - 3 - 9 - 4.',
      ],
    },
    2: {
      title: 'Phase 2: Evidence Polaroid & Antidote Synthesis',
      tiers: [
        'After the PIN unlocks, a Polaroid appears in Chamber A. Send it through the airlock to Chamber B! Player 2 inspects both front and back under UV light.',
        'UV clues on the Polaroid compute to: Reagent I = 40 ml, Reagent II = 70 ml, Reagent III = 20 ml (front) and Temperature = 60 °C (back). Player 2 sets 60 °C, Player 1 sets the 3 dispensers!',
        'Solution: Set Chamber B to 60 °C, Chamber A to 40 / 70 / 20 ml, and press "SYNTHESIZE".',
      ],
    },
    3: {
      title: 'Phase 3: Decon Keycard & UV Wall Board',
      tiers: [
        'After synthesis, Player 2 gets the green Decon Keycard — send it BACK through the airlock to Chamber A so Player 1 can insert it! Meanwhile, Player 2 shines the UV lamp over the dark "UV WALL BOARD" on the left of Chamber B.',
        'Under the UV beam, 4 numbered symbols glow on Chamber B\'s wall: 1. DNA, 2. BIOHAZARD, 3. MOLECULE, 4. SHIELD.',
        'Solution: Insert the keycard in Chamber A, enter sequence DNA → BIOHAZARD → MOLECULE → SHIELD, and press "ACTIVATE FILTER".',
      ],
    },
    4: {
      title: 'Phase 4: "PROJECT HELIX" File, Codeword & Finale',
      tiers: [
        'Player 1 receives the "PROJECT HELIX" file (front: 5 symbol-letter pairs; back: Rules 1 & 2). Send it through the airlock to Chamber B for UV Rule 3! Rules 4 & 5 are also hidden in Chamber B under the draggable Lab Checklist (readable with UV!).',
        'Order: 1. Drop (S), 2. Leaf (E), 3. Flame (R), 4. Crystal (U), 5. Capsule (M).',
        'Solution: Enter "SERUM" in Chamber B, confirm — then both players press "OPEN AIRLOCK" simultaneously!',
      ],
    },
  },
  nocturne: {
    1: {
      title: 'Seal 📯 · The 5-Digit Wall Safe (West)',
      tiers: [
        "Follow the small posthorn icon (📯): it links Eleanor's letter (West) with the telegram receipt (East). Four spelled-out number words are hidden in the letter.",
        'The 4 numbers in the letter are 3 (third), 1 (one), 7 (seven), and 9 (nine). Reversed: 9-7-1-3. Add +1 to the 2nd and 4th digits → 9-8-1-4. For the 5th digit, sum all four (22) and take the last digit (2).',
        'Solution for the 5-digit safe (West): 9 - 8 - 1 - 4 - 2.',
      ],
    },
    2: {
      title: 'Seal 🦉 · The 4-Glyph Ring Lock (East)',
      tiers: [
        'Find all clues marked with the owl icon (🦉) — one page sits on Desk East, the second hides under the draggable photo on Desk West! Also inspect the brass family crest on Desk West.',
        'Excluding Dagger, Snake, Chalice, and Sun (the West crest bears the Moon!) leaves exactly 4 glyphs: Eye, Raven, Moon, Scales. Since [Eye, Raven] are adjacent and Raven cannot be on an edge, only (1,2) allows Moon left of Scales!',
        'Solution for the 4 glyph rings (East): Eye – Raven – Moon – Scales.',
      ],
    },
    3: {
      title: 'Seal ❖ · The 3×3 Light Matrix (West)',
      tiers: [
        'The diamond icon (❖) links the dot card on Desk West with the second dot card and brass rule on Desk East. Compare all 9 positions one by one!',
        'A cell must be LIT iff BOTH cards have a dot there OR NEITHER card has a dot there (top-left: both ● → ON; center: both empty → ON; bottom-left: both empty → ON; bottom-center: both ● → ON).',
        'Solution for the 3×3 matrix (West): Turn ON Top-Left (1), Center (5), Bottom-Left (7), and Bottom-Center (8) — all others OFF.',
      ],
    },
    4: {
      title: 'Seal ✒ · The A–Z Typewriter (East)',
      tiers: [
        "The quill icon (✒) connects the hidden cipher sheet under the journal (East) with the mirror clue and rotatable Caesar wheel on Desk West. The shift amount comes from two other documents!",
        "Eleanor's letter mentions 7 crows; the owl page lists 3 false-trail glyphs (Dagger, Snake, Chalice). 7 − 3 = 4! Set the Caesar wheel on Desk West to −4 and decode W-G-L-A-Y-V.",
        'Solution for the A–Z typewriter (East): S C H W U R.',
      ],
    },
  },
  abyss: {
    1: {
      title: 'System 1: Pressure Valves (Bridge V1–V2 ↔ Engine V3–V4)',
      tiers: [
        'Bridge Left shows the 3 target pressures (M1=10, M2=12, M3=15 bar) and controls Valves V1 & V2. Engine Left shows the pipe equations (M1=2·V1+V2, M2=V2+2·V3, M3=V1+V3+2·V4) and controls Valves V3 & V4. All 4 valves must have distinct values (1–5).',
        'For M1 = 2·V1 + V2 = 10 with distinct digits (1–5), V1=3 gives V2=4 (forcing V3=4, duplicate!), so V1=4 and V2=2 is the only path.',
        'Solution: P1 (Bridge Left) sets V1 = 4, V2 = 2; P2 (Engine Left) sets V3 = 5, V4 = 3 and clicks LOCK VALVES.',
      ],
    },
    2: {
      title: 'System 2: Reactor Logic Circuit (Bridge A–C ↔ Engine D–F)',
      tiers: [
        'Bridge Center shows the 4 logic gates (AND, XOR, NOT) and controls switches A, B, C. Engine Center shows live gate outputs and controls switches D, E, F. All 4 outputs Q1–Q4 must equal 1 with exactly 3 switches ON.',
        'Q1 = A AND (NOT B) forces A=1, B=0. Q2 = B XOR C forces C=1. Q4 = (NOT D) AND (NOT F) forces D=0, F=0. Then Q3 = (C AND D) XOR E = 1 forces E=1.',
        'Solution: P1 sets A=ON, B=OFF, C=ON; P2 sets D=OFF, E=ON, F=OFF (1-0-1-0-1-0) and ignites the reactor.',
      ],
    },
    3: {
      title: 'System 3: Morse Hydrophone & Logbook (Engine ↔ Bridge Right)',
      tiers: [
        "Once the reactor is online, the hydrophone (Engine Center) plays 4 Morse letters. Decode them with the Morse chart (Engine Right) and read the knot speeds from the Captain's Logbook (Bridge Right).",
        'The 4 Morse letters are: 1. — • • (D), 2. — • • • (B), 3. • (E), 4. — • — • (C). Look up the knots in entries D, B, E, and C.',
        'Solution for Captain Safe (Bridge Right): D=9, B=7, E=4, C=3 → 9 7 4 3.',
      ],
    },
    4: {
      title: 'System 4: Cardan Stencil & Pneumatic Tube (Engine Right ↔ Bridge Right)',
      tiers: [
        'Solving the Pressure Valves (System 1) unlocks the 4×4 Cardan stencil in Engine Right. Send it via pneumatic tube to Bridge Right! Solving the Safe (System 3) reveals the 4×4 letter table there.',
        'Rotate the Cardan stencil step by step (0°, 90°, 180°, 270°). At 180°, reading top-to-bottom reveals a famous northern port city.',
        'Solution for the A–Z lock (Engine Right): K I E L.',
      ],
    },
    5: {
      title: 'System 5: Pigpen Cipher (Bridge Left ↔ Engine Right → Bridge Center)',
      tiers: [
        'Bridge Left displays 5 geometric Pigpen symbols. Once KIEL (System 4) is solved, the full Pigpen key appears in Engine Right.',
        'Watch closely for the dot inside each glyph (dot = J–R, no dot = A–I): 1. ⊏• (O), 2. ┌• (R), 3. ⊔• (K), 4. ┘ (A), 5. □• (N).',
        'Solution for the A–Z lock (Bridge Center): O R K A N.',
      ],
    },
    6: {
      title: 'System 6: 5×5 Sonar Reef Navigation (Bridge Left ↔ Engine Left)',
      tiers: [
        'Once Reactor (2) & Pigpen (5) are solved, the 5×5 sonar activates. Player 1 sees all red reefs and live sub position; Player 2 steers (N/S/W/E) and knows the buoy order: B2 → E3 → C5 → Goal E1.',
        'From A5 go right first (B5→C5→D5→D4→D3→C3→B3→B2), straight across to E3, down to C5, then back up the right side (D5→D4→D3→E3→E2→E1).',
        'Path: E,E,E,N,N,W,W,N (B2) → S,E,E,E (E3) → W,S,S,W (C5) → E,N,N,E,N,N (Goal E1).',
      ],
    },
    7: {
      title: 'System 7: 7-Module Weight Trim Balance (Bridge Right ↔ Engine Right)',
      tiers: [
        'Bridge Right shows the target trim: Port = 19 t, Starboard = 25 t, and the two heaviest modules (11 t & 9 t) must be on opposite sides.',
        'Place 11 t on Port: you need 8 t more (6 t + 2 t = 8 t!). The remaining 4 modules (9 + 7 + 5 + 4) sum to exactly 25 t on Starboard.',
        'Valid solution (Engine Right): Port = 11 t, 6 t, 2 t (19 t) · Starboard = 9 t, 7 t, 5 t, 4 t (25 t).',
      ],
    },
    8: {
      title: 'System 8: Meta Surface Code & Finale (Bridge Center ↔ Engine Center)',
      tiers: [
        'Once all 7 systems are green, combine the 3 collected fragments (LAT=54 from Safe, LON=18 from KIEL, DEPTH=420 from ORKAN) using the surface formula in Engine Center.',
        'Digits 1–2: LAT + LON = 54 + 18 = 72 · Digits 3–4: DEPTH / 10 = 420 / 10 = 42 · Digits 5–6: LAT − LON = 54 − 18 = 36.',
        'Solution for Surface Terminal (Bridge Center): 7 2 4 2 3 6 — then both press "BLOW BALLAST" simultaneously!',
      ],
    },
  },
  express: {
    1: {
      title: 'System 1: Timetable & Suitcase Safe',
      tiers: [
        'Calculate the arrival time in Belgrade on Sleeper Car Left: Depart Budapest 15:30 + 5h 55m travel + 20m customs delay.',
        '15:30 + 5h 55m = 21:25; + 20m = 21:45. Per the conductor note (P2), subtract 10 minutes.',
        'Solution for Suitcase Safe (Baggage Car Right): 2 1 3 5.',
      ],
    },
    2: {
      title: 'System 2: Track Switches W1–W5',
      tiers: [
        'Sleeper Car Center contains 4 unambiguous rules for the 5 track switches W1–W5 in Baggage Car Left.',
        'W1=R, W2=L (opposite of W1), W4=R, W5=L. To have exactly 3 switches on R, W3 must be R.',
        'Solution (Baggage Car Left): W1=R, W2=L, W3=R, W4=R, W5=L.',
      ],
    },
    3: {
      title: 'System 3: 5-Passenger Manifest (Compartments 1–5)',
      tiers: [
        'Combine the 3 rules on Sleeper Car Right with the 2 conductor notes in Baggage Car Right.',
        'Compartment 1 = Diplomat, Compartment 3 = Doctor. Countess sits next to Doctor but not Diplomat → Compartment 4. Spy is in an even compartment → Compartment 2. Banker takes Compartment 5.',
        'Solution (Sleeper Car Right): 1. Diplomat · 2. Spy · 3. Doctor · 4. Countess · 5. Banker.',
      ],
    },
    4: {
      title: 'System 4: Conductor Punch Ticket & Mail Slot',
      tiers: [
        'Solving the Suitcase Safe (System 1) unlocks the Punch Ticket in Baggage Car Right. Send it via mail slot to Sleeper Car Right, where the 3×5 letter table unlocks after System 3!',
        'Each punched hole marks one letter per column from left to right: Col 1 Row 2 = D, Col 2 Row 1 = A, Col 3 Row 3 = M, Col 4 Row 1 = P, Col 5 Row 2 = F.',
        'Solution (Sleeper Car Center A–Z lock): D A M P F.',
      ],
    },
    5: {
      title: 'System 5: Polybius 5×5 Telegraph',
      tiers: [
        'Once the Track Switches (System 2) are set, Baggage Car Center receives 5 coordinate pairs (Row, Column). Look them up in the 5×5 Polybius chart on Sleeper Car Left.',
        '33 = N, 11 = A, 13 = C, 23 = H, 44 = T.',
        'Solution (Baggage Car Center A–Z lock): N A C H T.',
      ],
    },
    6: {
      title: 'System 6: 5×5 Night Track Navigation',
      tiers: [
        'Once Systems 4 & 5 are solved, Player 1 sees red block signals on Sleeper Car Left while Player 2 steers from A5 through 1. Vienna (B2) → 2. Budapest (E3) → 3. Belgrade (C5) → 4. Istanbul (E1).',
        'Path: E,E,E,N,N,W,W,N (B2) → S,E,E,E (E3) → W,S,S,W (C5) → E,N,N,E,N,N (E1).',
        'Follow the step sequence above on the Loco controls (Baggage Car Left) to reach Istanbul (E1).',
      ],
    },
    7: {
      title: 'System 7: 4-Slider Boiler Equations',
      tiers: [
        'Targets on Sleeper Car Right: K1=13, K2=11, K3=13 with 4 distinct slider levels (1–5). Formulas: K1=2·S1+S2, K2=S2+2·S3, K3=S1+S3+2·S4.',
        'For 2·S1+S2=13, only S1=5, S2=3 (or S1=4, S2=5 → K2=11 gives S3=3, K3=13 gives S4=3 duplicate!) works.',
        'Solution (Baggage Car Left): S1 = 5, S2 = 3, S3 = 4, S4 = 2.',
      ],
    },
    8: {
      title: 'System 8: Meta Emergency Brake Code',
      tiers: [
        'Combine the 3 unlocked fragments (TRAIN=19 from Sys 1, CAR=07 from Sys 3, TRACK=14 from Sys 4) using the formula in Baggage Car Center.',
        'Digits 1–2: 19 + 14 = 33 · Digits 3–4: 07 × 4 = 28 · Digits 5–6: 19 − 07 = 12.',
        'Solution (Sleeper Car Center): 3 3 2 8 1 2 — then both pull "EMERGENCY BRAKE" simultaneously!',
      ],
    },
  },
  sternwarte: {
    1: {
      title: 'System 1: Planetary Orbit Equations',
      tiers: [
        'Targets (Dome Left): R1=9, R2=13, R3=12 with 4 distinct rings (1–5). Formulas (Archive Left): R1=2·P1+P2, R2=P2+2·P3, R3=P1+P3+2·P4.',
        'For 2·P1+P2=9 with distinct values, only P1=2, P2=5 fits.',
        'Solution (Archive Left): P1 = 2, P2 = 5, P3 = 4, P4 = 3.',
      ],
    },
    2: {
      title: 'System 2: Optical Lens Logic L1–L6',
      tiers: [
        'Dome Center shows 4 logic gates for lenses L1–L6 (all 4 outputs = 1 and exactly 3 shutters open).',
        'O1 = (NOT L1) AND L2 → L1=0, L2=1. O3 = L2 AND L5 → L5=1. O4 = L4 AND (NOT L6) → L4=1, L6=0. O2 = L3 XOR L4 → L3=0.',
        'Solution (Archive Center): L1=0, L2=1, L3=0, L4=1, L5=1, L6=0.',
      ],
    },
    3: {
      title: 'System 3: Foucault Pendulum & Star Catalog',
      tiers: [
        'After System 2, play the pendulum pulse sequence in Archive Center and count each of the 4 chime groups.',
        'The 4 pulse counts are 3 – 1 – 4 – 2. Match entries #3, #1, #4, #2 in the Star Catalog (Dome Right).',
        'Solution for Catalog Safe (Dome Right): #3=6, #1=2, #4=8, #2=5 → 6 2 8 5.',
      ],
    },
    4: {
      title: 'System 4: Dumbwaiter Cardan Mask (4×4)',
      tiers: [
        'Send the Star Mask (unlocked by System 1) from Archive Right up the dumbwaiter to Dome Right, where the 4×4 chart unlocks after System 3.',
        'Rotate the mask clockwise once to 90° and read the 4 visible letters top-to-bottom.',
        'Solution (Archive Right A–Z lock): M O N D.',
      ],
    },
    5: {
      title: 'System 5: Atbash Mirror Cipher',
      tiers: [
        'Dome Left shows the engraving P · L · N · V · G. Once MOND (System 4) is solved, the Atbash mirror table (A↔Z, B↔Y, …) opens in Archive Right.',
        'P↔K, L↔O, N↔M, V↔E, G↔T.',
        'Solution (Dome Center A–Z lock): K O M E T.',
      ],
    },
    6: {
      title: 'System 6: 5×5 Telescope Cloud Radar',
      tiers: [
        'Once Systems 2 & 5 are solved, steer from A1 around clouds (Dome Left) through D2 → B4 → E5 → Nebula C3.',
        'Path: E,S,E,E (D2) → S,E,S,S,W,W,W,N (B4) → S,E,E,E (E5) → N,N,W,W (C3).',
        'Enter that step sequence on the Telescope Motors (Archive Left).',
      ],
    },
    7: {
      title: 'System 7: 7 Counterweights Static Balance',
      tiers: [
        'Target (Dome Right): East Arm = 21 kg, West Arm = 25 kg; 11 kg and 8 kg must be on opposite arms.',
        'Put 11 kg on East Arm: you need 10 kg more (6 + 4 = 10 kg!). Remaining weights (9 + 8 + 5 + 3) equal 25 kg on West Arm.',
        'Solution (Archive Right): East = 11, 6, 4 kg (21 kg) · West = 9, 8, 5, 3 kg (25 kg).',
      ],
    },
    8: {
      title: 'System 8: Meta Dome Release Code',
      tiers: [
        'Combine the 3 unlocked fragments (DEG=38 from Sys 1, LIGHT=26 from Sys 3, PARSEC=12 from Sys 4) using the formula in Archive Center.',
        'Digits 1–2: 38 + 26 = 64 · Digits 3–4: 38 − 12 = 26 · Digits 5–6: 26 + 12 = 38.',
        'Solution (Dome Center): 6 4 2 6 3 8 — then both press "OPEN DOME" simultaneously!',
      ],
    },
  },
  orbital: {
    1: {
      title: 'System 1: Solar Flux Equations',
      tiers: [
        'Targets (Bridge Left): F1=12, F2=10, F3=15 with 4 distinct arrays (1–5). Formulas (Solar Deck Left): F1=2·A1+A2, F2=A2+2·A3, F3=A1+A3+2·A4.',
        'Since A2 must be even (2·A1+A2=12), A1=4,A2=4 is eliminated (duplicate) → A1=5, A2=2.',
        'Solution (Solar Deck Left): A1 = 5, A2 = 2, A3 = 4, A4 = 3.',
      ],
    },
    2: {
      title: 'System 2: 6-Bit Binary Power Bus',
      tiers: [
        'Convert decimal 45 (Bridge Center) into 6-bit binary using bit weights 32, 16, 8, 4, 2, 1 on Solar Deck Center.',
        '45 = 32 + 8 + 4 + 1 (so 16 and 2 stay OFF).',
        'Solution (Solar Deck Center): 1 - 0 - 1 - 1 - 0 - 1.',
      ],
    },
    3: {
      title: 'System 3: Radio Beacon & Ship Log',
      tiers: [
        'Once System 2 is active, play the 4 beacon pulse groups on Solar Deck Center and count each group.',
        'The 4 pulse counts are 2 – 5 – 1 – 4. Look up Logs #2, #5, #1, #4 on Bridge Right.',
        'Solution for Data Safe (Bridge Right): #2=8, #5=4, #1=9, #4=3 → 8 4 9 3.',
      ],
    },
    4: {
      title: 'System 4: Airlock Telemetry Stencil (4×4)',
      tiers: [
        'Send the Telemetry Stencil (unlocked by System 1) from Solar Deck Right through the airlock to Bridge Right, where the 4×4 telemetry grid unlocks after System 3.',
        'Rotate the stencil clockwise 3 times to 270° and read the 4 exposed letters top-to-bottom.',
        'Solution (Solar Deck Right A–Z lock): M A R S.',
      ],
    },
    5: {
      title: 'System 5: Caesar −3 Spectral Cipher',
      tiers: [
        'Bridge Left shows the spectral signal R · U · E · L · W. Once MARS (System 4) is solved, the −3 shift table opens on Solar Deck Right.',
        'Shift each letter back 3 places: R→O, U→R, E→B, L→I, W→T.',
        'Solution (Bridge Center A–Z lock): O R B I T.',
      ],
    },
    6: {
      title: 'System 6: 5×5 Debris Field Docking',
      tiers: [
        'Once Systems 2 & 5 are solved, steer from E5 around debris (Bridge Left) through B4 → A2 → D1 → Port C3.',
        'Path: W,N,W,W (B4) → N,W,N (A2) → S,E,E,N,E,N (D1) → S,W,S (C3).',
        'Use the thrusters on Solar Deck Left to follow that exact route.',
      ],
    },
    7: {
      title: 'System 7: 7 Battery Cells Load Balance',
      tiers: [
        'Target (Bridge Right): Bus A = 20 kW, Bus B = 24 kW; 11 kW and 9 kW must not share the same bus.',
        'Put 11 kW on Bus A: you need 9 kW more (6 + 3 = 9 kW!). Remaining cells (9 + 8 + 5 + 2) equal 24 kW on Bus B.',
        'Solution (Solar Deck Right): Bus A = 11, 6, 3 kW (20 kW) · Bus B = 9, 8, 5, 2 kW (24 kW).',
      ],
    },
    8: {
      title: 'System 8: Meta Escape Pod Code',
      tiers: [
        'Combine the 3 unlocked fragments (ORBIT=41 from Sys 1, THRUST=16 from Sys 3, VECTOR=23 from Sys 4) using the formula on Solar Deck Center.',
        'Digits 1–2: 41 + 23 = 64 · Digits 3–4: 16 × 2 = 32 · Digits 5–6: 41 − 16 = 25.',
        'Solution (Bridge Center): 6 4 3 2 2 5 — then both press "LAUNCH POD" simultaneously!',
      ],
    },
  },
};
