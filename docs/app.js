// Digitální kuchařka: appka běží v prohlížeči. Bez společné sbírky jsou data v IndexedDB zařízení,
// po přihlášení se recepty a nákupní seznam synchronizují přes Firebase (sync.js).
import { SAMPLES } from './samples.js';
import * as sync from './sync.js';

/* ---------- úložiště (IndexedDB) ---------- */
const DB_NAME = 'kucharka', STORE = 'kv';
let dbp;
function db() {
  dbp ??= new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function get(key, fallback) {
  const d = await db();
  return new Promise(res => {
    const r = d.transaction(STORE).objectStore(STORE).get(key);
    r.onsuccess = () => res(r.result ?? fallback);
    r.onerror = () => res(fallback);
  });
}
async function put(key, val) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(STORE, 'readwrite');
    t.objectStore(STORE).put(val, key);
    t.oncomplete = res; t.onerror = () => rej(t.error);
  });
}
let saveTimer;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    put('settings', settings).catch(storeErr);
    if (cloud.user) return pushCloud();
    put('recipes', R).catch(storeErr); put('shop', shop).catch(storeErr);
  }, 150);
}
function storeErr() { toast('Nepodařilo se uložit. Je v zařízení dost místa?'); }

/* ---------- ikony ---------- */
const G = {
  ranajky: '<path d="M4 9h12v4.5a5.5 5.5 0 01-5.5 5.5h-1A5.5 5.5 0 014 13.5z"/><path d="M16 10.5h1.2a2.6 2.6 0 010 5.2H16M8 3.5v3M12 3.5v3"/>',
  obed: '<path d="M3 11h18a9 9 0 01-18 0z"/><path d="M8.5 7.5c0-1.4 1-1.8 1-3.2M13.5 7.5c0-1.4 1-1.8 1-3.2"/>',
  vecera: '<circle cx="13" cy="12.5" r="7"/><circle cx="13" cy="12.5" r="3.5"/><path d="M3 4v4.5a1.5 1.5 0 003 0V4M4.5 9.5V21"/>',
  svacina: '<path d="M12 7.5c-1.6-1-5.2-1.4-6.6 1.6S5.2 17.2 8 19.6c1.5 1.2 2.7.4 4 .4s2.5.8 4-.4c2.8-2.4 3.9-7.5 2.6-10.5S13.6 6.5 12 7.5z"/><path d="M12 7.5c0-2 1-3.5 3-4"/>',
  pecenie: '<path d="M5 13h14l-1.6 7.5H6.6z"/><path d="M4.5 13a7.5 6.5 0 0115 0"/><path d="M12 4v2.5"/>'
};
const CATS = [['ranajky', 'Snídaně'], ['obed', 'Oběd'], ['vecera', 'Večeře'], ['svacina', 'Svačina'], ['pecenie', 'Pečení']];
const CN = Object.fromEntries(CATS);
const I = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  heart: '<path d="M12 20s-7.5-4.6-9.2-9.3C1.7 7.4 4 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.9 1.3-1.8 2.9-2.9 4.9-2.9 3.1 0 5.4 2.9 4.3 6.2C19.5 15.4 12 20 12 20z"/>',
  book: '<path d="M4 4.5A1.5 1.5 0 015.5 3H20v15H5.5A1.5 1.5 0 004 19.5zM4 19.5A1.5 1.5 0 005.5 21H20"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  scale: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0z"/>',
  cart: '<path d="M3 4h2l2.4 11.2a1 1 0 001 .8h9.2a1 1 0 001-.8L20 8H6.2"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',
  cartplus: '<path d="M3 4h2l2.4 11.2a1 1 0 001 .8h9.2a1 1 0 001-.8L20 8H6.2"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/><path d="M13 3.5v5M10.5 6h5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13.5" r="3.8"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5L5 20"/>',
  pen: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19z"/><path d="M14.5 6.5l3 3"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v4.5M12 17.5v.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>',
  trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', upload: '<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const gl = c => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${G[c] || G.obed}</svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

