// Exposé-Check: gemeinsame Teile für expose-lesen, subscribe und confirm.
import { esc, brevo, PROOF } from "./startklar.mjs";

// Typische Werbeaussagen im Exposé und die Frage, die du dann stellst (gleiche Liste steht in public/expose/index.html)
export const FLOSKELN = {
  provisionsfrei: { hint: "provisionsfrei", quote: "Provisionsfrei, perfekt!", ask: "Warum? Wie lange ist sie schon inseriert?" },
  rendite: { hint: "eine Rendite wird beworben", quote: "Die Rendite steht doch da.", ask: "Brutto oder netto, und mit der Ist-Miete gerechnet?" },
  renoviert: { hint: "renoviert, saniert oder modernisiert", quote: "Frisch renoviert, super!", ask: "Was sagen die WEG-Protokolle zu Dach, Heizung und Fassade?" },
  vermietet: { hint: "vermietet", quote: "Vermietet, also sicher.", ask: "Wie hoch ist die Miete, und gibt es Rückstände?" },
  lage: { hint: "Top-Lage, zentral, beste Lage", quote: "Top-Lage, total zentral.", ask: "Passt die Miete zu den Vergleichsmieten?" },
  guenstig: { hint: "Schnäppchen, günstig, unter Wert", quote: "So günstig, ein Schnäppchen!", ask: "Wie viel vom Hausgeld ist nicht umlagefähig?" },
};

export const DOCS = [
  ["Hausgeldabrechnung", "Mit Aufteilung umlagefähig und nicht umlagefähig. Daraus kommt die wichtigste Zahl für deine Rechnung."],
  ["WEG-Protokolle der letzten drei Jahre", "Hier steht, ob Dach, Heizung oder Fassade anstehen und eine Sonderumlage droht."],
  ["Mietvertrag", "Zeigt die echte Ist-Miete, den Mietbeginn und ob es Rückstände gibt."],
  ["Wirtschaftsplan und Erhaltungsrücklage", "Wie viel Geld die Gemeinschaft für Reparaturen schon angespart hat."],
];

export function maklerText(fehlt = []) {
  return `Guten Tag,

ich interessiere mich für die Wohnung aus Ihrem Inserat. Bevor wir einen Besichtigungstermin vereinbaren, senden Sie mir bitte:

– die letzte Hausgeldabrechnung mit Aufteilung umlagefähig / nicht umlagefähig
– die Protokolle der Eigentümerversammlungen der letzten drei Jahre
– den aktuellen Mietvertrag
– den Wirtschaftsplan und den Stand der Erhaltungsrücklage
${fehlt.length ? `\nAußerdem fehlen mir im Exposé noch diese Angaben:\n${fehlt.map((f) => `– ${f}`).join("\n")}\n` : ""}
Vielen Dank und freundliche Grüße`;
}

export const AMPEL = {
  good: ["#15253A", "#FAF6EC", "Es bleibt ein Plus"],
  warn: ["#D3DFD1", "#15253A", "Noch offen"],
  bad: ["#EBD3C8", "#15253A", "Es bleibt ein Minus"],
};

const n = (v, max = 1e8) => (typeof v === "number" && isFinite(v) && v >= 0 && v <= max ? v : 0);

export function cleanExpose(x) {
  const ampel = AMPEL[x?.ampel] ? x.ampel : "warn";
  return {
    ampel,
    text: String(x?.text ?? "").slice(0, 600),
    kp: n(x?.kp), km: n(x?.km, 1e5), nu: n(x?.nu, 1e5), hausgeld: n(x?.hausgeld, 1e5),
    fin: n(x?.fin, 200), zins: n(x?.zins, 20), tilg: n(x?.tilg, 20),
    nuKnown: x?.nuKnown === true,
    ort: String(x?.ort ?? "").slice(0, 80),
    fehlt: (Array.isArray(x?.fehlt) ? x.fehlt : []).slice(0, 5).map((s) => String(s ?? "").slice(0, 120)),
  };
}

const eur = (v) => Math.round(v).toLocaleString("de-DE") + " €";
const dec = (v, d) => v.toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d });

