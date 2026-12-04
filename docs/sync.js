// Spoločná zbierka: Firebase Auth (e-mail + heslo) a Firestore s offline vyrovnávacou pamäťou.
import { FIREBASE_CONFIG } from './firebase-config.js';

let fb, app, auth, fs, ai, unsub = [];
const emu = location.hostname === 'localhost' && new URLSearchParams(location.search).has('emu');
export const enabled = () => !!(FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey);

// Firestore nepodporuje pole v poli, suroviny ukladáme ako objekty.
const toDoc = r => ({ ...r, ing: r.ing.map(([q, u, n]) => ({ q: q ?? null, u: u ?? '', n: n ?? '' })) });
const fromDoc = d => ({ ...d, ing: (d.ing || []).map(i => Array.isArray(i) ? i : [i.q ?? null, i.u ?? '', i.n ?? '']), st: d.st || [] });

export async function init({ onUser, onRecipes, onShop, onShared, onError }) {
  fb = await import('./vendor/firebase.js');
  app = fb.initializeApp(FIREBASE_CONFIG);
  auth = fb.initializeAuth(app, { persistence: [fb.indexedDBLocalPersistence, fb.browserLocalPersistence] });
  let localCache;
  try { localCache = fb.persistentLocalCache({ tabManager: fb.persistentMultipleTabManager() }); } catch { }
  fs = fb.initializeFirestore(app, { ignoreUndefinedProperties: true, ...(localCache ? { localCache } : {}) });
  if (emu) { fb.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); fb.connectFirestoreEmulator(fs, '127.0.0.1', 8080); }
  fb.onAuthStateChanged(auth, u => {
    unsub.forEach(f => f()); unsub = [];
    onUser(u);
    if (!u) return;
    unsub.push(fb.onSnapshot(fb.collection(fs, 'recipes'), { includeMetadataChanges: true }, s => onRecipes(s.docs.map(d => fromDoc(d.data())), s.metadata), onError));
    unsub.push(fb.onSnapshot(fb.doc(fs, 'lists', 'shop'), s => onShop(s.exists() ? s.data().items || [] : [], s.metadata), onError));
    unsub.push(fb.onSnapshot(fb.doc(fs, 'lists', 'settings'), s => onShared(s.exists() ? s.data() : {}), onError));
  }, onError);
}
export const login = (e, p) => fb.signInWithEmailAndPassword(auth, e, p);
export const logout = () => fb.signOut(auth);
export const resetPassword = e => fb.sendPasswordResetEmail(auth, e);
export const putRecipe = r => fb.setDoc(fb.doc(fs, 'recipes', r.id), toDoc(r));
export const delRecipe = id => fb.deleteDoc(fb.doc(fs, 'recipes', id));
export const putShop = items => fb.setDoc(fb.doc(fs, 'lists', 'shop'), { items });
export const putShared = o => fb.setDoc(fb.doc(fs, 'lists', 'settings'), o, { merge: true });
// AI sken cez Gemini (Firebase AI Logic, Gemini Developer API).
export function gemini(params) {
  ai ??= fb.getAI(app, { backend: new fb.GoogleAIBackend() });
  return fb.getGenerativeModel(ai, params);
}
export const isAIError = e => fb && e instanceof fb.AIError;