/* ---------- stav ---------- */
let R = [], shop = [], settings = { apiKey: '' };
const cloud = { on: sync.enabled(), user: null, ready: false, shared: {}, synced: new Map(), shopJson: '[]', merging: false };
const st = { view: 'recepty', id: null, cat: null, q: '', serv: {}, done: {}, cookIx: 0, form: null, scanned: false, img: null };
const byId = id => R.find(r => r.id === id);
const VERSION = '2026-12-19.1';
addEventListener('error', e => toast('Chyba appky: ' + (e.message || 'neznámá'), null, 9000));
addEventListener('unhandledrejection', e => toast('Chyba appky: ' + (e.reason && e.reason.message || e.reason || 'neznámá'), null, 9000));
const desk = () => matchMedia('(min-width:960px)').matches;
const pl = (n, a, b, c) => n === 1 ? a : n >= 2 && n <= 4 ? b : c;
const portions = n => pl(n, 'porce', 'porce', 'porcí');
const COUNT = ['ks', 'bal.', 'strúčik', 'strúčiky', 'strúčikov', 'plátok', 'plátky', 'stroužek', 'stroužky', 'stroužků', 'plátek'];
const fmt = x => { if (x == null) return ''; const v = x >= 10 ? Math.round(x) : Math.round(x * 4) / 4; const w = Math.floor(v), f = v - w, fr = { .25: '¼', .5: '½', .75: '¾' }[f]; return fr ? (w ? w + ' ' : '') + fr : String(v).replace('.', ','); };
// Gramáže na porci. Řádek = [klíč, název, regex (bez diakritiky), syrové, uvařené/upečené, jednotka, upravitelné].
// Uvařené/upečené se počítá z poměru výchozích hodnot, takže po změně syrové gramáže se přepočte samo.
const ROWS = [
  ['Bílkovina (vyber 1)'],
  ['kure', 'Kuřecí/krůtí prsa', /kurec|kure\b|kurac|kura\b|krut|morcac/, 140, 105, 'g'],
  ['maso', 'Libové vepřové/hovězí', /\bmaso|veprov|bravcov|hovez|hovad|mlet|steak|rizek|kotlet/, 150, 110, 'g'],
  ['ryba', 'Bílá ryba (treska, pangasius)', /\bryb|treska|tresk|pangas|filet|tilapi|pstruh|makrel/, 180, 140, 'g'],
  ['losos', 'Losos', /losos|salmon/, 120, 95, 'g'],
  ['vejce', 'Vejce', /vejce|vejc|vajce|vajc|vajick/, 3, 3, 'ks'],
  ['tofu', 'Tofu', /tofu/, 150, 150, 'g'],
  ['tvaroh', 'Tvaroh nízkotučný', /tvaroh/, 200, 0, 'g'],
  ['Příloha (vyber 1)'],
  ['ryze', 'Rýže', /\bryz|\brys\b/, 45, 125, 'g'],
  ['testo', 'Těstoviny', /testovin|cestovin|spagety|spaghetti|penne|fusilli|makarony|nudle|farfalle|tagliatelle|rigatoni/, 50, 120, 'g'],
  ['bramb', 'Brambory', /brambor|zemiak/, 200, 185, 'g'],
  ['cocka', 'Čočka/cizrna (suchá)', /cocka|cocky|cocku|sosovic|cicer|cizrn/, 50, 130, 'g'],
  ['chleb', 'Celozrnný chléb', /chleb|chlieb/, 0, 70, 'g', 0],
  ['Zelenina a tuk'],
  ['zelen', 'Zelenina', /zelenin|brokol|karfiol|kvetak|mrkev|mrkva|cuket|spenat|fazolk|kapust|lilek|patison/, 275, 200, 'g'],
  ['olej', 'Tuk (olej)', /\bolej|olivov/, 1, 0, 'ČL', 0]
].map(r => r.length === 1 ? r : { k: r[0], n: r[1], re: r[2], raw: r[3], cook: r[4], u: r[5], edit: r[6] !== 0 });
// Upravené gramáže: po přihlášení ve společné sbírce (lists/settings), jinak jen v zařízení.
const rawMap = () => (cloud.user ? cloud.shared.raw : settings.raw) || {};
const setRaw = map => {
  if (cloud.user) { cloud.shared = { ...cloud.shared, raw: map }; clearTimeout(setRaw.h); setRaw.h = setTimeout(() => sync.putShared({ raw: map }).catch(cloudErr), 400); }
  else { settings.raw = map; save(); }
};
const rawOf = r => { const v = rawMap()[r.k]; return v > 0 ? v : r.raw; };
const cookOf = r => !r.raw || !r.cook ? r.cook : r.u === 'ks' ? rawOf(r) : Math.round(rawOf(r) * r.cook / r.raw / 5) * 5;
const perList = () => {
  const l = ROWS.filter(r => !Array.isArray(r)).map(r => [r.re, rawOf(r), cookOf(r), r.u]);
  const chl = l.find(p => p[0].test('chleb'));
  l.splice(l.indexOf(chl) + 1, 0, [chl[0], 0, 2, 'krajec']);
  const ls = l.find(p => p[0].test('losos')); l.splice(l.indexOf(ls), 1); l.unshift(ls); // losos má přednost před „filet“
  return l;
};
const COOKED = /uvaren|\bvaren|upecen|\bpecen|grilovan|opecen|smazen|konzerv|sterilov|plechovk/;
const perPortion = i => {
  const u = String(i[1]).toLowerCase(); if (i[0] == null) return null;
  const n = String(i[2]).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), cooked = COOKED.test(n);
  const per = perList(), pick = unit => per.find(p => p[0].test(n) && p[3] === unit && (cooked ? p[2] : p[1]));
  let m;
  if ((u === 'g' || u === 'kg') && (m = pick('g'))) return [cooked ? m[2] : m[1], 'g'];
  if (u === 'ks' && (m = pick('ks'))) return [cooked ? m[2] : m[1], 'ks'];
  if (/^(krajec|krajce|krajíc|krajic|krajíce|plátek|platek|plátky)$/.test(u) && (m = pick('krajec'))) return [cooked ? m[2] : m[1], i[1]];
  if (/^(čl|cl|lžička|lzicka)$/.test(u) && (m = pick('ČL'))) return [m[1], i[1]];
  return null;
};
const qty = (r, i) => { const s = st.serv[r.id] || r.s; if (i[0] == null) return ''; const pp = perPortion(i); let v = pp ? pp[0] * s : i[0] * s / r.s; const u = pp ? pp[1] : i[1]; if (COUNT.includes(i[1])) v = Math.max(.5, Math.round(v * 2) / 2); return `${fmt(v)} ${u}`.trim(); };
const slug = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'recept';
const newId = t => slug(t) + '-' + Date.now().toString(36);

/* ---------- hlášení ---------- */
function toast(t, undo, ms) {
  const e = $('#toast');
  e.innerHTML = ic('check') + `<span>${esc(t)}</span>` + (undo ? '<button class="undo">Zpět</button>' : '');
  e.classList.add('on'); e.classList.toggle('act', !!undo);
  if (undo) e.querySelector('.undo').onclick = () => { undo(); e.classList.remove('on', 'act'); };
  clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove('on', 'act'), ms || (undo ? 4500 : 2800));
}

/* ---------- fotky ---------- */
function readImage(file, maxSide, quality) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Fotku se nepodařilo načíst.')); };
    img.src = url;
  });
}
function pickImage(capture) {
  return new Promise(res => {
    // Pole musí být ve stránce: iPhone jinak někdy zahodí vybranou fotku a nic se nestane.
    document.querySelectorAll('input.picker').forEach(x => x.remove());
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*'; inp.className = 'picker';
    inp.style.cssText = 'position:fixed;left:-9999px;width:1px;height:1px;opacity:0';
    if (capture) inp.setAttribute('capture', 'environment');
    const done = f => { inp.remove(); res(f); };
    inp.addEventListener('change', () => done(inp.files[0] || null));
    inp.addEventListener('cancel', () => done(null));
    document.body.append(inp);
    inp.click();
  });
}

/* ---------- navigace ---------- */
const brand = `<div class="brand"><svg class="i" viewBox="0 0 24 24"><path d="M4 11h16v2a7 7 0 01-7 7h-2a7 7 0 01-7-7z"/><path d="M2 11h20M9 7.5c0-1.2.8-1.6.8-2.8M13 7.5c0-1.2.8-1.6.8-2.8"/></svg>Kuchařka</div>`;
function navLinks() {
  const v = st.view, editing = st.form && st.form.id;
  const cur = x => {
    const on = v === x || (x === 'recepty' && v === 'recept') || (x === 'pridat' && (v === 'form' || v === 'scan') && !editing) || (x === 'recepty' && v === 'form' && editing);
    return on && !(x === 'recepty' && st.cat && desk()) ? 'aria-current="page"' : '';
  };
  $('#top').innerHTML = brand + `<a class="iconbtn" href="#nastavenia" aria-label="Nastavení" ${cur('nastavenia')}>${ic('gear')}</a>`;
  $('#tabs').innerHTML = `<a class="tab" href="#recepty" ${cur('recepty')}>${ic('book')}Recepty</a><a class="tab" href="#oblubene" ${cur('oblubene')}>${ic('heart')}Oblíbené</a><a class="tab add" href="#pridat" ${cur('pridat')}><span class="plus">${ic('plus')}</span>Přidat</a><a class="tab" href="#nakup" ${cur('nakup')}>${ic('cart')}Nákup</a>`;
  $('#rail').innerHTML = brand + `<a href="#recepty" ${cur('recepty')}>${ic('book')}Všechny recepty</a><a href="#oblubene" ${cur('oblubene')}>${ic('heart')}Oblíbené</a><a href="#nakup" ${cur('nakup')}>${ic('cart')}Nákupní seznam<span class="n num">${shop.length || ''}</span></a><a href="#gramaze" ${cur('gramaze')}>${ic('scale')}Gramáže na porci</a>
<div class="sep">Podle jídla</div>${CATS.map(([k, n]) => `<button class="cat" data-cat="${k}" aria-pressed="${st.cat === k}">${gl(k)}${n}<span class="n num">${R.filter(r => r.c === k).length || ''}</span></button>`).join('')}
<a href="#nastavenia" class="settings" ${cur('nastavenia')}>${ic('gear')}Nastavení</a>
<a class="addbtn" href="#pridat">${ic('plus')}Přidat recept</a>`;
}

