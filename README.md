# Startklar-Check

Kostenloses Tool (Freebie) von Jutta Reichenbach: „Bist du startklar für deine erste Immobilie?“ Neun Fragen mit Schiebereglern und Antworten zum Antippen. Nach Eingabe der E-Mail-Adresse (Double-Opt-in über Brevo) sieht man das Ergebnis in fünf Bereichen und einen Plan mit den nächsten Schritten. Den Plan gibt es zusätzlich per Mail, und zwar erst nachdem die Anmeldung über den Link in der Bestätigungsmail bestätigt ist. Wer startklar oder fast startklar ist, wird zum Exposé-Check weitergeleitet.

Alternative für alle, die ihre Zahlen nicht online eingeben wollen: oben in der App steht „Lieber auf Papier?“. Dort trägt man nur Vorname und E-Mail ein (Double-Opt-in wie beim Check). Nach der Bestätigung gibt es die Checkliste (2 Seiten PDF) sofort auf der Danke-Seite zum Herunterladen und zusätzlich per Mail. Der Download-Link ist persönlich und gilt ein Jahr. Die PDF liegt nicht öffentlich auf der Seite.

Die Angaben werden im Browser ausgewertet. Gespeichert wird nur, was in Brevo landet: Vorname, E-Mail, gewählte Ziele, Ergebnis. Bis zur Bestätigung liegt das Ergebnis kurz in Netlify Blobs (Speicher „ergebnisse“) und wird nach dem Versand gelöscht, unbestätigte Einträge nach 30 Tagen.

## Exposé-Check (`/expose/`)

Zweites Tool im selben Projekt: Man lädt Screenshots oder das PDF eines Exposés hoch (oder kopiert den Text rein). Links zu ImmoScout24 & Co. kann die App nicht öffnen, die Portale verbieten das automatische Auslesen. Wer nur einen Link einfügt, bekommt eine kurze Anleitung (Screenshots machen oder „Als PDF speichern“) und einen Knopf, der das Inserat öffnet. Die KI (Claude von Anthropic) liest Kaufpreis, Kaltmiete und Hausgeld aus und setzt damit die Regler. Die App rechnet sofort: Kaltmiete minus Bankrate minus nicht umlagefähiges Hausgeld. Ergebnis ist eine Ampel: **Plus**, **Minus** oder **Noch offen** (wenn das nicht umlagefähige Hausgeld nur geschätzt ist). Dazu kommen die typischen Werbesprüche aus dem Exposé mit der Frage, die man stellen sollte.

Nach Eingabe der E-Mail-Adresse (Double-Opt-in wie beim Startklar-Check) gibt es die Rechnung im Detail, die Liste der Unterlagen und eine fertige Anfrage an den Makler, in der App und nach der Bestätigung per Mail.

PDFs werden im Browser in Text umgewandelt (pdf.js liegt in `public/expose/pdfjs/`, nicht auf einem fremden Server). Bei eingescannten PDFs gehen die ersten Seiten als Bilder an die KI. Das Exposé wird nicht gespeichert. Pro Besucher sind 15 Checks am Tag möglich (`EXPOSE_LIMIT`).

**Kosten:** Mit dem Standardmodell Claude Opus 5.5 kostet ein Check grob 3 bis 8 Cent (Screenshots sind teurer als Text). Wer es günstiger will, trägt bei `CLAUDE_MODEL` den Wert `claude-haiku-5-5` ein, dann sind es Bruchteile eines Cents, die KI liest aber unzuverlässiger. Bei Anthropic ein Monatslimit setzen und das automatische Nachladen ausschalten.

## Aufbau

