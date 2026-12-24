# partea rapidă la 24 fps + partea lentă randată la 8 fps și interpolată
set -e
rm -rf q; mkdir q; n=0; for f in $(seq 165 3 288); do ln -s ../fr/f$(printf %04d $f).png q/$(printf %04d $n).png; n=$((n+1)); done
ffmpeg -v error -y -framerate 8 -i q/%04d.png -vf "minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none" -c:v ffv1 slow.mkv
ffmpeg -v error -y -framerate 24 -i fr/f%04d.png -frames:v 165 -c:v ffv1 fast.mkv
ffmpeg -v error -y -i fast.mkv -i slow.mkv -loop 1 -t 12 -framerate 24 -i ov_title.png -loop 1 -t 12 -framerate 24 -i ov_brand.png -loop 1 -t 12 -framerate 24 -i ov_langs.png -i mus2.wav -filter_complex "
[0:v]setpts=PTS-STARTPTS,format=gbrp[x];[1:v]setpts=PTS-STARTPTS,format=gbrp[y];[x][y]concat=n=2:v=1,scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,format=gbrp,split[a][b];
[b]curves=all='0/0 0.6/0 1/1',gblur=26,format=gbrp[g];[a][g]blend=all_mode=screen:all_opacity=0.55,format=yuv444p,noise=alls=3:allf=t[c];
[2:v]format=rgba,fade=in:st=6.45:d=0.6:alpha=1[t];[3:v]format=rgba,fade=in:st=7.1:d=0.6:alpha=1[r];[4:v]format=rgba,fade=in:st=7.9:d=0.7:alpha=1[l];
[c][t]overlay[d];[d][r]overlay[e];[e][l]overlay,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]" -map "[v]" -map 5:a -t 11.9 -r 24 -c:v libx264 -preset slow -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart ebanist-christmas-2026.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 ebanist-christmas-2026.mp4
