# Digitale Visitenkarte: Event wechseln

Die Karte liegt unter https://startklar.juttareichenbach.com/karte (Dateien in `public/karte/`).

Das Event steht an genau einer Stelle: `karte/event.json`.

- `ort`: wie es im Satz heißt, z. B. `"auf dem Immobilienkongress in Augsburg"` oder `"bei der Immobilienmesse in Stuttgart"`
- `wann`: z. B. `"Januar 2027"` (darf leer sein)
- Ohne Event: beide Felder leer (`""`). Dann gibt es eine neutrale Fassung.

Bei jedem Deploy schreibt `karte/event.mjs` daraus
1. den vorausgefüllten WhatsApp-Satz („Hallo Jutta, wir haben uns … kennengelernt.“) in `public/karte/index.html`
2. die Notiz im Kontakt („Kennengelernt …, Januar 2027.“) in `public/karte/jutta-reichenbach.vcf`

Lokal prüfen: `node karte/event.mjs`. QR-Code, Druckkarte und Sperrbildschirm ändern sich nicht.
