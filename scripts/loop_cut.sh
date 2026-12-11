#!/bin/bash
# Usage: loop_cut.sh <in.mp4> <out.mp4> <start1> <end1> [<start2> <end2> ...]
# Cuts one or more segments from a finished episode, 60 ms audio fades at every cut, concat, -14 LUFS, 5.5 Mbps.
set -e
IN=$1; OUT=$2; shift 2
F=""; C=""; i=0
while [ $# -ge 2 ]; do
  a=$1; b=$2; shift 2; d=$(python3 -c "print(round($b-$a,3))"); fo=$(python3 -c "print(round($b-$a-0.06,3))")
  F="$F[0:v]trim=$a:$b,setpts=PTS-STARTPTS[v$i];[0:a]atrim=$a:$b,asetpts=PTS-STARTPTS,afade=t=in:d=0.06,afade=t=out:st=$fo:d=0.06[a$i];"
  C="$C[v$i][a$i]"; i=$((i+1))
done
ffmpeg -loglevel error -y -i "$IN" -filter_complex "${F}${C}concat=n=$i:v=1:a=1[v][a0];[a0]loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -b:v 5500k -maxrate 6000k -bufsize 11000k -pix_fmt yuv420p -r 60 -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
echo "$OUT $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")s $(du -h "$OUT" | cut -f1)"