/* ---------- obrazovky ---------- */
const cover = r => r.photo ? `<img src="${r.photo}" alt="">` : gl(r.c);

function libView(favOnly) {
  const q = st.q.trim().toLowerCase();
  const list = R.filter(r => (!favOnly || r.fav) && (!st.cat || r.c === st.cat) && (!q || r.t.toLowerCase().includes(q) || r.ing.some(i => String(i[2]).toLowerCase().includes(q))));
  const title = favOnly ? 'Oblíbené' : st.cat ? CN[st.cat] : 'Všechny recepty';
  const sel = desk() && st.id;
  let body;
  if (!R.length && !favOnly && cloud.on && !cloud.user) body = `<div class="empty">${gl('obed')}<b>Společná sbírka</b>Přihlas se a uvidíš všechny vaše společné recepty.<p class="row-btns"><a class="btn pri" href="#nastavenia">Přihlásit se</a></p></div>`;
  else if (!R.length && !favOnly && cloud.user && !cloud.ready) body = `<div class="empty">${gl('obed')}<b>Načítám recepty…</b></div>`;
  else if (!R.length && !favOnly) body = `<div class="empty">${gl('obed')}<b>Zatím tu nejsou žádné recepty</b>Přidej první recept fotkou nebo ručně.<p class="row-btns"><a class="btn pri" href="#pridat">${ic('plus')}Přidat recept</a><button class="btn" id="loadSamples">Načíst ukázkové recepty</button></p></div>`;
  else if (!list.length) body = `<div class="empty">${gl(st.cat || 'vecera')}<b>${favOnly && !st.cat && !q ? 'Zatím nic oblíbeného' : 'Nic jsme nenašli'}</b>${favOnly && !st.cat && !q ? 'Srdíčkem v receptu si ho uložíš sem.' : 'Zkus jiné slovo nebo zruš filtr.'}${st.cat || st.q ? `<p><button class="btn" id="clear">Zrušit filtr</button></p>` : ''}</div>`;
  else body = `<ul class="rows">${list.map(r => `<li><a class="row" href="#recept-${r.id}" ${sel === r.id ? 'aria-current="true"' : ''}><span class="cover c-${r.c}${r.photo ? ' ph' : ''}">${cover(r)}</span><span class="txt"><h3>${esc(r.t)}</h3><span class="meta"><span>${gl(r.c)}${CN[r.c] || ''}</span>${r.min ? `<span>${ic('clock')}<span class="num">${r.min} min</span></span>` : ''}</span></span>${r.fav ? `<span class="fav" aria-label="Oblíbený">${ic('heart')}</span>` : ''}</a><button type="button" class="rowdel" data-del="${r.id}" aria-label="Smazat recept: ${esc(r.t)}">${ic('trash')}</button></li>`).join('')}</ul>`;
  return `<div class="pad"><label class="search">${ic('search')}<input id="q" type="search" placeholder="Hledat recept nebo surovinu" value="${esc(st.q)}" autocomplete="off"></label>
<div class="chips" role="group" aria-label="Filtrovat podle jídla">${CATS.map(([k, n]) => `<button class="chip" data-cat="${k}" aria-pressed="${st.cat === k}">${gl(k)}${n}</button>`).join('')}</div>
<div class="listhead"><h1>${title}</h1><span class="count num">${list.length} ${pl(list.length, 'recept', 'recepty', 'receptů')}</span></div>${body}</div>`;
}

function recipeView(r) {
  const s = st.serv[r.id] || r.s, done = st.done[r.id] || {};
  return `<article class="detail"><div class="hero c-${r.c}${r.photo ? ' ph' : ''}">${cover(r)}<button class="phbtn" id="photoBtn">${ic('camera')}${r.photo ? 'Změnit fotku' : 'Přidat fotku'}</button>${desk() ? '' : `<a class="iconbtn back" href="#recepty" aria-label="Zpět na recepty">${ic('back')}</a>`}</div>
<div class="dhead"><h1>${esc(r.t)}</h1><span class="catline"><span>${gl(r.c)}${CN[r.c] || ''}</span>${r.min ? `<span>${ic('clock')}<span class="num">${r.min} min</span></span>` : ''}</span>
<div class="actions">${r.st.length ? `<button class="btn pri cookgo" id="cookBtn">${ic('play')}Začít vařit</button>` : ''}<button class="btn favbtn" id="favBtn" aria-pressed="${!!r.fav}">${ic('heart')}${r.fav ? 'Oblíbený' : 'Oblíbit'}</button><button class="btn" id="editBtn">${ic('pen')}Upravit</button></div></div>
<div class="dbody"><section><h2>Suroviny<span class="stepper" role="group" aria-label="Počet porcí"><button id="sMinus" aria-label="Méně porcí">${ic('minus')}</button><output class="num">${s} ${portions(s)}</output><button id="sPlus" aria-label="Více porcí">${ic('plus')}</button></span></h2>
<ul class="ing">${r.ing.map((i, k) => { const on = shop.some(x => x.n === i[2] && x.from === r.t); return `<li class="${done[k] ? 'done' : ''}"><input type="checkbox" id="i${k}" data-k="${k}" ${done[k] ? 'checked' : ''} aria-label="Mám ${esc(i[2])}"><label class="q" for="i${k}">${esc(qty(r, i))}</label><label class="n" for="i${k}">${esc(i[2])}</label><button class="addi" data-k="${k}" aria-pressed="${on}" aria-label="${on ? 'Odebrat z nákupu' : 'Přidat do nákupu'}: ${esc(i[2])}">${ic(on ? 'check' : 'cartplus')}</button></li>`; }).join('')}</ul>
<p class="hint">Košíkem přidáš surovinu do nákupního seznamu. Zaškrtni, co už doma máš.</p>${s !== r.s ? `<p class="hint">Původní recept je na ${r.s} ${portions(r.s)}. Množství jsou přepočítaná.</p>` : ''}</section>
<section><h2>Postup</h2>${r.st.length ? `<ol class="steps">${r.st.map(x => `<li><span>${esc(x)}</span></li>`).join('')}</ol>` : '<p class="hint">Postup zatím chybí. Doplníš ho přes Upravit.</p>'}</section></div></article>`;
}

