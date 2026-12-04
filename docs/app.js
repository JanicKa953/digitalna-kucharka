// Digitálna kuchárka: appka beží v prehliadači. Bez spoločnej zbierky sú dáta v IndexedDB zariadenia,
// po prihlásení sa recepty a nákupný zoznam synchronizujú cez Firebase (sync.js).
import { SAMPLES } from './samples.js';
import * as sync from './sync.js';

/* ---------- úložisko (IndexedDB) ---------- */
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
function storeErr() { toast('Nepodarilo sa uložiť. Je v zariadení dosť miesta?'); }

/* ---------- ikony ---------- */
const G = {
  ranajky: '<path d="M4 9h12v4.5a5.5 5.5 0 01-5.5 5.5h-1A5.5 5.5 0 014 13.5z"/><path d="M16 10.5h1.2a2.6 2.6 0 010 5.2H16M8 3.5v3M12 3.5v3"/>',
  obed: '<path d="M3 11h18a9 9 0 01-18 0z"/><path d="M8.5 7.5c0-1.4 1-1.8 1-3.2M13.5 7.5c0-1.4 1-1.8 1-3.2"/>',
  vecera: '<circle cx="13" cy="12.5" r="7"/><circle cx="13" cy="12.5" r="3.5"/><path d="M3 4v4.5a1.5 1.5 0 003 0V4M4.5 9.5V21"/>',
  svacina: '<path d="M12 7.5c-1.6-1-5.2-1.4-6.6 1.6S5.2 17.2 8 19.6c1.5 1.2 2.7.4 4 .4s2.5.8 4-.4c2.8-2.4 3.9-7.5 2.6-10.5S13.6 6.5 12 7.5z"/><path d="M12 7.5c0-2 1-3.5 3-4"/>',
  pecenie: '<path d="M5 13h14l-1.6 7.5H6.6z"/><path d="M4.5 13a7.5 6.5 0 0115 0"/><path d="M12 4v2.5"/>'
};
const CATS = [['ranajky', 'Raňajky'], ['obed', 'Obed'], ['vecera', 'Večera'], ['svacina', 'Svačina'], ['pecenie', 'Pečenie']];
const CN = Object.fromEntries(CATS);
const I = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  heart: '<path d="M12 20s-7.5-4.6-9.2-9.3C1.7 7.4 4 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.9 1.3-1.8 2.9-2.9 4.9-2.9 3.1 0 5.4 2.9 4.3 6.2C19.5 15.4 12 20 12 20z"/>',
  book: '<path d="M4 4.5A1.5 1.5 0 015.5 3H20v15H5.5A1.5 1.5 0 004 19.5zM4 19.5A1.5 1.5 0 005.5 21H20"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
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
const VERSION = '2026-12-04.9';
addEventListener('error', e => toast('Chyba appky: ' + (e.message || 'neznáma'), null, 9000));
addEventListener('unhandledrejection', e => toast('Chyba appky: ' + (e.reason && e.reason.message || e.reason || 'neznáma'), null, 9000));
const desk = () => matchMedia('(min-width:960px)').matches;
const pl = (n, a, b, c) => n === 1 ? a : n >= 2 && n <= 4 ? b : c;
const portions = n => pl(n, 'porcia', 'porcie', 'porcií');
const COUNT = ['ks', 'bal.', 'strúčik', 'strúčiky', 'strúčikov', 'plátok', 'plátky'];
const fmt = x => { if (x == null) return ''; const v = x >= 10 ? Math.round(x) : Math.round(x * 4) / 4; const w = Math.floor(v), f = v - w, fr = { .25: '¼', .5: '½', .75: '¾' }[f]; return fr ? (w ? w + ' ' : '') + fr : String(v).replace('.', ','); };
const qty = (r, i) => { const s = st.serv[r.id] || r.s; if (i[0] == null) return ''; let v = i[0] * s / r.s; if (COUNT.includes(i[1])) v = Math.max(.5, Math.round(v * 2) / 2); return `${fmt(v)} ${i[1]}`.trim(); };
const slug = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'recept';
const newId = t => slug(t) + '-' + Date.now().toString(36);

