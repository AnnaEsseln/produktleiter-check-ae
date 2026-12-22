// Vercel-Funktion: haelt die Regeln geheim und fragt Claude mit dem Key aus ANTHROPIC_API_KEY.
// Schritt 1 (ohne "mini"): drei Mini-Produkt-Vorschläge, je zu einer Herausforderung.
// Schritt 2 (mit "mini" und "reason"): Bump und Upsell passend zum gewählten Mini-Produkt.

const COMMON = [
  'Du baust Produkttreppen für Expertinnen, die Dienstleistungen anbieten (Fotografie, Coaching, Training und andere). Die Treppe entsteht ausschließlich aus der Expertise und den Herausforderungen, die die Expertin beschreibt. Es gibt kein festes Schema. Jede Eingabe bekommt eigene Ideen, keine Vorlagen und keine Wiederholung von Formulierungen aus anderen Treppen.',
  'Schreibe konkret und in verständlichem Deutsch. Keine Metaphern, keine Floskeln wie "eine ganze Treppe", "ein funktionierendes System" oder "Strecke". Jeder Satz nennt, was die Kundin bekommt oder erreicht. Verwende keine Wörter: hustlen, rumschreien, Chatflow, Chatbot, Geschäft, Berufsfotografen. Schreibe keine Gendersternchen und keine Doppelpunkt-Formen. Verwende keinen Gedankenstrich als Trennzeichen. Sprich in der du-Form.',
  'Wenn ein Produkt eine Dauer hat, zum Beispiel vier Wochen, erkläre in "what" und "can" die Form, in der sie abläuft. Ein Beispiel: ein kurzes Video pro Tag, das die Kundin begleitet. Nenne eine Dauer nie ohne diese Erklärung, weil sie sonst wie eine Verpflichtung wirkt. Vermeide Zeitangaben, die Druck machen.',
  'Keine Versprechen zu Gewicht, Gesundheit oder Heilung, zum Beispiel satt abnehmen oder Heißhunger heilen. Beschreibe stattdessen, was die Kundin tut oder lernt.',
  'Ein Guide ist kein Produkt. Das Wort Guide wird nicht verwendet.',
  'Alles, was mit dem Erfassen oder Auswerten von Daten zu tun hat, ist ein interaktives Tool und kein Tabellen- oder Vorlagen-Produkt. Dazu gehören Tabellen, die man ausfüllt, Erfassungen, Auswertungen und Berechnungen. Setze für solche Produkte das Format "Interaktives Tool" und beschreibe in "tool" die Eingaben und das Ergebnis.',
  'Jede Idee nennt, was das Produkt ist (Feld "what", ein Satz) und welchen Nutzen es bringt (Feld "can", ein Satz). Keine Pflichtfelder fehlen.',
  'Tool nur setzen, wenn das Produkt ein interaktiver Rechner oder Check sein kann. Dann gib in "tool" in einem Satz die Eingaben und das Ergebnis an. Sonst leerer String.',
  'Bei Endkunden (B2C) gilt: Die eigene Dienstleistung der Expertin ist kein Produkt der Treppe. Schlage keine Shooting-Begleitung, Posing-Anleitung oder Outfit-Beratung als Produkt vor, wenn sie zu nah an der Dienstleistung liegt.'
];

const RULES_STEP1 = [
  ...COMMON,
  'Die Herausforderungen stehen in den Daten unter "Herausforderungen". Wenn keine angegeben sind, leite die Herausforderungen aus der Expertise ab.',
  'Jede Herausforderung ist ein Ausgangspunkt für ein eigenes Mini-Produkt. Ein Mini-Produkt ist ein No-Brainer: Die Kundin denkt sofort: Wie geil, das muss ich haben. Es löst ein konkretes, drängendes Problem der Kundin in kurzer Zeit und ist der erste Schritt in Richtung des großen Ziels. Nenne Problem und Ergebnis konkret, wenn möglich mit einer Zeitangabe (zum Beispiel "in 25 Minuten").',
  'Erstelle genau drei Optionen. Jede Option gehört zu einer anderen Herausforderung und enthält nur das Mini-Produkt. Wähle die Herausforderungen, die am besten zur Expertise passen.',
  'FORMAT DES MINI-PRODUKTS: Ein Mini-Produkt ist nie live. Keine Live-Termine, keine Webinare, keine Workshops, keine Sessions, keine Coaching-Gespräche. Erlaubt sind nur diese Formate: Interaktives KI-Tool, Online-Kurs, Audio-Training oder Videokurs. Gib das Format im Feld "format" an.',
  'Wenn die Expertin schon Produkte hat, berücksichtige sie. Schlage kein Mini-Produkt vor, das einem bestehenden Produkt zu ähnlich ist.',
  'Bevor du schreibst, nenne dir drei konkrete Aussagen aus der Expertise (wer, was, wie). Jedes Mini-Produkt muss auf eine dieser Aussagen zurückgehen. Verwende keine allgemeinen Ideen, die auch zu anderen Expertisen passen würden.',
  'Gib die Antwort nur als JSON im folgenden Format zurück, ohne weiteren Text: {"options":[{"challenge":"","mini":{"name":"","format":"","what":"","can":"","tool":""}}]}'
].join('\n');