function addView() {
  return `<div class="pad"><div class="listhead"><h1>Přidat recept</h1></div>
<div class="choose"><button class="bigopt scan" id="scanCam"><span class="ic">${ic('camera')}</span><span><b>Vyfotit recept</b><span>Kuchařka, kartička nebo obrazovka. AI přečte název, suroviny i postup a ty to zkontroluješ.</span></span></button>
<button class="bigopt" id="scanFile"><span class="ic">${ic('image')}</span><span><b>Vybrat fotku nebo screenshot</b><span>Z galerie nebo ze souborů. Funguje stejně jako vyfocení.</span></span></button>
<button class="bigopt" id="manual"><span class="ic">${ic('pen')}</span><span><b>Napsat ručně</b><span>Název, kategorie, suroviny a postup.</span></span></button></div>
${cloud.on ? '' : `<div class="note" style="margin-top:16px">${ic('alert')}<span>AI sken funguje po zapnutí společné sbírky. Ruční přidání funguje hned.</span></div>`}</div>`;
}

function formView(d, scanned) {
  const f = d.flags || {};
  const fl = k => f[k] ? `<span class="flag">${ic('alert')}${esc(f[k])}</span>` : '';
  return `<div class="pad"><div class="listhead"><h1>${scanned ? 'Zkontroluj sken' : d.id ? 'Upravit recept' : 'Nový recept'}</h1></div>
${scanned ? `<div class="srcrow"><button type="button" class="src" id="srcBtn">${st.img ? `<img src="${st.img}" alt="Vyfocený recept">` : ''}<span>Původní fotka</span></button><div class="note">${ic('alert')}<span>AI přečetla recept z fotky. Porovnej ho s fotkou, hlavně žlutá pole, a oprav, co je třeba. Nic se neuloží bez tebe.</span></div></div>` : ''}
<form class="rf" id="rf" novalidate><div class="fld ${f.t ? 'check' : ''}"><label for="fT">Název</label><input id="fT" required value="${esc(d.t || '')}" placeholder="Např. Česneková polévka" autocomplete="off">${fl('t')}<span class="err" id="errT" hidden>Recept potřebuje název.</span></div>
<div class="fld"><span class="lb">Kategorie</span><div class="catpick" role="radiogroup">${CATS.map(([k, n]) => `<button type="button" class="chip" role="radio" data-pick="${k}" aria-checked="${d.c === k}" aria-pressed="${d.c === k}">${gl(k)}${n}</button>`).join('')}</div></div>
<div class="two"><div class="fld ${f.s ? 'check' : ''}"><label for="fS">Porce</label><input id="fS" type="number" inputmode="numeric" min="1" value="${d.s || 4}">${fl('s')}</div><div class="fld ${f.min ? 'check' : ''}"><label for="fM">Čas (min)</label><input id="fM" type="number" inputmode="numeric" min="1" value="${d.min || ''}">${fl('min')}</div></div>
<div class="fld ${f.ing ? 'check' : ''}"><label for="fI">Suroviny, každá na nový řádek</label><textarea id="fI" placeholder="500 g brambory&#10;2 ks vejce&#10;sůl">${esc(d.ingText || '')}</textarea>${fl('ing')}</div>
<div class="fld ${f.st ? 'check' : ''}"><label for="fP">Postup, každý krok na nový řádek</label><textarea id="fP">${esc(d.stText || '')}</textarea>${fl('st')}</div>
${scanned && st.img ? `<label class="keep"><input type="checkbox" id="fKeep"> Použít tuto fotku jako obrázek receptu</label>` : ''}
${d.id ? `<button type="button" class="btn del" id="delBtn">${ic('trash')}<span>Smazat recept</span></button>` : ''}
<div class="formbar"><button type="button" class="btn" id="cancelForm">Zrušit</button><button class="btn pri" type="submit">Uložit recept</button></div></form></div>`;
}

function shopView() {
  const g = {}; shop.forEach((x, k) => { (g[x.from || 'Přidáno ručně'] ??= []).push([x, k]); });
  const n = shop.length;
  return `<div class="pad"><div class="listhead"><h1>Nákupní seznam</h1><span class="count num">${n} ${pl(n, 'položka', 'položky', 'položek')}</span></div>
${n ? Object.entries(g).map(([h, items]) => `<h2 class="grouph">${esc(h)}</h2><ul class="shop">${items.map(([x, k]) => `<li><input type="checkbox" data-s="${k}" id="s${k}" aria-label="Koupeno: ${esc(x.n)}"><label class="t" for="s${k}">${esc(x.n)}</label><span class="q">${esc(x.q)}</span></li>`).join('')}</ul>`).join('') : `<div class="empty">${ic('cart')}<b>Košík je prázdný</b>Suroviny přidáš košíkem u receptu nebo napíšeš níže.</div>`}
<form id="addItem" class="search" style="margin-top:8px">${ic('plus')}<input id="newItem" placeholder="Přidat položku" autocomplete="off" aria-label="Přidat položku" enterkeyhint="done"></form>
${n ? `<p style="margin-top:14px"><button class="btn clearbtn" id="clearShop">${ic('trash')}<span>Vyprázdnit seznam</span></button></p>` : ''}
<p class="hint">Odškrtnutá položka ze seznamu zmizí.</p></div>`;
}

function portionView() {
  const rows = ROWS.map(r => Array.isArray(r) ? `<tr class="grp"><th colspan="3">${esc(r[0])}</th></tr>` :
    `<tr><td>${esc(r.n)}</td><td>${r.edit && r.raw ? `<label class="gin"><input type="number" inputmode="decimal" min="0" step="${r.u === 'ks' ? 1 : 5}" data-raw="${r.k}" value="${rawOf(r)}" aria-label="Syrové: ${esc(r.n)}"><span>${r.u}</span></label>` : r.raw ? `<span class="num">${r.u === 'ČL' ? '1 ČL (5 g)' : rawOf(r) + ' ' + r.u}</span>` : '–'}</td><td class="num" id="ck-${r.k}">${cookTxt(r)}</td></tr>`).join('');
  return `<div class="pad"><div class="listhead"><h1>Gramáže na porci</h1></div>
<p class="hint">Uprav syrovou gramáž a uvařená/upečená se přepočítá sama. Recepty se pak počítají podle těchto hodnot ${cloud.user ? '(sdílí se s druhou osobou ve společné sbírce)' : '(po přihlášení do společné sbírky se budou sdílet)'}.</p>
<div class="ptable"><table><thead><tr><th>Surovina</th><th>Syrové</th><th>Uvařené/upečené</th></tr></thead><tbody>${rows}</tbody></table></div>
<p style="margin-top:14px"><button class="btn" id="resetRaw">Vrátit výchozí hodnoty</button></p></div>`;
}
const cookTxt = r => !r.cook ? '–' : r.k === 'chleb' ? '2 krajce (~70 g)' : r.u === 'ks' ? cookOf(r) + ' ks' : '~' + cookOf(r) + ' g';

