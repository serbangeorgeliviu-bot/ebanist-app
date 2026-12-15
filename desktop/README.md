# Ebanist Desktop — spike E0 (D-222)

Shell **Tauri 2** în jurul aplicației web. **Nu modifică `app/`.** Scop: să răspundă la criteriile din `ebanist-hq/01-arhitectura/Ebanist-Enterprise-Arhitectura-v1.md` §8, ca să aleagem între Tauri și Electron pe fapte. Nu e produs: fără licență, fără sync, fără format `.ebanist` în aplicație.

## Ce conține
- `tools/stage.mjs` — construiește `dist/` = `app/` + `fonts/` + `order-rail/` (index.html cere `/fonts/…` și `/order-rail/…` cu cale absolută), **fără `sw.js`**.
- `src-tauri/src/lib.rs` — `write_atomic` (temp + fsync + rotire `.bak1..3` + rename), `read_text`, `pick_open`, `pick_save`, `launch_args`, single-instance, dialog, updater, process. **E1:** comenzile de fișier primesc numai căi *acordate* (alese în dialog sau date de sistem prin dublu-clic), păstrate în `grants.json` din directorul de date al aplicației; numai `.ebanist`/`.json`, scriere numai în `.ebanist`. Teste Rust: `cargo test --lib` (12).
- `src-tauri/src/init.js` — rulează înaintea paginii: rescrie `/api/…` → `https://ebanist.com/api/…` și adaugă panoul de probe (Ctrl+Shift+E).
- `.github/workflows/desktop-spike.yml` — Linux: teste; Windows: NSIS per-user nesemnat 0.0.1 și 0.0.2 (artefact `ebanist-desktop-e0`), cu cheie de updater de unică folosință.

## Rulare locală
```
cd desktop && npm ci && npm run build      # Windows: rezultă src-tauri/target/release/bundle/nsis/
npm test && cargo test --manifest-path src-tauri/Cargo.toml --lib
```
Pentru `tauri build` local cu `createUpdaterArtifacts` e nevoie de `TAURI_SIGNING_PRIVATE_KEY` (cheia din `tauri.conf.json` e de unică folosință; cea reală nu există încă).

## Probe pe Windows (cele care nu se pot face în container)
Instalează `…_0.0.1_x64-setup.exe` din artefact (per-user, nesemnat: SmartScreen va avertiza — notează textul exact), deschide panoul cu **Ctrl+Shift+E** și apasă **Info** apoi **Raport**.
1. Pagina se încarcă, `serviceWorkerRegistrations = 0`, fără bannerul de update, `errors` gol (aici apare un singur mesaj inofensiv „404 la sw.js").
2. 3D: deschide un proiect cu corp, Explodat/Deschis/găuri; urmărește fps-ul din panou și `webglContextLost`. Încearcă pe un PC fără GPU dedicat.
3. **Print**: o foaie A4 și una A3 la „Salvează ca PDF”; compară cu Edge.
4. **Open/Save** `.ebanist`; repornește și vezi că dialogul ține ultimul director; dublu-clic pe un `.ebanist` cu aplicația deschisă → trebuie să apară în panou „single-instance”.
5. **Save** de 4–5 ori (apar `.bak1..3`); **20 MB** într-un director OneDrive; închide forțat în timpul scrierii și verifică că fișierul bun e intact.
6. Login Supabase (email/parolă) în aplicație; sync; lasă 10 min minimizat și verifică Realtime. Verifică și `/api/pro` (CORS pentru `http://tauri.localhost`).
7. **Update**: serverul de test trebuie să fie `https`; pune `latest.json` (din `0.0.2/`, cu URL-ul `HOST-HTTPS-DE-TEST` înlocuit) + `…_0.0.2_x64-setup.exe` pe un host https și schimbă `endpoints` din config. Apasă **Update** în panou.
8. Instalare per-user fără drepturi de admin; apoi, după ce există semnătura (Azure Artifact Signing), aceeași instalare semnată.
Dacă 1–5 pică din cauza WebView2 → aceeași probă pe Electron (D-221).

## Constatări deja făcute (în container, Linux)
- `index.html` cere `/fonts/…` și `/order-rail/…` în afara lui `app/`: `frontendDist` nu poate fi `app/` ca atare → `stage.mjs`.
- Aplicația apelează `/api/…` relativ: în shell trebuie rescris spre `https://ebanist.com` (făcut în `init.js`), iar funcțiile Netlify trebuie să accepte originea `http://tauri.localhost` (CORS) — de verificat.
- Aplicația își înregistrează `sw.js` pentru că `http:` e protocolul pe Windows; lipsa fișierului din `dist/` îl face inofensiv.
- (rezolvat în E1) `read_text`/`write_atomic` acceptau orice cale; acum cer acordare prin dialog sau dublu-clic. Butonul **Refuz** din panou încearcă să citească `/etc/hosts` și `win.ini` și trebuie să le refuze.

## Mac
Job `macos` în CI → artefactul `ebanist-desktop-e0-macos` (`.dmg` universal, nesemnat, ne-notarizat). Prima pornire: click-dreapta → Open, sau `xattr -cr /Applications/Ebanist.app`. Motorul e WKWebView (Safari), nu WebView2: rezultatele nu înlocuiesc proba pe Windows. Updater-ul pe Mac nu a fost configurat în spike (nu există `latest.json` pentru `darwin-*`).
## Simulare în container (Linux, Xvfb + WebKitGTK)
Binarul de debug pornește și aplicația se încarcă (ecran de bun venit). Proba `single-instance` nu se poate face acolo: pluginul cere D-Bus, absent în container.
