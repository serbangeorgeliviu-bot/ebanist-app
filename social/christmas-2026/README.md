# Clip de Crăciun 2026 («26 boards. One tree.»)
12 s, 1080×1920, 24 fps, fără AI generativ. Postat 24.12.2026.
Se rulează din acest folder (ieșirile rămân în afara git):
1. `pip install bpy numpy` (Blender 5.3, Python 3.13), `npm pack @fontsource/fraunces` dezarhivat în `package/`.
2. `python scene.py out=fr step=68.75 w=648 h=1152 spp=8 a=0 b=165`, apoi `a=165 b=289 stride=3` (~35 min pe 4 nuclee).
3. `python music.py` («Deck the Halls», tradițional, aranjament sintetizat), apoi `ffmpeg -i mus.wav -af loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000 mus2.wav`.
4. `node ov.cjs` (textele), `bash mux.sh` → `ebanist-christmas-2026.mp4`.