function cloudSection() {
  if (!cloud.on) return `<section class="set"><h2>Společná sbírka</h2><p class="hint">Společná sbírka ještě není zapnutá, recepty jsou zatím jen v tomto zařízení. Zapne se po nastavení podle návodu.</p></section>`;
  if (!cloud.user) return `<section class="set" id="cloud"><h2>Společná sbírka</h2><p class="hint">Přihlas se e-mailem a heslem, které máš pro kuchařku. Pak uvidíte obě stejné recepty a nákupní seznam na všech zařízeních.</p>
<form id="loginForm" class="login" novalidate><input id="lEmail" type="email" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" placeholder="E-mail" aria-label="E-mail" value="${esc(st.lEmail || '')}"><input id="lPass" type="password" autocomplete="current-password" placeholder="Heslo" aria-label="Heslo"><span class="err" id="lErr" hidden></span><p class="row-btns"><button class="btn pri" type="submit">Přihlásit se</button></p><button type="button" class="linkbtn" id="lReset">Zapomněla jsem heslo</button></form></section>`;
  return `<section class="set" id="cloud"><h2>Společná sbírka</h2><p><span class="status">Zapnutá</span></p><p class="hint">Přihlášená jako ${esc(cloud.user.email)}. Recepty, oblíbené a nákupní seznam se sdílejí a synchronizují mezi vámi. Funguje i bez internetu, změny se odešlou, až bude spojení.</p><p class="row-btns"><button class="btn" id="logoutBtn">Odhlásit se</button></p></section>`;
}
function settingsView() {
  return `<div class="pad"><div class="listhead"><h1>Nastavení</h1></div>
${cloudSection()}
<section class="set"><h2>Gramáže na porci</h2><p class="hint">Tabulka syrových a uvařených gramáží, které se používají při přepočtu receptů.</p><p><a class="btn" href="#gramaze">${ic('scale')}Otevřít tabulku</a></p></section>
<section class="set"><h2>AI sken receptov</h2>
<p class="hint">${cloud.on ? 'Sken čte recept z fotky pomocí Gemini od Googlu přes váš Firebase projekt. Není třeba žádný klíč a při běžném používání je zdarma.' : 'AI sken bude fungovat po zapnutí společné sbírky.'}</p></section>
<section class="set"><h2>Záloha receptů</h2>
<p class="hint">${cloud.user ? 'Recepty jsou bezpečně ve společné sbírce. Zálohu si můžeš pro jistotu uložit do Souborů.' : 'Zálohu si ulož do Souborů nebo ji pošli do druhého zařízení, tam ji načteš.'} Při načtení se recepty přidají k existujícím.</p>
<p class="row-btns"><button class="btn" id="exportBtn">${ic('download')}Uložit zálohu</button><button class="btn" id="importBtn">${ic('upload')}Načíst zálohu</button></p></section>
<section class="set"><h2>Ukázkové recepty</h2><p class="hint">Přidá 9 ukázkových receptů, které můžeš později smazat.</p><p><button class="btn" id="loadSamples">Načíst ukázkové recepty</button></p></section>
<section class="set"><h2>Vymazat vše</h2><p class="hint">${cloud.user ? 'Smaže všechny recepty a nákupní seznam ve společné sbírce, tedy i u druhé osoby.' : 'Smaže všechny recepty a nákupní seznam v tomto zařízení.'}</p><p><button class="btn del" id="wipeBtn">${ic('trash')}<span>Vymazat všechny recepty</span></button></p></section>
<p class="hint" style="margin-top:14px">Digitální kuchařka · verze ${VERSION} · ${R.length} ${pl(R.length, 'recept', 'recepty', 'receptů')}${cloud.user ? ' ve společné sbírce' : ' v tomto zařízení'}</p></div>`;
}

function render() {
  navLinks();
  const v = $('#view'), p = $('#pane');
  v.classList.remove('wide');
  let r = st.id && byId(st.id);
  if (st.view === 'recept' && !r) { st.view = 'recepty'; st.id = null; r = null; }
  if (st.view === 'recept' && r && !desk()) { v.innerHTML = recipeView(r); p.hidden = true; }
  else if (['recepty', 'oblubene', 'recept'].includes(st.view)) {
    const fav = st.view === 'oblubene';
    if (desk()) {
      const pick = r || R.find(x => (!fav || x.fav) && (!st.cat || x.c === st.cat));
      st.id = pick ? pick.id : null;
      p.hidden = false;
      p.innerHTML = pick ? recipeView(pick) : `<div class="empty" style="padding-top:120px">${gl('vecera')}<b>${R.length ? 'Vyber recept' : 'Tady se zobrazí recept'}</b></div>`;
    } else p.hidden = true;
    v.innerHTML = libView(fav);
  } else {
    p.hidden = true; v.classList.add('wide');
    v.innerHTML = st.view === 'pridat' ? addView() : st.view === 'form' ? formView(st.form || {}, st.scanned) : st.view === 'scan' ? scanView() : st.view === 'nastavenia' ? settingsView() : st.view === 'gramaze' ? portionView() : shopView();
  }
  bind();
}
const scanView = () => `<div class="pad"><div class="scanning"><div class="ph" style="background-image:url(${st.img || ''})"></div><h2>Čtu recept…</h2><p class="hint">Hledám název, suroviny a postup. Obvykle to trvá 10 až 30 sekund.</p><button class="btn" id="cancelScan">Zrušit</button></div></div>`;

