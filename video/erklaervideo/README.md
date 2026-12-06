# Erklärvideo Startklar-Check

Etwa 42 Sekunden, 1920 × 1080, gebaut mit [HyperFrames](https://hyperframes.heygen.com) (HTML + GSAP, gerendert als MP4).

| Datei | Wofür |
| --- | --- |
| `index.html` | Das Video: sechs Szenen, Texte, Farben und Animationen |
| `assets/musik.wav` | Hintergrundmusik, lokal mit MusicGen (facebook/musicgen-small) erzeugt |
| `assets/` | Schriften (Outfit, Plus Jakarta Sans, SIL OFL), Logo, GSAP |
| `startklar-erklaervideo.mp4` | Das fertige Video |

## Ändern und neu rendern

Texte stehen direkt in `index.html`. Zeiten der Szenen stehen in `data-start` / `data-duration` und unten im Skript an den Animationen.

```bash
npx hyperframes check      # prüft Lesbarkeit, Kontraste, Timing
npx hyperframes snapshot --at 3,14,26,38   # Einzelbilder ansehen
npx hyperframes render -o startklar-erklaervideo.mp4
```

In Cloud-Sitzungen der Umgebung „Startklar- Check“ ist HyperFrames schon installiert.
