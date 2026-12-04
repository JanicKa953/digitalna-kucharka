// AI sken: pošle fotku receptu do Gemini cez Firebase AI Logic a vráti predvyplnený formulár na kontrolu.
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

const PROMPT = `Na fotke je recept (z kuchárky, kartičky, obrazovky alebo rukou písaný). Prepíš ho do štruktúry.
- Všetko píš po slovensky. Ak je recept v inom jazyku, prelož ho.
- category: ranajky, obed, vecera, svacina alebo pecenie (koláče, chlieb, pečivo a sladké pečenie patria do pecenie).
- servings: počet porcií. Ak nie je uvedený, odhadni ho a napíš to do unsure.servings.
- minutes: celkový čas v minútach. Ak nie je uvedený, daj 0.
- ingredients: amount je číslo (0, ak množstvo chýba, napr. "soľ podľa chuti"). unit použi krátko: g, kg, ml, l, ks, PL, ČL, šálka, bal., strúčik, štipka. Ak jednotka nie je, pri kusoch daj "ks", inak prázdny reťazec. name je samotná surovina, napr. "hladká múka".
- steps: jednotlivé kroky postupu, každý jedna veta alebo dve, bez číslovania.
- unsure: pri každom poli krátko (do 60 znakov) napíš, čo bolo nečitateľné alebo odhadnuté. Ak si si istá, nechaj prázdny reťazec.
- Neprimýšľaj si suroviny ani kroky, ktoré na fotke nie sú.
- is_recipe daj false, ak na fotke recept nie je.`;

const num = v => String(+v.toFixed(2)).replace('.', ',');

export async function scanRecipe(dataUrl, signal) {
  const model = gemini({ model: MODEL, generationConfig: { responseMimeType: 'application/json', responseJsonSchema: SCHEMA, temperature: 0.2 } });
  let res;
  try {
    res = await model.generateContent([{ inlineData: { mimeType: 'image/jpeg', data: dataUrl.split(',')[1] } }, PROMPT], { signal, timeout: 120000 });
  } catch (e) { throw friendly(e, signal); }
  const r = res.response, fin = r.candidates && r.candidates[0] && r.candidates[0].finishReason;
  if (r.promptFeedback && r.promptFeedback.blockReason || fin === 'SAFETY' || fin === 'PROHIBITED_CONTENT') throw new Error('AI tento obrázok odmietla spracovať. Recept napíš ručne.');
  if (fin === 'MAX_TOKENS') throw new Error('Recept je príliš dlhý na jeden sken. Skús odfotiť menšiu časť.');
  let text; try { text = r.text(); } catch { throw new Error('AI vrátila prázdnu odpoveď. Skús to znova.'); }
  let d; try { d = JSON.parse(text); } catch { throw new Error('AI vrátila nečitateľnú odpoveď. Skús to znova.'); }
  if (!d.is_recipe) throw new Error('Na fotke sme nenašli recept. Skús ostrejšiu fotku celej strany.');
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
  if (signal && signal.aborted || e.name === 'AbortError') { const a = new Error('Zrušené'); a.name = 'AbortError'; return a; }
  const m = String(e && e.message || '');
  if (!navigator.onLine || (isAIError(e) && e.code === 'fetch-error' && !/\b[45]\d\d\b/.test(m))) return new Error('Sken potrebuje internet. Skontroluj pripojenie a skús znova.');
  if (isAIError(e) && e.code === 'api-not-enabled' || /SERVICE_DISABLED|has not been used|firebasevertexai|generativelanguage/i.test(m) && /403|disabled|enable/i.test(m)) return new Error('AI sken ešte nie je zapnutý vo Firebase (AI Logic). Pozri návod, krok 4.');
  if (/App Check/i.test(m)) return new Error('Firebase blokuje sken cez App Check. Vypni ho pre AI Logic (návod, krok 6 v časti Keď niečo nejde).');
  if (/genai config not found|FAILED_PRECONDITION/i.test(m)) return new Error('AI sken vo Firebase ešte nie je dokončený (AI Logic → Get started). Pozri návod, krok 4.');
  if (/\b429\b|RESOURCE_EXHAUSTED|quota/i.test(m)) return new Error('Dnešný bezplatný limit skenov je minutý alebo je ich priveľa naraz. Skús to o chvíľu.');
  if (/\b50[03]\b|overloaded|UNAVAILABLE/i.test(m)) return new Error('AI je teraz preťažená. Skús to o chvíľu.');
  if (/\b404\b/.test(m)) return new Error('AI model už nie je dostupný. Daj mi vedieť, vymením ho.');
  console.warn(e);
  return new Error('Sken sa nepodaril (' + (m.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim().slice(-160) || 'neznáma chyba') + '). Skús to znova alebo recept napíš ručne.');
}