/* ---------- udalosti ---------- */
function bind() {
  $$('[data-del]').forEach(b => b.onclick = e => {
    e.preventDefault(); e.stopPropagation();
    if (!b.classList.contains('armed')) { $$('.rowdel.armed').forEach(x => x.classList.remove('armed')); b.classList.add('armed'); setTimeout(() => b.classList.remove('armed'), 3000); return; }
    const id = b.dataset.del, old = byId(id), ix = R.indexOf(old);
    R = R.filter(x => x.id !== id); if (st.id === id) st.id = null; save(); render();
    toast('Recept smazán', () => { R.splice(ix, 0, old); save(); render(); });
  });
  $$('[data-cat]').forEach(b => b.onclick = () => { st.cat = st.cat === b.dataset.cat ? null : b.dataset.cat; st.id = null; if (st.view === 'recept') st.view = 'recepty'; if (!['recepty', 'oblubene', 'recept'].includes(st.view)) location.hash = 'recepty'; else render(); });
  const q = $('#q'); if (q) q.oninput = e => { st.q = e.target.value; const pos = e.target.selectionStart; render(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); };
  const c = $('#clear'); if (c) c.onclick = () => { st.cat = null; st.q = ''; render(); };
  $$('#loadSamples').forEach(b => b.onclick = loadSamples);
  const r = st.id && byId(st.id);
  if (r && $('#favBtn')) {
    $('#favBtn').onclick = () => { r.fav = !r.fav; save(); render(); };
    const set = n => { st.serv[r.id] = Math.max(1, Math.min(99, n)); render(); };
    $('#sMinus').onclick = () => set((st.serv[r.id] || r.s) - 1);
    $('#sPlus').onclick = () => set((st.serv[r.id] || r.s) + 1);
    $$('.ing input').forEach(i => i.onchange = () => { (st.done[r.id] ??= {})[i.dataset.k] = i.checked; render(); });
    $$('.addi').forEach(b => b.onclick = () => {
      const i = r.ing[b.dataset.k], ix = shop.findIndex(x => x.n === i[2] && x.from === r.t);
      if (ix >= 0) { shop.splice(ix, 1); toast(`${i[2]}: odebráno z nákupu`); }
      else { shop.push({ n: i[2], q: qty(r, i), from: r.t }); toast(`${i[2]}: přidáno do nákupu`); }
      save(); render();
    });
    $('#editBtn').onclick = () => { st.form = { id: r.id, t: r.t, c: r.c, s: r.s, min: r.min, ingText: r.ing.map(i => i[0] == null ? `${i[1] ? i[1] + ' ' : ''}${i[2]}` : `${String(+i[0].toFixed(2)).replace('.', ',')} ${i[1]} ${i[2]}`.replace(/\s+/g, ' ')).join('\n'), stText: r.st.join('\n') }; st.scanned = false; st.view = 'form'; render(); scrollTop(); };
    const cb = $('#cookBtn'); if (cb) cb.onclick = () => openCook(r);
    $('#photoBtn').onclick = async () => { const f = await pickImage(false); if (!f) return; try { r.photo = await readImage(f, 900, .75); save(); render(); toast('Fotka uložena'); } catch (e) { toast(e.message); } };
  }
  const sc = $('#scanCam'); if (sc) sc.onclick = () => startScan(true);
  const sf = $('#scanFile'); if (sf) sf.onclick = () => startScan(false);
  const cs = $('#cancelScan'); if (cs) cs.onclick = () => { scanAbort?.abort(); location.hash = 'pridat'; st.view = 'pridat'; render(); };
  const m = $('#manual'); if (m) m.onclick = () => { st.form = { c: st.cat || 'obed' }; st.scanned = false; st.view = 'form'; render(); scrollTop(); };
  const sb = $('#srcBtn'); if (sb) sb.onclick = () => { const w = $('#viewer'); w.querySelector('img').src = st.img; w.hidden = false; };
  $$('[data-pick]').forEach(b => b.onclick = () => $$('[data-pick]').forEach(x => { x.setAttribute('aria-pressed', x === b); x.setAttribute('aria-checked', x === b); }));
  const cf = $('#cancelForm'); if (cf) cf.onclick = () => {
    // Hash se u formuláře nemění, proto je třeba přepnout obrazovku přímo.
    const id = st.form && st.form.id; st.form = null; st.scanned = false; st.img = null;
    const h = id ? 'recept-' + id : 'pridat';
    if (location.hash.slice(1) === h) route(); else location.hash = h;
    scrollTop();
  };
  const rf = $('#rf'); if (rf) rf.onsubmit = e => { e.preventDefault(); saveForm(); };
  const db = $('#delBtn'); if (db) db.onclick = () => {
    if (!db.dataset.armed) { db.dataset.armed = 1; db.lastChild.textContent = 'Opravdu smazat? Klepni znovu'; return; }
    const id = st.form.id, old = byId(id), ix = R.indexOf(old);
    R = R.filter(x => x.id !== id); st.form = null; st.id = null; save();
    location.hash = 'recepty'; toast('Recept smazán', () => { R.splice(ix, 0, old); save(); location.hash = 'recept-' + id; });
  };
  $$('[data-raw]').forEach(i => i.oninput = () => {
    const r = ROWS.find(x => x.k === i.dataset.raw), v = parseFloat(String(i.value).replace(',', '.'));
    setRaw({ ...rawMap(), [r.k]: v > 0 && v !== r.raw ? v : 0 });
    $('#ck-' + r.k).textContent = cookTxt(r);
  });
  const rr = $('#resetRaw'); if (rr) rr.onclick = () => { setRaw(Object.fromEntries(ROWS.filter(x => !Array.isArray(x)).map(x => [x.k, 0]))); render(); toast('Gramáže vráceny na výchozí'); };
  $$('[data-s]').forEach(i => i.onchange = () => {
    const k = +i.dataset.s, x = shop[k];
    i.closest('li').classList.add('gone');
    setTimeout(() => { shop.splice(k, 1); save(); render(); toast(`${x.n}: koupeno`, () => { shop.splice(Math.min(k, shop.length), 0, x); save(); render(); }); }, 220);
  });
  const cl = $('#clearShop'); if (cl) cl.onclick = () => {
    if (!cl.dataset.armed) { cl.dataset.armed = 1; cl.lastChild.textContent = 'Opravdu vyprázdnit?'; return; }
    const old = shop.slice(); shop.length = 0; save(); render();
    toast('Nákupní seznam vyprázdněn', () => { shop.push(...old); save(); render(); });
  };
  const ai = $('#addItem'); if (ai) ai.onsubmit = e => { e.preventDefault(); const v = $('#newItem').value.trim(); if (v) { shop.push({ n: v, q: '', from: '' }); save(); render(); $('#newItem').focus(); } };
  const lf = $('#loginForm'); if (lf) lf.onsubmit = async e => {
    e.preventDefault(); const em = $('#lEmail').value.trim(), pw = $('#lPass').value, er = $('#lErr');
    st.lEmail = em;
    if (!em || !pw) { er.textContent = 'Vyplň e-mail i heslo.'; er.hidden = false; return; }
    const btn = lf.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Přihlašuji…';
    try { await sync.login(em, pw); }
    catch (x) { btn.disabled = false; btn.textContent = 'Přihlásit se'; er.hidden = false; er.textContent = authMsg(x); }
  };
  const lr = $('#lReset'); if (lr) lr.onclick = async () => {
    const em = $('#lEmail').value.trim(), er = $('#lErr');
    if (!em) { er.textContent = 'Nejdřív napiš svůj e-mail.'; er.hidden = false; return; }
    try { await sync.resetPassword(em); toast('Poslali jsme e-mail pro změnu hesla'); } catch (x) { er.textContent = authMsg(x); er.hidden = false; }
  };
  const lo = $('#logoutBtn'); if (lo) lo.onclick = () => sync.logout();
  const ex = $('#exportBtn'); if (ex) ex.onclick = exportBackup;
  const im = $('#importBtn'); if (im) im.onclick = importBackup;
  const wb = $('#wipeBtn'); if (wb) wb.onclick = () => {
    if (!wb.dataset.armed) { wb.dataset.armed = 1; wb.lastChild.textContent = 'Opravdu vymazat vše? Klepni znovu'; return; }
    R = []; shop = []; st.id = null; save(); render(); toast('Všechny recepty vymazány');
  };
}
const scrollTop = () => { $('#view').scrollTop = 0; window.scrollTo(0, 0); };

