# Episoade «Calma Materica»: montaj reutilizabil

Format aprobat de Liviu: EP02 v2 (clipuri AI scurte + scene DINAMICE din aplicația reală + banner final, muzică originală sincronizată pe tăieturi). Aici e rețeta pentru EP03–EP12. Fără credite plătite: clipurile Veo/Gemini se fac separat (`social/house/Veo-Prompturi-EP02-EP12.md`), restul e Playwright + ffmpeg + numpy.

## 1. Episod nou într-o comandă

```bash
node social/house/render/new-episode.cjs --list sufragerie-calma          # corpurile proiectului
node social/house/render/new-episode.cjs EP03 --project sufragerie-calma --module "B01 Sideboard 1" \
     --next "Next: the kitchen →" --hook "2.6 m. One dining table."
```

Scrie `episodes/ep03.json` (segmentele) și `episodes/ep03.scenes.json` (scenele din aplicație). Proiectul = `vid-lux/<id>.proj.json` (`node social/lux/lux-build.cjs <id>`); interfața e în engleză.

## 2. Clipurile AI

Pune în `vid-house/ep03/` clipurile Veo: `EP03_veo_A_wide.mp4` (dolly-in, folosit de două ori, accelerat) și `EP03_veo_C_detail.mp4`. Alt clip = schimbi `src` în segmente. Un segment `ai` are `ss` (secunda de start în clip), `d` (durata pe ecran), `spd` (accelerare), `zoom` (împingere lentă la 16:9), `pan` (panoramare în decupajul 3:4 de la 9:16).

## 3. Scenele din aplicație (`epNN.scenes.json`)

Fiecare scenă = o înregistrare DETERMINISTĂ (ceas virtual, 30 fps, clicuri reale pe butoanele aplicației) făcută de `scene-rec.cjs`. Antetul lui explică toate evenimentele; pe scurt, `tl` e o listă de `{t, …}`:

| eveniment | ce face |
| --- | --- |
| `cur:"#btnExplode"` | mută cursorul la țintă (`d` = durata) |
| `click:"#btnExplode"` | clic real; butoane: `#btnExplode`, `#btnOpen3d`, `#btnHw3d`, `#btnHoles3d`, `#btnDims3d`, `#btnNums3d` (numerele pieselor, 5.179.0) |
| `cam:{yaw,pitch,zoom}` | rotește/apropie camera (`d`, `ease:"io"`) |
| `scroll:{y}` / `scroll:{sel,off}` | derulează pagina |
| `xf:{sel,s,fx,fy,rot}` | zoom pe zone al foii A3 (`rot:-90` o rotește să umple lățimea 9:16) |
| `ov:{wipe,op,zoom}` | scena `compare` (render ↔ Ebanist 3D ↔ listă) |
| `js:"…"` | cod în pagină (ex. `roomOpen=1; draw3D();` = uși și sertare deschise în camera întreagă) |

Tipuri de scenă:
- **corp** (`module:"B03 Base 3"`): Constructor pe tot ecranul, un singur corp. **Zoom util 0,85–1,05; peste 1,2 taie modelul.**
- **camera întreagă** (`module:"*"`): toate corpurile, pereți, podea, decor. Zoom ~1,4–1,6 închisă, ~2,0–2,1 cu uși deschise (după `roomOpen=1` limitele de cadrare se schimbă: la clic se sare cu `cam.zoom` ×1,38 ca să nu «sară» cadrul). La 9:16 folosește blocul `phone` (zoom ~0,9–1,3).
- **foaia A3** (`sheet:"B03 Base 3"`, `view:"summary"`): la 9:16 vederea de ansamblu e rotită 90° (umple lățimea), apoi se revine și se face zoom pe zone; la 16:9 se începe și se termină cu foaia întreagă.
- **comparare** (`compare:{cam,cam9}`, `view:"list"`): două capturi din aceeași cameră (`GL3D.capture` stil `render` și schematic), un strat cu linie de «wipe», apoi se estompează peste lista de tăiere. Camera: `node social/lux/render-still.cjs <proiect> '[{"n":"t","cam":{"eye":[…],"target":[…],"fov":62}}]'` ca să o alegi.
- `phone:{…}` într-o scenă suprascrie cheile ei numai la 9:16.

Probă rapidă a unei scene (o singură scenă, un singur format): `node social/house/render/scene-rec.cjs social/house/render/episodes/ep03.json 16x9 x_room` → `vid-house/app_ep03/x_room_16x9.mp4` (cadrele JPG în `_fr_*`). Render la 1920×960; scenele cu camera întreagă ~1,5 s/cadru în swiftshader, cele cu un corp ~0,5 s/cadru.

## 4. Montajul

```bash
node social/house/render/episode-cut.cjs social/house/render/episodes/ep03.json --check      # validează (durate pe bătaie, scene, clipuri)
node social/house/render/episode-cut.cjs social/house/render/episodes/ep03.json --rec        # înregistrează scenele lipsă, face muzica și montează ambele formate
#   --fmt 16x9 | 9x16   --scenes x_room,x_sheet --force-rec (refă numai acelea)   --force-end (banner nou)   --no-music
```

Ieșire: `vid-house/<out>_16x9.mp4` și `_9x16.mp4` (1920×1080 / 1080×1920, 30 fps, AAC, −14 LUFS). Toate tăieturile cad pe bătaie (120 BPM = 0,5 s): durata fiecărui segment e multiplu de 0,5 s; `--check` o verifică. Muzica (`ep-music.py`, numpy, determinist) se calculează din montaj: `rise` începe build-up-ul, `drop` = prima scenă din aplicație, `fills` = momentele cu fill de clap/snare.

## 5. Banner și «teaser următor»

Ultimul segment (`{"k":"end","d":4.5}`) e bannerul `endcard.cjs`: QR spre Google Play, site, **teaser-ul următorului episod**: `"teaser":"Next: the kitchen →"` (text) și, opțional, `"teaserImg":"ep04/next.jpg"` (cale în `vid-house/`) = o fișă mică «Next episode» cu imaginea. Fără `teaser`, bannerul rămâne fără rând de teaser. Bannerul se refac cu `--force-end`.

## 6. Verificare înainte de predare

Cadre JPG la tăieturi (`ffmpeg -ss <t> -i video.mp4 -frames:v 1 f.jpg`) la ambele formate; nivelul audio (`ffmpeg -i video.mp4 -af ebur128=peak=true -f null -`: ținta −14 LUFS, vârf ≤ −1,5 dBTP). Nimic nu se postează de aici.
