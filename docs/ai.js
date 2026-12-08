// AI sken: pošle fotku receptu do Gemini přes Firebase AI Logic a vrátí předvyplněný formulář ke kontrole.
import { gemini, isAIError } from './sync.js';

const MODEL = 'gemini-4-hydrogen';

const str = { type: 'string' };
const SCHEMA = {
  type: 'object',
  properties: {
    is_recipe: { type: 'boolean' },
    title: str,
    category: { type: 'string', enum: ['ranajky', 'obed', 'vecera', 'svacina', 'pecenie'] },
    servings: { type: 'integer' },
    minutes: { type: 'integer' },
    ingredients: { type: 'array', items: { type: 'object', properties: { amount: { type: 'number' }, unit: str, name: str }, required: ['amount', 'unit', 'name'], additionalProperties: false } },
    steps: { type: 'array', items: str },
    unsure: { type: 'object', properties: { title: str, servings: str, minutes: str, ingredients: str, steps: str }, required: ['title', 'servings', 'minutes', 'ingredients', 'steps'], additionalProperties: false }
  },
  required: ['is_recipe', 'title', 'category', 'servings', 'minutes', 'ingredients', 'steps', 'unsure'],
  additionalProperties: false
};

const PROMPT = `Na fotce je recept (z kuchařky, kartičky, obrazovky nebo ručně psaný). Přepiš ho do struktury.
- Všechno piš česky. Pokud je recept v jiném jazyce (např. slovensky), přelož ho do češtiny.
- category: ranajky, obed, vecera, svacina nebo pecenie (tyto hodnoty piš přesně takto bez diakritiky; koláče, chléb, pečivo a sladké pečení patří do pecenie).
- servings: počet porcí. Pokud není uveden, odhadni ho a napiš to do unsure.servings.
- minutes: celkový čas v minutách. Pokud není uveden, dej 0.
- ingredients: amount je číslo (0, pokud množství chybí, např. "sůl podle chuti"). unit použij krátce: g, kg, ml, l, ks, PL, ČL, hrnek, bal., stroužek, špetka. Pokud jednotka není, u kusů dej "ks", jinak prázdný řetězec. name je samotná surovina, např. "hladká mouka".
- Pevné množství na porci (násobek počtu porcí). Syrové: kuřecí/krůtí prsa 140 g, libové vepřové/hovězí 150 g, bílá ryba (treska, pangasius) 180 g, losos 120 g, vejce 3 ks, tofu 150 g, nízkotučný tvaroh 200 g, rýže 45 g, těstoviny 50 g, brambory 200 g, čočka/cizrna suchá 50 g, zelenina 275 g, olej 1 ČL. Uvařené/upečené: kuřecí 105 g, vepřové/hovězí 110 g, ryba 140 g, losos 95 g, rýže 125 g, těstoviny 120 g, brambory 185 g, čočka/cizrna 130 g, zelenina 200 g, celozrnný chléb 2 krajíce (70 g). Pokud recept uvádí tyto suroviny, použij tyto hodnoty a do názvu připiš „vařená“/„pečená“, je-li uvedena uvařená.
- steps: jednotlivé kroky postupu, každý jedna nebo dvě věty, bez číslování.
- unsure: u každého pole krátce (do 60 znaků) napiš, co bylo nečitelné nebo odhadnuté. Pokud jsi si jistá, nech prázdný řetězec.
- Nevymýšlej suroviny ani kroky, které na fotce nejsou.
- is_recipe dej false, pokud na fotce recept není.`;

const num = v => String(+v.toFixed(2)).replace('.', ',');