function parseIng(l) {
  const F = { '¼': .25, '½': .5, '¾': .75 };
  const m = l.match(/^(\d+(?:[.,]\d+)?(?:\s?[¼½¾])?|[¼½¾])\s*(\S+)?\s+(.*)$/);
  if (!m) return [null, '', l];
  const mm = m[1].match(/^(\d+(?:[.,]\d+)?)?\s?([¼½¾])?$/);
  const v = (mm[1] ? parseFloat(mm[1].replace(',', '.')) : 0) + (mm[2] ? F[mm[2]] : 0);
  return m[3] ? [v, m[2], m[3]] : [v, 'ks', m[2]];
}
async function saveForm() {
  const t = $('#fT').value.trim();
  if (!t) { $('#errT').hidden = false; $('#fT').focus(); return; }
  const pk = document.querySelector('[data-pick][aria-pressed=true]');
  const old = st.form && st.form.id && byId(st.form.id);
  const rec = {
    id: old ? old.id : newId(t), t, c: pk ? pk.dataset.pick : 'obed',
    min: +$('#fM').value || 0, s: Math.max(1, +$('#fS').value || 4),
    ing: $('#fI').value.split('\n').map(l => l.trim()).filter(Boolean).map(parseIng),
    st: $('#fP').value.split('\n').map(l => l.trim()).filter(Boolean),
    fav: old ? old.fav : false, photo: old ? old.photo : null, added: old ? old.added || 0 : Date.now()
  };
  if ($('#fKeep')?.checked && st.img) rec.photo = await shrink(st.img, 900, .75);
  if (old) { R[R.indexOf(old)] = rec; delete st.serv[rec.id]; delete st.done[rec.id]; } else R.unshift(rec);
  save(); st.cat = null; st.form = null; st.scanned = false; st.img = null; st.view = 'recept'; st.id = rec.id;
  if (location.hash === '#recept-' + rec.id) render(); else location.hash = 'recept-' + rec.id;
  toast(old ? 'Změny uloženy' : 'Recept uložen');
}

async function loadSamples() {
  const have = new Set(R.map(r => r.t)), haveIds = new Set(R.map(r => r.id));
  const add = SAMPLES.filter(s => !have.has(s.t) && !haveIds.has(s.id + '-u')).map(s => ({ ...structuredClone(s), id: s.id + '-u', fav: false, photo: null }));
  R.push(...add); save(); render(); toast(add.length ? `Přidané ukázkové recepty: ${add.length}` : 'Ukázkové recepty už máš');
}

/* ---------- AI sken ---------- */
let scanAbort = null;
async function startScan(camera) {
  if (!cloud.on) { toast('AI sken funguje po zapnutí společné sbírky'); return; }
  const f = await pickImage(camera); if (!f) { toast('Nebyla vybrána žádná fotka'); return; }
  toast('Fotka přijata, připravuji ji…');
  let img;
  try { img = await readImage(f, 1600, .85); } catch (e) { toast('Fotku se nepodařilo načíst (' + (f.type || 'neznámý formát') + ')'); return; }
  st.img = img; st.view = 'scan'; render(); scrollTop();
  scanAbort = new AbortController();
  try {
    await cloud.initP;
    const { scanRecipe } = await import('./ai.js');
    const d = await scanRecipe(img, scanAbort.signal);
    if (st.view !== 'scan') return;
    st.form = d; st.scanned = true; st.view = 'form'; render(); scrollTop();
  } catch (e) {
    if (e.name === 'AbortError' || st.view !== 'scan') return;
    st.view = 'pridat'; render();
    toast(e.message || 'Sken se nepodařil. Zkus to znovu nebo recept napiš ručně.', null, 9000);
  }
}