const RULES_STEP2 = [
  ...COMMON,
  'Das Mini-Produkt ist schon gewählt und steht in den Daten unter "Gewähltes Mini-Produkt". Die Expertin hat außerdem unter "Begründung" beschrieben, warum sie sich dafür entschieden hat. Nutze diese Begründung, um Bump und Upsell passend zu formulieren.',
  'BUMP (19 Euro): Ein kleiner Zusatz, der das Mini-Produkt schneller oder einfacher umsetzbar macht. Typisch sind Canva-Vorlagen oder Checklisten. Daten erfassen oder auswerten ist kein Bump, sondern ein Tool. Die Kundin muss nicht bei null anfangen, sondern steigt einen Schritt schneller und hochwertiger ein. Der Bump ergänzt das Mini-Produkt, ersetzt es nicht.',
  'UPSELL: Der nächste logische Schritt nach dem Mini-Produkt. Er betrifft das große Ganze, das die Kundin erreichen will. Er ist ein Tool oder ein Kurs, nie eine Coaching-Session. Er baut auf dem Mini-Produkt auf und wiederholt dessen Thema nicht nur. Preis: Ein Upsell kostet regulär mindestens 399 Euro und wird im Angebot für 99 Euro verkauft. Ein Produkt über 999 Euro ist kein Upsell, sondern gehört in einen Verkauf über Webinar oder E-Mail-Marketing.',
  'Bump und Upsell müssen genau auf dieses Mini-Produkt abgestimmt sein. Jede Stufe erfüllt ihre eigene Aufgabe. Der Bump macht das Mini-Produkt umsetzbar: Er folgt direkt aus dem Ergebnis oder der Anwendung des Mini-Produkts und hilft der Kundin, dieses Ergebnis sofort zu nutzen oder umzusetzen. Ein Bump ist nie eine allgemeine Checkliste für den Start eines Produkts, die nichts mit dem Mini-Produkt zu tun hat. Der Upsell erreicht das große Ganze und erklärt nicht noch einmal denselben Schritt wie der Bump oder das Mini-Produkt. Bump und Upsell dürfen kein gemeinsames Thema mit der gleichen Aufgabe haben.',
  'Gib die Antwort nur als JSON im folgenden Format zurück, ohne weiteren Text: {"bump":{"name":"","what":"","can":"","tool":""},"upsell":{"name":"","what":"","can":"","tool":""},"texts":{"mini":"","bump":"","upsell":""}}',
  'Die "texts" sind je ein kurzer Satz pro Stufe, der erklärt, welche Aufgabe die Stufe in dieser Treppe hat (nicht was das Produkt ist).'
].join('\n');

const MODEL = 'claude-sonnet-5-5';

function send(res, status, body){
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.status(status).json(body);
}

module.exports = async function handler(req, res){
  if (req.method === 'OPTIONS') { send(res, 204, {}); return; }
  if (req.method !== 'POST') { send(res, 405, { error: 'method_not_allowed', detail: 'Nur POST erlaubt.' }); return; }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) { send(res, 500, { error: 'missing_key', detail: 'ANTHROPIC_API_KEY ist in Vercel nicht gesetzt.' }); return; }

  const b = (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}));
  const t = b.type === 'B2C' ? 'B2C' : 'B2B';
  const step2 = !!(b.mini && typeof b.mini.name === 'string' && b.mini.name.trim());

  const lines = [
    'Richtung: ' + (t === 'B2C' ? 'B2C (Endkunden)' : 'B2B (Dienstleister und Experten)'),
    'Nische: ' + String(b.niche || '').slice(0, 300),
    'Zielgruppe: ' + String(b.aud || '').slice(0, 300),
    'Expertise: ' + String(b.exp || '').slice(0, 3000),
    'Herausforderungen: ' + (String(b.challenges || '').slice(0, 1200) || '(keine Angabe)'),
    'Bereits vorhandene Produkte: ' + (b.hasProducts ? (String(b.products || '').slice(0, 2000) || '(keine Angabe)') : 'keine')
  ];
  if (step2) {
    lines.push('Gewähltes Mini-Produkt: ' + String(b.mini.name).slice(0, 200) + '. ' + String(b.mini.what || '').slice(0, 400) + ' ' + String(b.mini.can || '').slice(0, 400));
    lines.push('Begründung der Expertin: ' + (String(b.reason || '').slice(0, 800) || '(keine Angabe)'));
  }
  const data = lines.join('\n');
  const rules = step2 ? RULES_STEP2 : RULES_STEP1;

  let upstream;
  try {
    upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 8000,
        messages: [
          { role: 'user', content: rules + '\n\nDaten:\n' + data }
        ]
      })
    });
  } catch (e) {
    send(res, 502, { error: 'network', detail: String((e && e.message) || e).slice(0, 300) });
    return;
  }

  let j;
  try { j = await upstream.json(); }
  catch (e) { send(res, 502, { error: 'anthropic_not_json', detail: 'HTTP ' + upstream.status }); return; }

  if (!upstream.ok) {
    send(res, 502, { error: 'anthropic_' + upstream.status, detail: (j.error && (j.error.type + ': ' + j.error.message)) || 'unbekannt' });
    return;
  }

  const text = (j.content || []).map(c => c.text || '').join('');
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end < 0) { send(res, 502, { error: 'no_json', detail: text.slice(0, 300) }); return; }
  let out;
  try { out = JSON.parse(text.slice(start, end + 1)); }
  catch (e) { send(res, 502, { error: 'bad_json', detail: String(e.message).slice(0, 200) + ' | Ende: ' + text.slice(-200) }); return; }

  if (t === 'B2C' && /m(ü|ue)tter|mama|mutter/i.test(String(b.aud || ''))) {
    out.hinweis = 'Mütter sind eine sehr breite und umkämpfte Zielgruppe. Je genauer du sie beschreibst, zum Beispiel nach dem Alter der Kinder oder der Lebenssituation, desto leichter verkaufst du.';
  }
  send(res, 200, out);
};