export function exposeMail(name, x) {
  const [bg, fg, label] = AMPEL[x.ampel];
  const loan = x.kp * x.fin / 100, rate = loan * (x.zins + x.tilg) / 100 / 12, cf = x.km - rate - x.nu;
  const sign = cf >= 0 ? "+ " : "– ";
  const kennenlern = process.env.KENNENLERN_LINK || "https://www.instagram.com/juttareichenbach/", ctaText = process.env.KENNENLERN_LINK ? "Kennenlerngespräch buchen" : "Schreib mir auf Instagram";
  const row = (a, b, bold) => `<tr><td style="padding:8px 0;border-bottom:1px solid #E3DDCF">${bold ? `<b>${a}</b>` : a}</td><td style="padding:8px 0 8px 10px;border-bottom:1px solid #E3DDCF;text-align:right;white-space:nowrap;font-weight:bold">${b}</td></tr>`;
  const h2 = (t) => `<h2 style="font-family:Outfit,Arial,Helvetica,sans-serif;font-weight:800;font-size:22px;margin:28px 0 8px">${t}</h2>`;
  return `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#FAF6EC;font-family:'Plus Jakarta Sans',Arial,Helvetica,sans-serif;color:#15253A">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
<div style="background:#15253A;border-radius:12px;margin-bottom:20px;padding:18px 24px"><img src="https://startklar.juttareichenbach.com/logo-mail.png" width="240" height="44" alt="Jutta Reichenbach" style="display:block;border:0;width:240px;height:44px"></div>
<h1 style="font-family:Outfit,Arial,Helvetica,sans-serif;font-weight:800;font-size:28px;line-height:1.1;margin:0 0 16px">Dein Exposé-Check${x.ort ? `: ${esc(x.ort)}` : ""}</h1>
<p>Hallo${name ? ` ${esc(name)}` : ""},</p>
<p>hier ist deine Auswertung. Du siehst, was nach Bankrate und Hausgeld übrig bleibt, welche Unterlagen du anforderst und was du dem Makler schreibst.</p>
<div style="background:${bg};color:${fg};border-radius:12px;padding:16px 18px;margin:16px 0">
<div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${x.ampel === "good" ? "#D3DFD1" : fg}">${label}</div>
<div style="font-family:Outfit,Arial,Helvetica,sans-serif;font-size:30px;font-weight:800;margin-top:6px">${sign}${eur(Math.abs(cf))} im Monat</div>
${x.text ? `<p style="margin:8px 0 0;font-size:15px;line-height:1.5;color:${fg}">${esc(x.text)}</p>` : ""}
</div>
${h2("Deine Rechnung")}
<table style="width:100%;border-collapse:collapse;font-size:14px">
${row("Kaufpreis", eur(x.kp))}
${row("Kaltmiete pro Monat", eur(x.km))}
${row(`– Bankrate (${eur(loan)} Darlehen, ${dec(x.zins, 2)} % Zins, ${dec(x.tilg, 1)} % Tilgung)`, `– ${eur(rate)}`)}
${row(`– nicht umlagefähiges Hausgeld${x.nuKnown ? "" : " (geschätzt)"}`, `– ${eur(x.nu)}`)}
${row("Bleibt pro Monat", `${sign}${eur(Math.abs(cf))}`, true)}
${x.km > 0 && x.kp > 0 ? row("Bruttomietrendite (Ist-Miete)", `${dec(x.km * 12 / x.kp * 100, 1)} %`) : ""}
${x.km > 0 && x.kp > 0 ? row("Kaufpreisfaktor", dec(x.kp / (x.km * 12), 1)) : ""}
</table>
${x.nuKnown || x.km - rate < 0 ? "" : `<p style="font-size:14px;color:#56636F">Den nicht umlagefähigen Teil des Hausgelds habe ich geschätzt. Die echte Zahl steht in der Hausgeldabrechnung. Damit es aufgeht, dürfen höchstens ${eur(Math.max(0, x.km - rate))} nicht umlagefähig sein.</p>`}
${h2("Diese Unterlagen forderst du an")}
<p style="font-size:14px">Erst damit weißt du, ob dein Ergebnis stimmt.</p>
<ul style="list-style:none;padding:0;margin:0">${DOCS.map(([t, d]) => `<li style="font-size:14px;margin:0 0 10px;padding-left:24px;text-indent:-24px">&#9744;&nbsp;&nbsp;<b>${t}</b><br><span style="color:#56636F">${d}</span></li>`).join("")}</ul>
${x.fehlt.length ? `<p style="font-size:14px;margin:16px 0 6px"><b>Außerdem fehlt im Exposé:</b></p><ul style="padding-left:20px;font-size:14px;margin:0">${x.fehlt.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
${h2("Deine Anfrage an den Makler")}
<p style="font-size:14px">Zum Kopieren und Abschicken:</p>
<div style="background:#FFFDF8;border:1px solid #E3DDCF;border-radius:12px;padding:14px 16px;font-size:14px;line-height:1.5;white-space:pre-wrap">${esc(maklerText(x.fehlt))}</div>
${h2("Lass uns draufschauen")}
<p style="font-size:14px">Du hast eine Wohnung gefunden, die sich rechnet? Im kostenlosen Kennenlerngespräch schauen wir gemeinsam drauf, bevor du zur Bank gehst. ${PROOF.replace("„Startklar“", "„Exposé“")}</p>
<p style="margin:20px 0"><a href="${esc(kennenlern)}" style="background:#F4C430;color:#15253A;padding:12px 18px;border-radius:12px;text-decoration:none;font-weight:bold">${ctaText}</a></p>
<p>Viele Grüße<br>Jutta</p>
<p style="font-size:11px;color:#56636F">Vereinfachte Ersteinschätzung, ersetzt keine Anlage-, Finanzierungs- oder Steuerberatung. Steuereffekte wie die AfA sind nicht eingerechnet. Jede Bank rechnet anders.</p>
</div></body></html>`;
}

export async function sendExpose(email, name, x) {
  await brevo("/smtp/email", {
    sender: { email: process.env.BREVO_SENDER_EMAIL, name: process.env.BREVO_SENDER_NAME || "Jutta Reichenbach" },
    to: [{ email }],
    subject: x.ort ? `Dein Exposé-Check: ${x.ort}` : "Dein Exposé-Check: Rechnet sich die Wohnung?",
    htmlContent: exposeMail(name, x),
  });
}

export const exposeListId = () => Number(process.env.BREVO_LIST_ID_EXPOSE || process.env.BREVO_LIST_ID);