/* ---------- hlásenia ---------- */
function toast(t, undo, ms) {
  const e = $('#toast');
  e.innerHTML = ic('check') + `<span>${esc(t)}</span>` + (undo ? '<button class="undo">Späť</button>' : '');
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
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Fotku sa nepodarilo načítať.')); };
    img.src = url;
  });
}
function pickImage(capture) {
  return new Promise(res => {
    // Pole musí byť v stránke: iPhone inak niekedy zahodí vybranú fotku a nič sa nestane.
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

/* ---------- navigácia ---------- */
const brand = `<div class="brand"><svg class="i" viewBox="0 0 24 24"><path d="M4 11h16v2a7 7 0 01-7 7h-2a7 7 0 01-7-7z"/><path d="M2 11h20M9 7.5c0-1.2.8-1.6.8-2.8M13 7.5c0-1.2.8-1.6.8-2.8"/></svg>Kuchárka</div>`;
function navLinks() {
  const v = st.view, editing = st.form && st.form.id;
  const cur = x => {
    const on = v === x || (x === 'recepty' && v === 'recept') || (x === 'pridat' && (v === 'form' || v === 'scan') && !editing) || (x === 'recepty' && v === 'form' && editing);
    return on && !(x === 'recepty' && st.cat && desk()) ? 'aria-current="page"' : '';
  };
  $('#top').innerHTML = brand + `<a class="iconbtn" href="#nastavenia" aria-label="Nastavenia" ${cur('nastavenia')}>${ic('gear')}</a>`;
  $('#tabs').innerHTML = `<a class="tab" href="#recepty" ${cur('recepty')}>${ic('book')}Recepty</a><a class="tab" href="#oblubene" ${cur('oblubene')}>${ic('heart')}Obľúbené</a><a class="tab add" href="#pridat" ${cur('pridat')}><span class="plus">${ic('plus')}</span>Pridať</a><a class="tab" href="#nakup" ${cur('nakup')}>${ic('cart')}Nákup</a>`;
  $('#rail').innerHTML = brand + `<a href="#recepty" ${cur('recepty')}>${ic('book')}Všetky recepty</a><a href="#oblubene" ${cur('oblubene')}>${ic('heart')}Obľúbené</a><a href="#nakup" ${cur('nakup')}>${ic('cart')}Nákupný zoznam<span class="n num">${shop.length || ''}</span></a>
<div class="sep">Podľa jedla</div>${CATS.map(([k, n]) => `<button class="cat" data-cat="${k}" aria-pressed="${st.cat === k}">${gl(k)}${n}<span class="n num">${R.filter(r => r.c === k).length || ''}</span></button>`).join('')}
<a href="#nastavenia" class="settings" ${cur('nastavenia')}>${ic('gear')}Nastavenia</a>
<a class="addbtn" href="#pridat">${ic('plus')}Pridať recept</a>`;
}

/* ---------- obrazovky ---------- */
const cover = r => r.photo ? `<img src="${r.photo}" alt="">` : gl(r.c);

function libView(favOnly) {
  const q = st.q.trim().toLowerCase();
  const list = R.filter(r => (!favOnly || r.fav) && (!st.cat || r.c === st.cat) && (!q || r.t.toLowerCase().includes(q) || r.ing.some(i => String(i[2]).toLowerCase().includes(q))));
  const title = favOnly ? 'Obľúbené' : st.cat ? CN[st.cat] : 'Všetky recepty';
  const sel = desk() && st.id;
  let body;
  if (!R.length && !favOnly && cloud.on && !cloud.user) body = `<div class="empty">${gl('obed')}<b>Spoločná zbierka</b>Prihlás sa a uvidíš všetky vaše spoločné recepty.<p class="row-btns"><a class="btn pri" href="#nastavenia">Prihlásiť sa</a></p></div>`;
  else if (!R.length && !favOnly && cloud.user && !cloud.ready) body = `<div class="empty">${gl('obed')}<b>Načítavam recepty…</b></div>`;
  else if (!R.length && !favOnly) body = `<div class="empty">${gl('obed')}<b>Zatiaľ tu nie sú žiadne recepty</b>Pridaj prvý recept fotkou alebo ručne.<p class="row-btns"><a class="btn pri" href="#pridat">${ic('plus')}Pridať recept</a><button class="btn" id="loadSamples">Načítať ukážkové recepty</button></p></div>`;
  else if (!list.length) body = `<div class="empty">${gl(st.cat || 'vecera')}<b>${favOnly && !st.cat && !q ? 'Zatiaľ nič obľúbené' : 'Nič sme nenašli'}</b>${favOnly && !st.cat && !q ? 'Srdiečkom v recepte si ho uložíš sem.' : 'Skús iné slovo alebo zruš filter.'}${st.cat || st.q ? `<p><button class="btn" id="clear">Zrušiť filter</button></p>` : ''}</div>`;
  else body = `<ul class="rows">${list.map(r => `<li><a class="row" href="#recept-${r.id}" ${sel === r.id ? 'aria-current="true"' : ''}><span class="cover c-${r.c}${r.photo ? ' ph' : ''}">${cover(r)}</span><span class="txt"><h3>${esc(r.t)}</h3><span class="meta"><span>${gl(r.c)}${CN[r.c] || ''}</span>${r.min ? `<span>${ic('clock')}<span class="num">${r.min} min</span></span>` : ''}</span></span>${r.fav ? `<span class="fav" aria-label="Obľúbený">${ic('heart')}</span>` : ''}</a></li>`).join('')}</ul>`;
  return `<div class="pad"><label class="search">${ic('search')}<input id="q" type="search" placeholder="Hľadať recept alebo surovinu" value="${esc(st.q)}" autocomplete="off"></label>
<div class="chips" role="group" aria-label="Filtrovať podľa jedla">${CATS.map(([k, n]) => `<button class="chip" data-cat="${k}" aria-pressed="${st.cat === k}">${gl(k)}${n}</button>`).join('')}</div>
<div class="listhead"><h1>${title}</h1><span class="count num">${list.length} ${pl(list.length, 'recept', 'recepty', 'receptov')}</span></div>${body}</div>`;
}

function recipeView(r) {
  const s = st.serv[r.id] || r.s, done = st.done[r.id] || {};
  return `<article class="detail"><div class="hero c-${r.c}${r.photo ? ' ph' : ''}">${cover(r)}<button class="phbtn" id="photoBtn">${ic('camera')}${r.photo ? 'Zmeniť fotku' : 'Pridať fotku'}</button>${desk() ? '' : `<a class="iconbtn back" href="#recepty" aria-label="Späť na recepty">${ic('back')}</a>`}</div>
<div class="dhead"><h1>${esc(r.t)}</h1><span class="catline"><span>${gl(r.c)}${CN[r.c] || ''}</span>${r.min ? `<span>${ic('clock')}<span class="num">${r.min} min</span></span>` : ''}</span>
<div class="actions">${r.st.length ? `<button class="btn pri cookgo" id="cookBtn">${ic('play')}Začať variť</button>` : ''}<button class="btn favbtn" id="favBtn" aria-pressed="${!!r.fav}">${ic('heart')}${r.fav ? 'Obľúbený' : 'Obľúbiť'}</button><button class="btn" id="editBtn">${ic('pen')}Upraviť</button></div></div>
<div class="dbody"><section><h2>Suroviny<span class="stepper" role="group" aria-label="Počet porcií"><button id="sMinus" aria-label="Menej porcií">${ic('minus')}</button><output class="num">${s} ${portions(s)}</output><button id="sPlus" aria-label="Viac porcií">${ic('plus')}</button></span></h2>
<ul class="ing">${r.ing.map((i, k) => { const on = shop.some(x => x.n === i[2] && x.from === r.t); return `<li class="${done[k] ? 'done' : ''}"><input type="checkbox" id="i${k}" data-k="${k}" ${done[k] ? 'checked' : ''} aria-label="Mám ${esc(i[2])}"><label class="q" for="i${k}">${esc(qty(r, i))}</label><label class="n" for="i${k}">${esc(i[2])}</label><button class="addi" data-k="${k}" aria-pressed="${on}" aria-label="${on ? 'Odobrať z nákupu' : 'Pridať do nákupu'}: ${esc(i[2])}">${ic(on ? 'check' : 'cartplus')}</button></li>`; }).join('')}</ul>
<p class="hint">Košíkom pridáš surovinu do nákupného zoznamu. Zaškrtni, čo už doma máš.</p>${s !== r.s ? `<p class="hint">Pôvodný recept je na ${r.s} ${portions(r.s)}. Množstvá sú prepočítané.</p>` : ''}</section>
<section><h2>Postup</h2>${r.st.length ? `<ol class="steps">${r.st.map(x => `<li><span>${esc(x)}</span></li>`).join('')}</ol>` : '<p class="hint">Postup zatiaľ chýba. Doplníš ho cez Upraviť.</p>'}</section></div></article>`;
}

function addView() {
  return `<div class="pad"><div class="listhead"><h1>Pridať recept</h1></div>
<div class="choose"><button class="bigopt scan" id="scanCam"><span class="ic">${ic('camera')}</span><span><b>Odfotiť recept</b><span>Kuchárka, kartička alebo obrazovka. AI prečíta názov, suroviny aj postup a ty to skontroluješ.</span></span></button>
<button class="bigopt" id="scanFile"><span class="ic">${ic('image')}</span><span><b>Vybrať fotku alebo screenshot</b><span>Z galérie alebo zo súborov. Funguje rovnako ako odfotenie.</span></span></button>
<button class="bigopt" id="manual"><span class="ic">${ic('pen')}</span><span><b>Napísať ručne</b><span>Názov, kategória, suroviny a postup.</span></span></button></div>
${cloud.on ? '' : `<div class="note" style="margin-top:16px">${ic('alert')}<span>AI sken funguje po zapnutí spoločnej zbierky. Ručné pridanie funguje hneď.</span></div>`}</div>`;
}

function formView(d, scanned) {
  const f = d.flags || {};
  const fl = k => f[k] ? `<span class="flag">${ic('alert')}${esc(f[k])}</span>` : '';
  return `<div class="pad"><div class="listhead"><h1>${scanned ? 'Skontroluj sken' : d.id ? 'Upraviť recept' : 'Nový recept'}</h1></div>
${scanned ? `<div class="srcrow"><button type="button" class="src" id="srcBtn">${st.img ? `<img src="${st.img}" alt="Odfotený recept">` : ''}<span>Pôvodná fotka</span></button><div class="note">${ic('alert')}<span>AI prečítala recept z fotky. Porovnaj ho s fotkou, hlavne žlté polia, a oprav čo treba. Nič sa neuloží bez teba.</span></div></div>` : ''}
<form class="rf" id="rf" novalidate><div class="fld ${f.t ? 'check' : ''}"><label for="fT">Názov</label><input id="fT" required value="${esc(d.t || '')}" placeholder="Napr. Cesnaková polievka" autocomplete="off">${fl('t')}<span class="err" id="errT" hidden>Recept potrebuje názov.</span></div>
<div class="fld"><span class="lb">Kategória</span><div class="catpick" role="radiogroup">${CATS.map(([k, n]) => `<button type="button" class="chip" role="radio" data-pick="${k}" aria-checked="${d.c === k}" aria-pressed="${d.c === k}">${gl(k)}${n}</button>`).join('')}</div></div>
<div class="two"><div class="fld ${f.s ? 'check' : ''}"><label for="fS">Porcie</label><input id="fS" type="number" inputmode="numeric" min="1" value="${d.s || 4}">${fl('s')}</div><div class="fld ${f.min ? 'check' : ''}"><label for="fM">Čas (min)</label><input id="fM" type="number" inputmode="numeric" min="1" value="${d.min || ''}">${fl('min')}</div></div>
<div class="fld ${f.ing ? 'check' : ''}"><label for="fI">Suroviny, každá na nový riadok</label><textarea id="fI" placeholder="500 g zemiaky&#10;2 ks vajcia&#10;soľ">${esc(d.ingText || '')}</textarea>${fl('ing')}</div>
<div class="fld ${f.st ? 'check' : ''}"><label for="fP">Postup, každý krok na nový riadok</label><textarea id="fP">${esc(d.stText || '')}</textarea>${fl('st')}</div>
${scanned && st.img ? `<label class="keep"><input type="checkbox" id="fKeep"> Použiť túto fotku ako obrázok receptu</label>` : ''}
${d.id ? `<button type="button" class="btn del" id="delBtn">${ic('trash')}<span>Zmazať recept</span></button>` : ''}
<div class="formbar"><button type="button" class="btn" id="cancelForm">Zrušiť</button><button class="btn pri" type="submit">Uložiť recept</button></div></form></div>`;
}

function shopView() {
  const g = {}; shop.forEach((x, k) => { (g[x.from || 'Pridané ručne'] ??= []).push([x, k]); });
  const n = shop.length;
  return `<div class="pad"><div class="listhead"><h1>Nákupný zoznam</h1><span class="count num">${n} ${pl(n, 'položka', 'položky', 'položiek')}</span></div>
${n ? Object.entries(g).map(([h, items]) => `<h2 class="grouph">${esc(h)}</h2><ul class="shop">${items.map(([x, k]) => `<li><input type="checkbox" data-s="${k}" id="s${k}" aria-label="Kúpené: ${esc(x.n)}"><label class="t" for="s${k}">${esc(x.n)}</label><span class="q">${esc(x.q)}</span></li>`).join('')}</ul>`).join('') : `<div class="empty">${ic('cart')}<b>Košík je prázdny</b>Suroviny pridáš košíkom pri recepte alebo napíšeš nižšie.</div>`}
<form id="addItem" class="search" style="margin-top:8px">${ic('plus')}<input id="newItem" placeholder="Pridať položku" autocomplete="off" aria-label="Pridať položku" enterkeyhint="done"></form>
${n ? `<p style="margin-top:14px"><button class="btn clearbtn" id="clearShop">${ic('trash')}<span>Vyprázdniť zoznam</span></button></p>` : ''}
<p class="hint">Odškrtnutá položka zo zoznamu zmizne.</p></div>`;
}

function cloudSection() {
  if (!cloud.on) return `<section class="set"><h2>Spoločná zbierka</h2><p class="hint">Spoločná zbierka ešte nie je zapnutá, recepty sú zatiaľ len v tomto zariadení. Zapne sa po nastavení podľa návodu.</p></section>`;
  if (!cloud.user) return `<section class="set" id="cloud"><h2>Spoločná zbierka</h2><p class="hint">Prihlás sa e-mailom a heslom, ktoré máš pre kuchárku. Potom uvidíte obe tie isté recepty a nákupný zoznam na všetkých zariadeniach.</p>
<form id="loginForm" class="login" novalidate><input id="lEmail" type="email" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" placeholder="E-mail" aria-label="E-mail" value="${esc(st.lEmail || '')}"><input id="lPass" type="password" autocomplete="current-password" placeholder="Heslo" aria-label="Heslo"><span class="err" id="lErr" hidden></span><p class="row-btns"><button class="btn pri" type="submit">Prihlásiť sa</button></p><button type="button" class="linkbtn" id="lReset">Zabudla som heslo</button></form></section>`;
  return `<section class="set" id="cloud"><h2>Spoločná zbierka</h2><p><span class="status">Zapnutá</span></p><p class="hint">Prihlásená ako ${esc(cloud.user.email)}. Recepty, obľúbené a nákupný zoznam sa zdieľajú a synchronizujú medzi vami. Funguje aj bez internetu, zmeny sa odošlú, keď bude spojenie.</p><p class="row-btns"><button class="btn" id="logoutBtn">Odhlásiť sa</button></p></section>`;
}
function settingsView() {
  return `<div class="pad"><div class="listhead"><h1>Nastavenia</h1></div>
${cloudSection()}
<section class="set"><h2>AI sken receptov</h2>
<p class="hint">${cloud.on ? 'Sken číta recept z fotky pomocou Gemini od Googlu cez váš Firebase projekt. Netreba žiadny kľúč a pri bežnom používaní je zadarmo.' : 'AI sken bude fungovať po zapnutí spoločnej zbierky.'}</p></section>
<section class="set"><h2>Záloha receptov</h2>
<p class="hint">${cloud.user ? 'Recepty sú bezpečne v spoločnej zbierke. Zálohu si môžeš pre istotu uložiť do Súborov.' : 'Zálohu si ulož do Súborov alebo ju pošli do druhého zariadenia, tam ju načítaš.'} Pri načítaní sa recepty pridajú k existujúcim.</p>
<p class="row-btns"><button class="btn" id="exportBtn">${ic('download')}Uložiť zálohu</button><button class="btn" id="importBtn">${ic('upload')}Načítať zálohu</button></p></section>
<section class="set"><h2>Ukážkové recepty</h2><p class="hint">Pridá 9 ukážkových receptov, ktoré môžeš neskôr zmazať.</p><p><button class="btn" id="loadSamples">Načítať ukážkové recepty</button></p></section>
<section class="set"><h2>Vymazať všetko</h2><p class="hint">${cloud.user ? 'Zmaže všetky recepty a nákupný zoznam v spoločnej zbierke, teda aj u druhej osoby.' : 'Zmaže všetky recepty a nákupný zoznam v tomto zariadení.'}</p><p><button class="btn del" id="wipeBtn">${ic('trash')}<span>Vymazať všetky recepty</span></button></p></section>
<p class="hint" style="margin-top:14px">Digitálna kuchárka · verzia ${VERSION} · ${R.length} ${pl(R.length, 'recept', 'recepty', 'receptov')}${cloud.user ? ' v spoločnej zbierke' : ' v tomto zariadení'}</p></div>`;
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
      p.innerHTML = pick ? recipeView(pick) : `<div class="empty" style="padding-top:120px">${gl('vecera')}<b>${R.length ? 'Vyber recept' : 'Tu sa zobrazí recept'}</b></div>`;
    } else p.hidden = true;
    v.innerHTML = libView(fav);
  } else {
    p.hidden = true; v.classList.add('wide');
    v.innerHTML = st.view === 'pridat' ? addView() : st.view === 'form' ? formView(st.form || {}, st.scanned) : st.view === 'scan' ? scanView() : st.view === 'nastavenia' ? settingsView() : shopView();
  }
  bind();
}
const scanView = () => `<div class="pad"><div class="scanning"><div class="ph" style="background-image:url(${st.img || ''})"></div><h2>Čítam recept…</h2><p class="hint">Hľadám názov, suroviny a postup. Trvá to zvyčajne 10 až 30 sekúnd.</p><button class="btn" id="cancelScan">Zrušiť</button></div></div>`;

/* ---------- udalosti ---------- */
function bind() {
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
      if (ix >= 0) { shop.splice(ix, 1); toast(`${i[2]}: odobraté z nákupu`); }
      else { shop.push({ n: i[2], q: qty(r, i), from: r.t }); toast(`${i[2]}: pridané do nákupu`); }
      save(); render();
    });
    $('#editBtn').onclick = () => { st.form = { id: r.id, t: r.t, c: r.c, s: r.s, min: r.min, ingText: r.ing.map(i => i[0] == null ? `${i[1] ? i[1] + ' ' : ''}${i[2]}` : `${String(+i[0].toFixed(2)).replace('.', ',')} ${i[1]} ${i[2]}`.replace(/\s+/g, ' ')).join('\n'), stText: r.st.join('\n') }; st.scanned = false; st.view = 'form'; render(); scrollTop(); };
    const cb = $('#cookBtn'); if (cb) cb.onclick = () => openCook(r);
    $('#photoBtn').onclick = async () => { const f = await pickImage(false); if (!f) return; try { r.photo = await readImage(f, 900, .75); save(); render(); toast('Fotka uložená'); } catch (e) { toast(e.message); } };
  }
  const sc = $('#scanCam'); if (sc) sc.onclick = () => startScan(true);
  const sf = $('#scanFile'); if (sf) sf.onclick = () => startScan(false);
  const cs = $('#cancelScan'); if (cs) cs.onclick = () => { scanAbort?.abort(); location.hash = 'pridat'; st.view = 'pridat'; render(); };
  const m = $('#manual'); if (m) m.onclick = () => { st.form = { c: st.cat || 'obed' }; st.scanned = false; st.view = 'form'; render(); scrollTop(); };
  const sb = $('#srcBtn'); if (sb) sb.onclick = () => { const w = $('#viewer'); w.querySelector('img').src = st.img; w.hidden = false; };
  $$('[data-pick]').forEach(b => b.onclick = () => $$('[data-pick]').forEach(x => { x.setAttribute('aria-pressed', x === b); x.setAttribute('aria-checked', x === b); }));
  const cf = $('#cancelForm'); if (cf) cf.onclick = () => {
    // Hash sa pri formulári nemení, preto treba prepnúť obrazovku priamo.
    const id = st.form && st.form.id; st.form = null; st.scanned = false; st.img = null;
    const h = id ? 'recept-' + id : 'pridat';
    if (location.hash.slice(1) === h) route(); else location.hash = h;
    scrollTop();
  };
  const rf = $('#rf'); if (rf) rf.onsubmit = e => { e.preventDefault(); saveForm(); };
  const db = $('#delBtn'); if (db) db.onclick = () => {
    if (!db.dataset.armed) { db.dataset.armed = 1; db.lastChild.textContent = 'Naozaj zmazať? Ťukni znova'; return; }
    const id = st.form.id, old = byId(id), ix = R.indexOf(old);
    R = R.filter(x => x.id !== id); st.form = null; st.id = null; save();
    location.hash = 'recepty'; toast('Recept zmazaný', () => { R.splice(ix, 0, old); save(); location.hash = 'recept-' + id; });
  };
  $$('[data-s]').forEach(i => i.onchange = () => {
    const k = +i.dataset.s, x = shop[k];
    i.closest('li').classList.add('gone');
    setTimeout(() => { shop.splice(k, 1); save(); render(); toast(`${x.n}: kúpené`, () => { shop.splice(Math.min(k, shop.length), 0, x); save(); render(); }); }, 220);
  });
  const cl = $('#clearShop'); if (cl) cl.onclick = () => {
    if (!cl.dataset.armed) { cl.dataset.armed = 1; cl.lastChild.textContent = 'Naozaj vyprázdniť?'; return; }
    const old = shop.slice(); shop.length = 0; save(); render();
    toast('Nákupný zoznam vyprázdnený', () => { shop.push(...old); save(); render(); });
  };
  const ai = $('#addItem'); if (ai) ai.onsubmit = e => { e.preventDefault(); const v = $('#newItem').value.trim(); if (v) { shop.push({ n: v, q: '', from: '' }); save(); render(); $('#newItem').focus(); } };
  const lf = $('#loginForm'); if (lf) lf.onsubmit = async e => {
    e.preventDefault(); const em = $('#lEmail').value.trim(), pw = $('#lPass').value, er = $('#lErr');
    st.lEmail = em;
    if (!em || !pw) { er.textContent = 'Vyplň e-mail aj heslo.'; er.hidden = false; return; }
    const btn = lf.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Prihlasujem…';
    try { await sync.login(em, pw); }
    catch (x) { btn.disabled = false; btn.textContent = 'Prihlásiť sa'; er.hidden = false; er.textContent = authMsg(x); }
  };
  const lr = $('#lReset'); if (lr) lr.onclick = async () => {
    const em = $('#lEmail').value.trim(), er = $('#lErr');
    if (!em) { er.textContent = 'Najprv napíš svoj e-mail.'; er.hidden = false; return; }
    try { await sync.resetPassword(em); toast('Poslali sme e-mail na zmenu hesla'); } catch (x) { er.textContent = authMsg(x); er.hidden = false; }
  };
  const lo = $('#logoutBtn'); if (lo) lo.onclick = () => sync.logout();
  const ex = $('#exportBtn'); if (ex) ex.onclick = exportBackup;
  const im = $('#importBtn'); if (im) im.onclick = importBackup;
  const wb = $('#wipeBtn'); if (wb) wb.onclick = () => {
    if (!wb.dataset.armed) { wb.dataset.armed = 1; wb.lastChild.textContent = 'Naozaj vymazať všetko? Ťukni znova'; return; }
    R = []; shop = []; st.id = null; save(); render(); toast('Všetky recepty vymazané');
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
  toast(old ? 'Zmeny uložené' : 'Recept uložený');
}

