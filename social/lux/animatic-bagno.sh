#!/usr/bin/env bash
# Animatic „Care baie?” 1–5 din cadrele gratuite (vid-lux/stills/bagno-lux-*/hero.jpg). Fără muzică, fără AI; text placeholder.
# Rulare din rădăcina ebanist-app:  bash social/lux/animatic-bagno.sh   → vid-lux/animatic-bagno.mp4
set -e
S=vid-lux/stills; O=vid-lux/animatic; mkdir -p $O
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
i=0
for k in marble noir walnut candela linen; do
  i=$((i+1))
  # camera (864 px din cei 1920) centrată pe fundal întunecat, număr mare sus, întrebarea jos
  ffmpeg -loglevel error -y -loop 1 -t 1.6 -framerate 30 -i $S/bagno-lux-$k/hero.jpg -vf "crop=1080:864:0:518,pad=1080:1920:0:528:color=0x0b1f17,drawtext=fontfile=$F:text='$i':fontsize=330:fontcolor=white:x=(w-text_w)/2:y=110:shadowcolor=black@0.6:shadowx=4:shadowy=4,drawtext=fontfile=$F:text='Which one?':fontsize=84:fontcolor=white:x=(w-text_w)/2:y=1500,fade=t=in:st=0:d=0.15,format=yuv420p" -c:v libx264 -crf 20 $O/p$i.mp4
done
# final: grila 5 variante + întrebarea pentru comentarii
ffmpeg -loglevel error -y -loop 1 -t 2.4 -framerate 30 -i $S/contact.jpg -vf "scale=1080:-1,pad=1080:1920:0:(oh-ih)/2:color=0x0b1f17,drawtext=fontfile=$F:text='Comment 1-5':fontsize=96:fontcolor=white:x=(w-text_w)/2:y=300,drawtext=fontfile=$F:text='Same bathroom. 5 looks.':fontsize=56:fontcolor=white@0.85:x=(w-text_w)/2:y=1500,format=yuv420p" -c:v libx264 -crf 20 $O/end.mp4
printf "file 'p1.mp4'\nfile 'p2.mp4'\nfile 'p3.mp4'\nfile 'p4.mp4'\nfile 'p5.mp4'\nfile 'end.mp4'\n" > $O/list.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i $O/list.txt -c copy vid-lux/animatic-bagno.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 vid-lux/animatic-bagno.mp4