export async function scanRecipe(dataUrl, signal) {
  const model = gemini({ model: MODEL, generationConfig: { responseMimeType: 'application/json', responseJsonSchema: SCHEMA, temperature: 0.2 } });
  let res;
  try {
    res = await model.generateContent([{ inlineData: { mimeType: 'image/jpeg', data: dataUrl.split(',')[1] } }, PROMPT], { signal, timeout: 120000 });
  } catch (e) { throw friendly(e, signal); }
  const r = res.response, fin = r.candidates && r.candidates[0] && r.candidates[0].finishReason;
  if (r.promptFeedback && r.promptFeedback.blockReason || fin === 'SAFETY' || fin === 'PROHIBITED_CONTENT') throw new Error('AI tento obrázek odmítla zpracovat. Recept napiš ručně.');
  if (fin === 'MAX_TOKENS') throw new Error('Recept je příliš dlouhý na jeden sken. Zkus vyfotit menší část.');
  let text; try { text = r.text(); } catch { throw new Error('AI vrátila prázdnou odpověď. Zkus to znovu.'); }
  let d; try { d = JSON.parse(text); } catch { throw new Error('AI vrátila nečitelnou odpověď. Zkus to znovu.'); }
  if (!d.is_recipe) throw new Error('Na fotce jsme nenašli recept. Zkus ostřejší fotku celé strany.');
  const u = d.unsure || {}, flags = {};
  for (const [k, f] of [['title', 't'], ['servings', 's'], ['minutes', 'min'], ['ingredients', 'ing'], ['steps', 'st']]) if (u[k] && u[k].trim()) flags[f] = u[k].trim();
  return {
    t: d.title.trim(), c: d.category, s: Math.max(1, d.servings || 4), min: Math.max(0, d.minutes || 0),
    ingText: d.ingredients.map(i => [i.amount > 0 ? num(i.amount) : '', i.amount > 0 ? i.unit : (i.unit === 'ks' ? '' : i.unit), i.name].filter(Boolean).join(' ')).join('\n'),
    stText: d.steps.map(x => x.trim()).filter(Boolean).join('\n'),
    flags
  };
}

function friendly(e, signal) {
  if (signal && signal.aborted || e.name === 'AbortError') { const a = new Error('Zrušeno'); a.name = 'AbortError'; return a; }
  const m = String(e && e.message || '');
  if (!navigator.onLine || (isAIError(e) && e.code === 'fetch-error' && !/\b[45]\d\d\b/.test(m))) return new Error('Sken potřebuje internet. Zkontroluj připojení a zkus to znovu.');
  if (isAIError(e) && e.code === 'api-not-enabled' || /SERVICE_DISABLED|has not been used|firebasevertexai|generativelanguage/i.test(m) && /403|disabled|enable/i.test(m)) return new Error('AI sken ještě není zapnutý ve Firebase (AI Logic). Podívej se do návodu, krok 4.');
  if (/App Check/i.test(m)) return new Error('Firebase blokuje sken přes App Check. Vypni ho pro AI Logic (návod, krok 6 v části Když něco nejde).');
  if (/genai config not found|FAILED_PRECONDITION/i.test(m)) return new Error('AI sken ve Firebase ještě není dokončený (AI Logic → Get started). Podívej se do návodu, krok 4.');
  if (/\b429\b|RESOURCE_EXHAUSTED|quota/i.test(m)) return new Error('Dnešní bezplatný limit skenů je vyčerpaný nebo jich je příliš mnoho najednou. Zkus to za chvíli.');
  if (/\b50[03]\b|overloaded|UNAVAILABLE/i.test(m)) return new Error('AI je teď přetížená. Zkus to za chvíli.');
  if (/\b404\b/.test(m)) return new Error('AI model už není dostupný. Dej mi vědět, vyměním ho.');
  console.warn(e);
  return new Error('Sken se nepodařil (' + (m.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim().slice(-160) || 'neznámá chyba') + '). Zkus to znovu nebo recept napiš ručně.');
}

// AI obrázek k receptu bez fotky (Gemini "Nano Banana" přes Firebase AI Logic; vyžaduje plán Blaze).
const IMG_MODEL = 'gemini-nano-banana-2.1';
export async function genPhoto(rec, signal) {
  const ing = rec.ing.slice(0, 8).map(i => i[2]).filter(Boolean).join(', ');
  const prompt = `Appetizing food photograph of the finished dish "${rec.t}"${ing ? ` (ingredients: ${ing})` : ''}. Natural light, plated on a simple plate, top-down or 45 degree view, clean light background, no text, no people, no watermark.`;
  const model = gemini({ model: IMG_MODEL, generationConfig: { responseModalities: ['IMAGE'] } });
  let res;
  try { res = await model.generateContent(prompt, { signal, timeout: 120000 }); } catch (e) { throw friendly(e, signal); }
  const parts = (res.response.candidates?.[0]?.content?.parts || []).filter(p => p.inlineData);
  if (!parts.length) throw new Error('AI nevrátila žádný obrázek. Zkus to znovu.');
  return `data:${parts[0].inlineData.mimeType || 'image/png'};base64,${parts[0].inlineData.data}`;
}