| Datei | Wofür |
| --- | --- |
| `public/index.html` | Die App. Oben im Skript stehen unter `CONFIG` die Links (Kennenlerngespräch, Impressum, Datenschutz, Exposé-Check), darunter unter `T` die internen Grenzwerte. |
| `public/danke.html` | Seite nach dem Bestätigen der Anmeldung (für beide Tools) |
| `public/expose/index.html` | Der Exposé-Check. Oben im Skript stehen unter `CONFIG` die Links, darunter `MIN_PLUS` (ab wie viel Euro Überschuss es grün wird) und die Startwerte der Regler |
| `public/expose/pdfjs/` | pdf.js zum Lesen der PDFs im Browser (Lizenz: Apache 2.0) |
| `netlify/functions/expose-lesen.mjs` | Schickt das Exposé an die KI und gibt die ausgelesenen Zahlen zurück |
| `netlify/lib/expose.mjs` | Gemeinsame Teile des Exposé-Checks: Unterlagen, Makler-Anfrage, Auswertungs-Mail |
| `bestaetigungsmail-expose-brevo.html` | Vorlage für die Bestätigungsmail beim Exposé-Check, als dritte Vorlage in Brevo anlegen |
| `public/og.png`, `public/icon.png` | Vorschaubild für geteilte Links und App-Symbol |
| `netlify/functions/subscribe.mjs` | Trägt die Adresse mit Double-Opt-in in Brevo ein und merkt sich das Ergebnis. Ist die Adresse schon bestätigt in der Liste, geht die Ergebnis-Mail sofort raus |
| `netlify/functions/confirm.mjs` | Wird von der Danke-Seite nach dem Bestätigungsklick aufgerufen und schickt dann die Ergebnis-Mail |
| `netlify/functions/checkliste.mjs` | Liefert die Checkliste über den persönlichen Download-Link aus |
| `netlify/functions/cleanup.mjs` | Löscht täglich unbestätigte Einträge, die älter als 30 Tage sind, und Download-Links nach einem Jahr |
| `netlify/lib/startklar.mjs` | Gemeinsame Teile: Brevo-Aufrufe und die Ergebnis-Mail |
| `bestaetigungsmail-brevo.html` | Vorlage für die Bestätigungsmail, wird in Brevo eingefügt |
| `bestaetigungsmail-checkliste-brevo.html` | Vorlage für die Bestätigungsmail bei der Checkliste, als zweite Vorlage in Brevo anlegen |
| `netlify.toml` | Einstellungen für Netlify |

## Einstellungen in Netlify (Site configuration → Environment variables)

| Variable | Inhalt |
| --- | --- |
| `BREVO_API_KEY` | API-Schlüssel aus Brevo (derselbe wie beim Exposé-Check geht) |
| `BREVO_LIST_ID` | Nummer der Liste „Startklar-Check“ in Brevo |
| `BREVO_DOI_TEMPLATE_ID` | Nummer der Vorlage für die Bestätigungs-Mail |
| `BREVO_DOI_TEMPLATE_ID_CHECKLISTE` | Nummer der Vorlage für die Bestätigungs-Mail zur Checkliste. Fehlt sie, wird die normale Vorlage genommen |
| `BREVO_SENDER_EMAIL` | In Brevo bestätigte Absender-Adresse, z. B. `hallo@juttareichenbach.com` |
| `BREVO_SENDER_NAME` | `Jutta Reichenbach` |
| `SITE_URL` | Adresse der App, z. B. `https://startklar.juttareichenbach.com` |
| `KENNENLERN_LINK` | optional, Link zum Kennenlerngespräch in der Ergebnis-Mail |
| `EXPOSE_CHECK_LINK` | optional, Link zum Exposé-Check in der Ergebnis-Mail. Ohne Eintrag: `SITE_URL` + `/expose/` |
| `ANTHROPIC_API_KEY` | API-Schlüssel aus console.anthropic.com (Name `expose-check`). Ohne ihn liest der Exposé-Check nichts aus, die Regler gehen trotzdem |
| `CLAUDE_MODEL` | optional, Standard `claude-opus-5-5`; günstiger: `claude-haiku-5-5` |
| `EXPOSE_LIMIT` | optional, Checks pro Besucher und Tag, Standard 15 |
| `BREVO_LIST_ID_EXPOSE` | optional, Nummer der Liste „Exposé-Check“. Ohne Eintrag landen alle in der Startklar-Liste |
| `BREVO_DOI_TEMPLATE_ID_EXPOSE` | Nummer der Vorlage für die Bestätigungs-Mail zum Exposé-Check. Fehlt sie, wird die normale Vorlage genommen (dort steht dann „Startklar-Check“) |

In Brevo unter Kontakte → Einstellungen → Kontakt-Attribute vier Attribute vom Typ Text anlegen: `ZIELE`, `STARTKLAR`, `QUELLE` und `EXPOSE`. Dann lässt sich die Liste später nach Zielen, Ergebnis und Herkunft filtern (`QUELLE` ist „Online-Check“, „Checkliste“ oder „Exposé-Check“, `EXPOSE` das Ergebnis des Exposé-Checks). Ohne die Attribute läuft die App trotzdem, gespeichert wird dann nur der Vorname.

Schlüssel gehören nur in diese Netlify-Einstellungen, nie in den Code.

## Vorschau-Modus

`CONFIG.preview: true` in `public/index.html` bzw. `public/expose/index.html` zeigt das Ergebnis ohne Versand an (zum Testen ohne Brevo).
