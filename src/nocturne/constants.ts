import { HintSet } from '../game/types';
import { GlyphId } from './types';

// Seal 1 (📯): 5-digit Safe -> 98142
// Letter numbers (top->bottom): DRITTEN (3), EINE (1), SIEBEN (7), NEUN (9)
// Reverse: 9, 7, 1, 3 -> Even positions (2nd & 4th) +1 -> 9, 8, 1, 4
// 5th digit = last digit of sum (9+8+1+4 = 22 -> 2) => 98142
export const NOCTURNE_SAFE_CODE = '98142';

// Seal 2 (🦉): 4-Glyph Ring Lock -> eye, raven, moon, scales
export const GLYPH_ORDER: { id: GlyphId; label: string }[] = [
  { id: 'sun', label: 'Sonne' },
  { id: 'moon', label: 'Mond' },
  { id: 'eye', label: 'Auge' },
  { id: 'snake', label: 'Schlange' },
  { id: 'chalice', label: 'Kelch' },
  { id: 'dagger', label: 'Dolch' },
  { id: 'scales', label: 'Waage' },
  { id: 'raven', label: 'Rabe' },
];

export const NOCTURNE_TARGET_GLYPHS: [GlyphId, GlyphId, GlyphId, GlyphId] = [
  'eye',
  'raven',
  'moon',
  'scales',
];

// Seal 3 (❖): 3x3 XNOR Overlay Matrix
// Card West (S1): 0, 2, 3, 7, 8
export const OVERLAY_WEST: boolean[] = [
  true, false, true,
  true, false, false,
  false, true, true,
];

// Card East (S2): 0, 1, 5, 7
export const OVERLAY_EAST: boolean[] = [
  true, true, false,
  false, false, true,
  false, true, false,
];

// XNOR (both true OR both false -> true): indices 0, 4, 6, 7
export const NOCTURNE_TARGET_MATRIX: boolean[] = OVERLAY_WEST.map(
  (w, i) => w === OVERLAY_EAST[i]
);

// Seal 4 (✒): Full A-Z Caesar Cipher
// Ciphertext on Table East: WGLAYV
// Shift backward by: (7 crows in Eleanor's letter) - (3 false-trail glyphs: dagger, snake, chalice) = 4
// W(-4)=S, G(-4)=C, L(-4)=H, A(-4)=W, Y(-4)=U, V(-4)=R => SCHWUR
export const NOCTURNE_CIPHERTEXT = 'WGLAYV';
export const NOCTURNE_TARGET_WORD = 'SCHWUR';
export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const NOCTURNE_SYNC_ONLINE_MS = 2500;
export const NOCTURNE_SYNC_SOLO_MS = 8000;

// Hints indexed by Seal 1..4 (non-linear: players can choose whichever seal they're stuck on!)
export const NOCTURNE_HINTS: Record<number, HintSet> = {
  1: {
    title: 'Siegel 📯 · Der 5-stellige Safe (West)',
    tiers: [
      'Achtet auf das kleine Posthorn-Symbol (📯): Es verbindet Eleanors Brief (West) mit der Telegramm-Quittung (Ost). Im Brief verstecken sich 4 ausgeschriebene Zahlwörter.',
      'Die 4 Zahlen im Brief sind 3 (dritten), 1 (eine), 7 (sieben) und 9 (neun). Rückwärts gelesen: 9-7-1-3. Erhöht die 2. und 4. Stelle jeweils um +1 → 9-8-1-4. Für die 5. Stelle addiert alle vier und nehmt die letzte Ziffer.',
      'Lösung für das 5-stellige Zahlenschloss (West): 9 - 8 - 1 - 4 - 2.',
    ],
  },
  2: {
    title: 'Siegel 🦉 · Das 4-Glyphen-Schloss (Ost)',
    tiers: [
      'Sucht alle Hinweise mit dem Eulen-Symbol (🦉) – eine Seite liegt auf Tisch Ost, die zweite versteckt sich unter der verschiebbaren Fotografie auf Tisch West! Schaut außerdem genau auf das dekorative Messing-Wappen auf Tisch West.',
      'Nach Ausschluss von Dolch, Schlange, Kelch und Sonne (auf dem Wappen West ist der Mond graviert!) bleiben exakt 4 Symbole: Auge, Rabe, Mond, Waage. Da [Auge, Rabe] Nachbarn sind und Rabe nicht am Rand steht, bleiben nur (1,2) oder (2,3) – bei (2,3) wäre Mond-links-von-Waage ohne Pos. 1 unmöglich!',
      'Lösung für die 4 Glyphen-Ringe (Ost): Auge – Rabe – Mond – Waage.',
    ],
  },
  3: {
    title: 'Siegel ❖ · Die 3×3-Licht-Matrix (West)',
    tiers: [
      'Das Rauten-Symbol (❖) verbindet die Punktekarte auf Tisch West mit der zweiten Punktekarte und der Messing-Regel auf Tisch Ost. Vergleicht alle 9 Felder Position für Position!',
      'Ein Feld muss genau dann leuchten, wenn BEIDE Karten dort einen Punkt haben ODER wenn KEINE der beiden Karten dort einen Punkt hat (oben links: beide ● → AN; Zentrum: beide leer → AN; unten links: beide leer → AN; unten Mitte: beide ● → AN).',
      'Lösung für die 3×3-Matrix (West): Oben-Links (1), Zentrum (5), Unten-Links (7) und Unten-Mitte (8) einschalten – alle anderen AUS.',
    ],
  },
  4: {
    title: 'Siegel ✒ · Die A–Z-Schreibmaschine (Ost)',
    tiers: [
      'Das Feder-Symbol (✒) verbindet das versteckte Chiffre-Blatt unter dem Tagebuch (Ost) mit dem Spiegel-Hinweis und der drehbaren Caesar-Scheibe auf Tisch West. Die Verschiebungszahl ergibt sich aus zwei anderen Dokumenten!',
      'In Eleanors Brief gibt es 7 Krähen; auf der Eulen-Seite werden 3 falsche Fährten genannt (Dolch, Schlange, Kelch). 7 − 3 = 4! Stellt die Caesar-Scheibe auf Tisch West auf „−4“ und entschlüsselt W-G-L-A-Y-V.',
      'Lösung für die A–Z-Schreibmaschine (Ost): S C H W U R.',
    ],
  },
};