/* ---------- záloha ---------- */
async function exportBackup() {
  const data = JSON.stringify({ app: 'digitalna-kucharka', version: 1, exported: new Date().toISOString(), recipes: R, shop }, null, 1);
  const d = new Date(), name = `kucharka-zaloha-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
  const file = new File([data], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Záloha kuchařky' }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('Záloha uložena');
}
function importBackup() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json'; inp.style.cssText = 'position:fixed;left:-9999px;opacity:0'; document.body.append(inp);
  inp.onchange = async () => {
    const f = inp.files[0]; inp.remove(); if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (!Array.isArray(d.recipes)) throw new Error();
      const ids = new Set(R.map(r => r.id)); let n = 0;
      for (const r of d.recipes) {
        if (!r || typeof r.t !== 'string' || !Array.isArray(r.ing) || !Array.isArray(r.st)) continue;
        const rec = { id: String(r.id || newId(r.t)), t: r.t, c: CN[r.c] ? r.c : 'obed', min: +r.min || 0, s: Math.max(1, +r.s || 4), ing: r.ing.filter(Array.isArray).map(i => [i[0] == null ? null : +i[0], String(i[1] ?? ''), String(i[2] ?? '')]), st: r.st.map(String), fav: !!r.fav, photo: typeof r.photo === 'string' && r.photo.startsWith('data:image/') ? r.photo : null, added: +r.added || 0 };
        if (ids.has(rec.id)) { const i = R.findIndex(x => x.id === rec.id); R[i] = rec; } else { R.push(rec); ids.add(rec.id); }
        n++;
      }
      save(); render(); toast(`Načtené recepty: ${n}`);
    } catch { toast('Tento soubor není záloha kuchařky'); }
  };
  inp.click();
}

/* ---------- společná sbírka ---------- */
function shrink(dataUrl, maxSide, q) {
  return new Promise(res => { const img = new Image(); img.onload = () => { const k = Math.min(1, maxSide / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); }; img.onerror = () => res(null); img.src = dataUrl; });
}
function authMsg(x) {
  const c = String(x && x.code || '');
  if (/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(c)) return 'Nesprávný e-mail nebo heslo.';
  if (/too-many-requests/.test(c)) return 'Příliš mnoho pokusů. Zkus to za pár minut.';
  if (/network/.test(c)) return 'Není internet. Přihlášení potřebuje spojení.';
  if (/missing-email/.test(c)) return 'Nejdřív napiš svůj e-mail.';
  return 'Přihlášení se nepodařilo (' + (c || 'neznámá chyba') + ').';
}
function cloudErr(e) {
  if (String(e && e.code).includes('permission-denied')) toast('Tento účet nemá přístup do společné sbírky');
  else toast('Synchronizace selhala, zkusím to znovu');
}
const busy = () => { const a = document.activeElement; return ['form', 'scan'].includes(st.view) || (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !['checkbox', 'radio'].includes(a.type)))); };
let pending = false;
function refresh() { if (busy()) { pending = true; return; } pending = false; render(); }
document.addEventListener('focusout', () => setTimeout(() => { if (pending && !busy()) refresh(); }, 0));
const sortR = a => a.sort((x, y) => (y.added || 0) - (x.added || 0));
function pushCloud() {
  const ids = new Set();
  for (const r of R) {
    ids.add(r.id); const j = JSON.stringify(r);
    if (cloud.synced.get(r.id) !== j) {
      if (j.length > 950000) { r.photo = null; toast('Fotka je příliš velká, recept se uložil bez ní'); }
      cloud.synced.set(r.id, JSON.stringify(r)); sync.putRecipe(r).catch(cloudErr);
    }
  }
  for (const id of [...cloud.synced.keys()]) if (!ids.has(id)) { cloud.synced.delete(id); sync.delRecipe(id).catch(cloudErr); }
  const sj = JSON.stringify(shop);
  if (sj !== cloud.shopJson) { cloud.shopJson = sj; sync.putShop(shop).catch(cloudErr); }
}
async function mergeLocal() {
  // První přihlášení na zařízení: recepty, které tu už byly, se přidají do společné sbírky.
  if (settings.mergedFor === cloud.user.uid) return;
  settings.mergedFor = cloud.user.uid; put('settings', settings).catch(() => { });
  const local = await get('recipes', []), localShop = await get('shop', []);
  const have = new Set(R.map(r => r.id)), titles = new Set(R.map(r => r.t));
  const add = local.filter(r => !have.has(r.id) && !titles.has(r.t));
  const addShop = localShop.filter(x => !shop.some(y => y.n === x.n && y.from === x.from));
  if (!add.length && !addShop.length) return;
  R.push(...add); sortR(R); shop.push(...addShop); pushCloud(); refresh();
  toast(`Do společné sbírky přidány recepty z tohoto zařízení: ${add.length}`);
}
async function startCloud() {
  if (!cloud.on) return;
  try {
    await (cloud.initP = sync.init({
      onUser: async u => {
        const was = cloud.user; cloud.user = u; cloud.ready = false; cloud.synced = new Map(); cloud.shared = {};
        if (u) { R = []; shop = []; if (!was) toast('Přihlášená do společné sbírky'); }
        else { R = await get('recipes', []); shop = await get('shop', []); }
        st.id = st.view === 'recept' ? st.id : null; refresh();
      },
      onRecipes: (list, meta) => {
        R = sortR(list); cloud.synced = new Map(list.map(r => [r.id, JSON.stringify(r)]));
        const first = !cloud.ready && !meta.fromCache;
        if (!meta.fromCache || list.length) cloud.ready = true;
        refresh();
        if (first) mergeLocal();
      },
      onShop: items => { shop = items; cloud.shopJson = JSON.stringify(items); refresh(); },
      onShared: d => { cloud.shared = d || {}; if (st.view === 'gramaze') refresh(); },
      onError: cloudErr
    }));
  } catch (e) { cloud.on = false; console.warn(e); toast('Společnou sbírku se nepodařilo načíst'); refresh(); }
}

/* ---------- varenie ---------- */
let wake = null;
async function lockScreen() { try { wake = await navigator.wakeLock?.request('screen'); } catch { wake = null; } }
function openCook(r) { st.cookIx = 0; $('#cook').hidden = false; lockScreen(); drawCook(r); }
function drawCook(r) {
  const n = r.st.length, i = st.cookIx, el = $('#cook');
  el.innerHTML = `<div class="bar"><b>${esc(r.t)}</b><button class="iconbtn" id="cClose" aria-label="Ukončit vaření">${ic('close')}</button></div>
<div><div class="prog" aria-hidden="true">${r.st.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div><span class="awake"><b class="num">Krok ${i + 1} z ${n}</b>${wake || 'wakeLock' in navigator ? ic('sun') + 'Obrazovka zůstane zapnutá' : ''}</span></div>
<button class="cstep" id="cTap" aria-label="${i < n - 1 ? 'Další krok' : 'Dokončit'}"><p>${esc(r.st[i])}</p>${i < n - 1 ? '<span class="ctap">Klepni kamkoli na text pro další krok</span>' : ''}</button>
<div class="cnav"><button class="btn" id="cPrev" ${i ? '' : 'disabled'}>${ic('back')}Zpět</button><button class="btn pri" id="cNext">${i < n - 1 ? 'Další krok' : 'Hotovo, dobrou chuť'}</button></div>`;
  $('#cClose').onclick = closeCook; $('#cTap').onclick = () => $('#cNext').click();
  $('#cPrev').onclick = () => { st.cookIx--; drawCook(r); };
  $('#cNext').onclick = () => { if (i < n - 1) { st.cookIx++; drawCook(r); } else closeCook(); };
}
function closeCook() { $('#cook').hidden = true; try { wake?.release(); } catch { } wake = null; }
document.addEventListener('visibilitychange', () => { if (!$('#cook').hidden && document.visibilityState === 'visible') lockScreen(); });
document.addEventListener('keydown', e => {
  if (!$('#viewer').hidden && e.key === 'Escape') { $('#viewer').hidden = true; return; }
  if ($('#cook').hidden) return;
  if (e.key === 'Escape') closeCook();
  if (e.key === 'ArrowRight') $('#cNext')?.click();
  if (e.key === 'ArrowLeft') $('#cPrev')?.click();
});

/* ---------- smerovanie ---------- */
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'recepty';
  if (h.startsWith('recept-')) { st.view = 'recept'; st.id = h.slice(7); }
  else if (['recepty', 'oblubene', 'pridat', 'nakup', 'nastavenia', 'gramaze'].includes(h)) { st.view = h; if (!['recepty', 'oblubene'].includes(h)) st.id = null; }
  closeCook(); render(); if (!desk()) scrollTop();
}

async function start() {
  try {
    [R, shop, settings] = await Promise.all([get('recipes', []), get('shop', []), get('settings', { apiKey: '' })]);
  } catch { toast('Úložiště není dostupné. Recepty se neuloží.'); }
  navigator.storage?.persist?.().catch(() => { });
  $('#viewer').onclick = () => { $('#viewer').hidden = true; };
  addEventListener('hashchange', route);
  matchMedia('(min-width:960px)').addEventListener('change', render);
  route();
  startCloud();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => { });
}
start();
