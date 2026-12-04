# Digitálna kuchárka

Súkromná kuchárka pre dvoch. Spoločná zbierka receptov, ktorá funguje na iPhone aj na Macu, s nákupným zoznamom a AI skenom receptu z fotky.

**Appka:** https://janicka953.github.io/digitalna-kucharka/

Je to webová aplikácia (PWA), ktorá sa dá nainštalovať na plochu ako bežná appka, bez App Store. Vzhľad je klasický, svetlý, v pastelovo ružovej a čiernej.

## Čo appka vie

- **Kategórie:** Raňajky, Obed, Večera, Desiata/Olovrant a Pečenie. Hľadať sa dá aj podľa názvu alebo suroviny.
- **Pridanie receptu ručne:** názov, kategória, fotka, počet porcií, čas, suroviny a postup.
- **AI sken z fotky:** odfotíš stránku z kuchárky, kartičku alebo screenshot, Gemini recept prečíta a predvyplní formulár. Pred uložením ho skontroluješ a opravíš, nič sa neuloží samo. Recept v cudzom jazyku sa preloží do slovenčiny.
- **Prepočet porcií:** zmeníš počet porcií a množstvá surovín sa prepočítajú.
- **Obľúbené** recepty.
- **Nákupný zoznam:** suroviny pridáš z receptu po jednej alebo napíšeš ručne. Odškrtnutá položka zmizne, tlačidlo *Vyprázdniť zoznam* vymaže celý zoznam.
- **Režim varenia:** veľké písmo, jeden krok na obrazovke, obrazovka zostane zapnutá.
- **Spoločná zbierka:** po prihlásení vidíte obe tie isté recepty a nákupný zoznam, zmeny sa prejavia hneď.
- **Offline:** appka sa otvorí aj bez internetu a zmeny sa odošlú, keď sa pripojíš.
- **Záloha:** v Nastaveniach sa dajú recepty uložiť do súboru a znova načítať.

## Inštalácia

### iPhone

1. Otvor adresu appky v **Safari**.
2. Ťukni na **Zdieľať** (štvorček so šípkou) a vyber **Pridať na plochu**.
3. Potvrď **Pridať**. Ikona Kuchárky sa objaví na ploche.
4. Otvor appku z plochy a v **Nastaveniach** sa prihlás e-mailom a heslom.

### Mac

1. Otvor adresu appky v **Safari** (macOS Sonoma alebo novší).
2. V menu zvoľ **Súbor → Pridať do Docku**.
3. Appka sa objaví v Docku a v Aplikáciách. Prihlás sa v **Nastaveniach**.

V Chrome sa dá appka nainštalovať cez ikonu inštalácie v adresnom riadku.

## Ako je to postavené

Obyčajné HTML, CSS a JavaScript bez build kroku. Celá appka je v priečinku `docs/`, ktorý zverejňuje GitHub Pages.

| Časť | Čo robí |
|---|---|
| **GitHub Pages** | Hostuje appku z vetvy `main`, priečinok `/docs`. |
| **Firebase Authentication** | Prihlásenie e-mailom a heslom. Účty sa vytvárajú ručne vo Firebase konzole, registrácia v appke nie je. |
| **Cloud Firestore** | Spoločné recepty (kolekcia `recipes`), nákupný zoznam (`lists/shop`) a spoločné nastavenia (`lists/settings`). Má offline vyrovnávaciu pamäť. |
| **Firebase AI Logic** | AI sken cez Gemini (Gemini Developer API). Netreba vlastný API kľúč, pri bežnom používaní je to zadarmo (plán Spark). |
| **IndexedDB** | Bez prihlásenia appka ukladá recepty len v danom zariadení. Pri prvom prihlásení sa pridajú do spoločnej zbierky. |
| **Service worker** | Offline režim, appka sa načíta z uloženej kópie, keď nie je sieť. |

### Nastavenie Firebase

1. Vo [Firebase konzole](https://console.firebase.google.com/) vytvor projekt a pridaj webovú aplikáciu.
2. Konfiguráciu z *Nastavenia projektu → Vaše aplikácie* vlož do `docs/firebase-config.js`. Tieto údaje nie sú tajné, prístup chránia pravidlá Firestore a prihlásenie.
3. **Authentication:** zapni metódu *E-mail/heslo* a v záložke *Users* pridaj oba účty. Do *Authorized domains* pridaj `janicka953.github.io`.
4. **Firestore Database:** vytvor databázu a nastav pravidlá tak, aby čítať a zapisovať mohli len vaše dva e-maily, napríklad:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if request.auth != null
           && request.auth.token.email in ['prvy@email.sk', 'druhy@email.sk'];
       }
     }
   }
   ```

5. **AI Logic:** zapni *Firebase AI Logic* s poskytovateľom *Gemini Developer API*. Ak sken hlási chybu App Check, vypni vynucovanie App Check pre AI Logic.

Bez vyplneného `firebase-config.js` appka funguje len lokálne v zariadení a AI sken je vypnutý.

## Vývoj

Appku stačí spustiť cez ľubovoľný lokálny server, napríklad:

```sh
cd docs
python3 -m http.server 8000
```

a otvoriť http://localhost:8000. Pri adrese `http://localhost:8000/?emu` sa appka pripojí k Firebase emulátorom (Auth na porte 9099, Firestore na 8080), takže sa nedotkneš ostrých dát.

Pri zmenách súborov v `docs/`:

- zvýš `CACHE` v `docs/sw.js` (napr. `kucharka-v4` → `kucharka-v5`), aby si zariadenia stiahli novú verziu,
- uprav `VERSION` v `docs/app.js`, zobrazuje sa dole v Nastaveniach,
- ak pridáš nový súbor, ktorý má fungovať offline, dopíš ho do zoznamu `SHELL` v `docs/sw.js`.

## Nasadenie

V GitHube je v *Settings → Pages* nastavené *Deploy from a branch*, vetva `main`, priečinok `/docs`. Každý merge do `main` sa do pár minút zverejní. Nainštalovaná appka si novú verziu stiahne pri ďalšom otvorení s internetom (niekedy treba appku zavrieť a otvoriť znova).

## Štruktúra projektu

```
docs/                     appka, ktorú zverejňuje GitHub Pages
  index.html              kostra stránky
  styles.css              vzhľad
  app.js                  celá logika appky (zoznamy, recept, formulár, nákup, varenie, nastavenia)
  sync.js                 Firebase: prihlásenie, Firestore, AI Logic
  ai.js                   AI sken: prompt a schéma pre Gemini
  firebase-config.js      konfigurácia Firebase projektu
  samples.js              ukážkové recepty
  sw.js                   service worker pre offline režim
  manifest.webmanifest    údaje pre inštaláciu na plochu
  vendor/firebase.js      zbalené Firebase SDK
  icons/                  ikony appky
design/prototyp.html      pôvodný návrh vzhľadu
DESIGN.md                 dizajnový systém (farby, písmo, komponenty)
PRODUCT.md                popis produktu, používateľov a rozhodnutí
```

## Bezpečnosť

Repozitár je verejný. Nikdy sem nedávaj heslá ani súkromné API kľúče. Konfigurácia Firebase v `firebase-config.js` tajná nie je, dáta chránia pravidlá Firestore, ktoré púšťajú len vaše dva účty.
