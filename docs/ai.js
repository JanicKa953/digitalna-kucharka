// AI sken: pošle fotku receptu do Claude API a vráti predvyplnený formulár na kontrolu.
import Anthropic from './vendor/anthropic.js';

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

export async function scanRecipe(apiKey, dataUrl, signal) {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true, maxRetries: 2, timeout: 120000 });
  let res;
  try {
    res = await client.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 8000,
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
      messages: [{ role: 'user', content: [
        { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: dataUrl.split(',')[1] } },
        { type: 'text', text: PROMPT }
      ] }]
    }, { signal });
  } catch (e) { throw friendly(e); }
  if (res.stop_reason === 'refusal') throw new Error('AI tento obrázok odmietla spracovať. Recept napíš ručne.');
  if (res.stop_reason === 'max_tokens') throw new Error('Recept je príliš dlhý na jeden sken. Skús odfotiť menšiu časť.');
  const text = res.content.filter(b => b.type === 'text').map(b => b.text).join('');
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

function friendly(e) {
  if (e instanceof Anthropic.APIUserAbortError) { const a = new Error('Zrušené'); a.name = 'AbortError'; return a; }
  if (e instanceof Anthropic.AuthenticationError) return new Error('AI kľúč nie je platný. Skontroluj ho v Nastaveniach.');
  if (e instanceof Anthropic.PermissionDeniedError) return new Error('Tento AI kľúč nemá povolený prístup. Skontroluj ho v Nastaveniach.');
  if (e instanceof Anthropic.RateLimitError) return new Error('Príliš veľa skenov naraz. Skús to o minútu.');
  if (e instanceof Anthropic.APIConnectionError) return new Error('Sken potrebuje internet. Skontroluj pripojenie a skús znova.');
  if (e instanceof Anthropic.APIError) {
    if (e.status === 529 || e instanceof Anthropic.InternalServerError) return new Error('AI je teraz preťažená. Skús to o chvíľu.');
    if (e.status === 400 && /credit|billing/i.test(e.message)) return new Error('Na účte Anthropic došiel kredit. Dobi ho na console.anthropic.com.');
    if (e.status === 413) return new Error('Fotka je príliš veľká. Skús inú.');
  }
  return new Error('Sken sa nepodaril. Skús to znova alebo recept napíš ručne.');
}