async function loadSamples() {
  const have = new Set(R.map(r => r.t));
  const add = SAMPLES.filter(s => !have.has(s.t)).map(s => ({ ...structuredClone(s), id: s.id + '-u', fav: false, photo: null }));
  R.push(...add); save(); render(); toast(add.length ? `Pridané ukážkové recepty: ${add.length}` : 'Ukážkové recepty už máš');
}

/* ---------- AI sken ---------- */
let scanAbort = null;
async function startScan(camera) {
  if (!cloud.on) { toast('AI sken funguje po zapnutí spoločnej zbierky'); return; }
  const f = await pickImage(camera); if (!f) { toast('Žiadna fotka nebola vybraná'); return; }
  toast('Fotka prijatá, pripravujem ju…');
  let img;
  try { img = await readImage(f, 1600, .85); } catch (e) { toast('Fotku sa nepodarilo načítať (' + (f.type || 'neznámy formát') + ')'); return; }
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
    toast(e.message || 'Sken sa nepodaril. Skús to znova alebo recept napíš ručne.', null, 9000);
  }
}

/* ---------- záloha ---------- */
async function exportBackup() {
  const data = JSON.stringify({ app: 'digitalna-kucharka', version: 1, exported: new Date().toISOString(), recipes: R, shop }, null, 1);
  const d = new Date(), name = `kucharka-zaloha-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
  const file = new File([data], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Záloha kuchárky' }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('Záloha uložená');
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
      save(); render(); toast(`Načítané recepty: ${n}`);
    } catch { toast('Tento súbor nie je záloha kuchárky'); }
  };
  inp.click();
}

/* ---------- spoločná zbierka ---------- */
function shrink(dataUrl, maxSide, q) {
  return new Promise(res => { const img = new Image(); img.onload = () => { const k = Math.min(1, maxSide / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); }; img.onerror = () => res(null); img.src = dataUrl; });
}
function authMsg(x) {
  const c = String(x && x.code || '');
  if (/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(c)) return 'Nesprávny e-mail alebo heslo.';
  if (/too-many-requests/.test(c)) return 'Príliš veľa pokusov. Skús to o pár minút.';
  if (/network/.test(c)) return 'Nie je internet. Prihlásenie potrebuje spojenie.';
  if (/missing-email/.test(c)) return 'Najprv napíš svoj e-mail.';
  return 'Prihlásenie sa nepodarilo (' + (c || 'neznáma chyba') + ').';
}
function cloudErr(e) {
  if (String(e && e.code).includes('permission-denied')) toast('Tento účet nemá prístup do spoločnej zbierky');
  else toast('Synchronizácia zlyhala, skúsim to znova');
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
      if (j.length > 950000) { r.photo = null; toast('Fotka je príliš veľká, recept sa uložil bez nej'); }
      cloud.synced.set(r.id, JSON.stringify(r)); sync.putRecipe(r).catch(cloudErr);
    }
  }
  for (const id of [...cloud.synced.keys()]) if (!ids.has(id)) { cloud.synced.delete(id); sync.delRecipe(id).catch(cloudErr); }
  const sj = JSON.stringify(shop);
  if (sj !== cloud.shopJson) { cloud.shopJson = sj; sync.putShop(shop).catch(cloudErr); }
}
async function mergeLocal() {
  // Prvé prihlásenie na zariadení: recepty, ktoré tu už boli, sa pridajú do spoločnej zbierky.
  if (settings.mergedFor === cloud.user.uid) return;
  settings.mergedFor = cloud.user.uid; put('settings', settings).catch(() => { });
  const local = await get('recipes', []), localShop = await get('shop', []);
  const have = new Set(R.map(r => r.id)), titles = new Set(R.map(r => r.t));
  const add = local.filter(r => !have.has(r.id) && !titles.has(r.t));
  const addShop = localShop.filter(x => !shop.some(y => y.n === x.n && y.from === x.from));
  if (!add.length && !addShop.length) return;
  R.push(...add); sortR(R); shop.push(...addShop); pushCloud(); refresh();
  toast(`Do spoločnej zbierky pridané recepty z tohto zariadenia: ${add.length}`);
}
async function startCloud() {
  if (!cloud.on) return;
  try {
    await (cloud.initP = sync.init({
      onUser: async u => {
        const was = cloud.user; cloud.user = u; cloud.ready = false; cloud.synced = new Map(); cloud.shared = {};
        if (u) { R = []; shop = []; if (!was) toast('Prihlásená do spoločnej zbierky'); }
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
      onShared: d => { cloud.shared = d || {}; },
      onError: cloudErr
    }));
  } catch (e) { cloud.on = false; console.warn(e); toast('Spoločnú zbierku sa nepodarilo načítať'); refresh(); }
}

/* ---------- varenie ---------- */
let wake = null;
async function lockScreen() { try { wake = await navigator.wakeLock?.request('screen'); } catch { wake = null; } }
function openCook(r) { st.cookIx = 0; $('#cook').hidden = false; lockScreen(); drawCook(r); }
function drawCook(r) {
  const n = r.st.length, i = st.cookIx, el = $('#cook');
  el.innerHTML = `<div class="bar"><b>${esc(r.t)}</b><button class="iconbtn" id="cClose" aria-label="Ukončiť varenie">${ic('close')}</button></div>
<div><div class="prog" aria-hidden="true">${r.st.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div><span class="awake"><b class="num">Krok ${i + 1} z ${n}</b>${wake || 'wakeLock' in navigator ? ic('sun') + 'Obrazovka zostane zapnutá' : ''}</span></div>
<button class="cstep" id="cTap" aria-label="${i < n - 1 ? 'Ďalší krok' : 'Dokončiť'}"><p>${esc(r.st[i])}</p>${i < n - 1 ? '<span class="ctap">Ťukni kdekoľvek na text pre ďalší krok</span>' : ''}</button>
<div class="cnav"><button class="btn" id="cPrev" ${i ? '' : 'disabled'}>${ic('back')}Späť</button><button class="btn pri" id="cNext">${i < n - 1 ? 'Ďalší krok' : 'Hotovo, dobrú chuť'}</button></div>`;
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
  else if (['recepty', 'oblubene', 'pridat', 'nakup', 'nastavenia'].includes(h)) { st.view = h; if (!['recepty', 'oblubene'].includes(h)) st.id = null; }
  closeCook(); render(); if (!desk()) scrollTop();
}

async function start() {
  try {
    [R, shop, settings] = await Promise.all([get('recipes', []), get('shop', []), get('settings', { apiKey: '' })]);
  } catch { toast('Úložisko nie je dostupné. Recepty sa neuložia.'); }
  navigator.storage?.persist?.().catch(() => { });
  $('#viewer').onclick = () => { $('#viewer').hidden = true; };
  addEventListener('hashchange', route);
  matchMedia('(min-width:960px)').addEventListener('change', render);
  route();
  startCloud();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => { });
}
start();
