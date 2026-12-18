# RoomScan — scanare de cameră pentru Ebanist (iPad / iPhone cu LiDAR)

Aplicație iOS mică (SwiftUI + Apple RoomPlan). Scanezi camera, apeși **Gata**, iar aplicația scoate un
fișier `camera-AAAALLZZ-OOMM.json` (format `ebanist-scan` v1, milimetri) cu pereții, înălțimea și
ușile/ferestrele. În Ebanist: **Releveu → Importă scan**.

Decizie și format: `ebanist-hq/02-decizii/DECIZII.md` (D-242). Cititorul din Ebanist: `app/ebanist-scan.js`
(pur, testat în `test/scan.test.js`). Aici nu se face geometrie de contur: segmentele pleacă brute, iar
Ebanist le leagă, află colțurile și unghiurile.

## Cerințe

- Un Mac cu **Xcode 15 sau mai nou** (gratuit din App Store).
- Un **iPad Pro (2020+) sau iPhone Pro (12 Pro+)** cu LiDAR, iOS/iPadOS 16 sau mai nou. iPad Pro 2024: da.
- Un cablu USB între Mac și iPad (prima instalare).
- Un cont Apple (gratuit ajunge).

## Instalare (o dată)

1. Pe Mac: `brew install xcodegen` (dacă nu ai Homebrew: https://brew.sh).
2. `cd ebanist-app/ios/RoomScan && xcodegen` → apare `RoomScan.xcodeproj`.
3. Deschide `RoomScan.xcodeproj` în Xcode. La **Signing & Capabilities** alege la *Team* contul tău Apple
   (Xcode îl cere dacă nu e adăugat: Xcode → Settings → Accounts).
   Dacă `ro.domusrenov.roomscan` e luat, schimbă *Bundle Identifier* în ceva unic.
4. Pe iPad: **Setări → Confidențialitate și securitate → Mod dezvoltator** → pornit (repornește iPad-ul).
5. Conectează iPad-ul cu cablul, alege-l sus ca destinație în Xcode și apasă **Run** (▶).
6. Prima dată, pe iPad: **Setări → General → VPN și gestionarea dispozitivului** → încredere în contul tău.

Cu cont Apple gratuit, aplicația expiră după **7 zile**: o reinstalezi din Xcode (Run). Fără expirare:
Apple Developer Program (99 $/an) și TestFlight.

### Fără XcodeGen

Xcode → *File → New → Project → iOS → App* (SwiftUI, nume `RoomScan`, iOS 16). Șterge `ContentView.swift`
generat, trage cele patru fișiere din `RoomScan/*.swift` în proiect și adaugă în *Info* cheia
**Privacy - Camera Usage Description** (text la alegere). Restul ca mai sus.

## Folosire

1. Deschide **RoomScan** → **Începe scanarea**. Lumină bună, deschide ușile, mergi încet pe lângă pereți,
   tableta la înălțimea pieptului; acoperă toți pereții și închide bucla.
2. **Gata** → așteaptă procesarea (câteva secunde) → **Trimite / Salvează în Fișiere** → *Salvează în Fișiere*.
3. În Ebanist (Safari, pe același iPad): proiectul → **Releveu → Importă scan** → alege fișierul.
   Pereții intră cu lungimi și unghiuri, înălțimea camerei se completează, ușile și ferestrele apar ca
   goluri («vano») pe pereți. Dacă ai deja pereți, Ebanist întreabă înainte să-i înlocuiască (și se poate
   anula cu *Anulează*).

Să încerci importul fără să scanezi: `exemplu-camera.json` (cameră 4200 × 3100, înălțime 2540, o ușă și o fereastră).

## Ce să știi

- Precizia LiDAR e de ordinul **1–2 cm** pe cameră. Cotele care contează pentru debitare (nișe, goluri
  între pereți) se măsoară în continuare cu telemetrul laser; scanul e punctul de pornire.
- Colțurile intră așa cum le-a găsit scanul (89,3°, nu 90° rotunjit): dacă planul arată un decalaj de
  închidere de câțiva milimetri, e zgomotul scanului, nu o eroare de import.
- Obiectele recunoscute (chiuvetă, frigider etc.) sunt scrise în fișier, dar **nu** se importă încă.
- Pereții curbi (RoomPlan 17+) sunt tratați ca drepți.
- O singură cameră pe scan. Pentru mai multe camere, câte un scan, câte un proiect.
- Codul Swift nu a fost compilat în mediul în care a fost scris (fără Mac): dacă Xcode dă o eroare
  de compilare, trimite textul erorii și se repară.
