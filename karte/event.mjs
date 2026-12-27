// Schreibt das Event aus karte/event.json in die digitale Visitenkarte:
// WhatsApp-Vorlage in public/karte/index.html und Notiz in public/karte/jutta-reichenbach.vcf.
// Läuft bei jedem Netlify-Deploy (netlify.toml) und lokal mit: node karte/event.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const { ort = '', wann = '' } = JSON.parse(readFileSync(new URL('karte/event.json', root), 'utf8'));
const hatEvent = ort.trim() !== '';

const waText = hatEvent
  ? `Hallo Jutta, wir haben uns ${ort.trim()} kennengelernt.`
  : 'Hallo Jutta, ich habe gerade deine digitale Visitenkarte gescannt.';
const notiz = (hatEvent ? `Kennengelernt ${ort.trim()}${wann.trim() ? ', ' + wann.trim() : ''}. ` : '')
  + 'Deine erste Wohnung rechnen wir zusammen durch. Instagram @juttareichenbach';

// Seite: nur den text=-Teil des WhatsApp-Links ersetzen
const htmlUrl = new URL('public/karte/index.html', root);
const html = readFileSync(htmlUrl, 'utf8');
const neu = html.replace(/(https:\/\/wa\.me\/\d+\?text=)[^"]*/, (_, a) => a + encodeURIComponent(waText));
if (neu === html && !html.includes(encodeURIComponent(waText))) throw new Error('WhatsApp-Link nicht gefunden');
writeFileSync(htmlUrl, neu);

// Kontakt: NOTE-Zeile (inkl. gefalteter Fortsetzungszeilen) ersetzen
const vcfUrl = new URL('public/karte/jutta-reichenbach.vcf', root);
const vcf = readFileSync(vcfUrl, 'utf8');
const esc = notiz.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;');
const fold = (line) => { // vCard: höchstens 75 Bytes pro Zeile
  const out = []; let cur = '';
  for (const ch of line) {
    const max = out.length ? 74 : 75;
    if (Buffer.byteLength(cur + ch) > max) { out.push(cur); cur = ''; }
    cur += ch;
  }
  out.push(cur);
  return out.join('\r\n ');
};
const vcfNeu = vcf.replace(/NOTE:.*?\r\n(?! )/s, fold('NOTE:' + esc) + '\r\n');
if (!/NOTE:/.test(vcfNeu)) throw new Error('NOTE nicht gefunden');
writeFileSync(vcfUrl, vcfNeu);

console.log(`Visitenkarte: ${hatEvent ? 'Event „' + ort + '“' : 'neutrale Fassung'}`);
