# EP01 — „I asked Claude to hide my office.”
16 s, 1080×1920, buclă. Un perete de nuc se montează în fața unui birou; radiografia arată ce e în spate; ușile se deschid, camera intră în birou și în monitor, unde se vede chiar primul cadru.

Două proiecte reale (`spec.cjs`): peretele — 10 corpuri, 82 de panouri; biroul — 6 corpuri, 71 de panouri. `SC.check`: 0 abateri, 0 ciocniri. Trecerea e un corp cu două uși și fără spate. Cotele sunt `verificat:false`; zidul, ușa din zid și decorul sunt numai desen.

```
node export.cjs <geo>                                   # aplicația: construiește, verifică, exportă
python scene.py <geo> <assets> <out> screen             # imaginea monitorului; apoi screen2 pentru recursie
python scene.py <geo> <assets> <out> range 0 480 1 720 1280 8
python audio.py <out>/events.json <sfx> a.wav
python cut.py <out> a.wav <dosarul Inter .otf> clip.mp4
```
Cere `bpy` 5.3, numpy, scipy, Pillow, ffmpeg. `assets/` (Poly Haven, CC0): `m/<model>/<model>.gltf`, `t/<textură>_Diffuse.jpg`. `sfx/`: efecte din biblioteca vidIQ (hit1, hit2, hollow, block1, knock3, drawer, book, boom, whoosh, switch); nu se pun în repo.
