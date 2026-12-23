# SEKTOR 07 – Getrennte Leitungen

Ein asymmetrischer **2-Spieler-Online-Escape-Room** im Kaltkrieg-Bunker-Setting (inspiriert von *Enchambered – Alone Together*).

- **Spieler 1 (Leitstand A – Energie & Mechanik):** Kippschalter, analoges Signal-Messgerät, Kabel-Patchfeld, Tresorfach, verschiebbare Notizen.
- **Spieler 2 (Leitstand B – Funk & Diagnose):** Live-Kontrolllampen, Kurzwellen-Funkgerät, Oszilloskop, 3x3-Sicherheitsraster, Kupfer-Codeschloss.

## Spielmodi
1. **Online auf 2 Geräten:** Spieler 1 erstellt einen Raum und teilt den 4-stelligen Code oder Einladungslink (Echtzeit-Sync via WebRTC / PeerJS).
2. **2 Browser-Tabs lokal:** Synchronisiert im selben Browser zusätzlich sofort per `BroadcastChannel`.
3. **Solo-Testmodus:** Alleine spielbar mit Wechsel-Button (`Leitstand A ↔ Leitstand B`).

## Lokal mit Node.js starten
```bash
npm install
npm run dev
```

## Produktions-Build & Deployment auf GitHub Pages
```bash
npm run build
npm run deploy
```
