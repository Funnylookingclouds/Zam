#!/bin/bash
# Joins the 8 part renders of "ZAM Lost the Stanley Cup!" into one long-form video under GitHub's 100 MB limit.
set -e
cd "$(dirname "$0")/.."
IN=""; F=""
for k in 0 1 2 3 4 5 6 7; do IN="$IN -i output/zam_cup_ep$k.mp4"; F="$F[$k:v][$k:a]"; done
ffmpeg -y -loglevel error $IN -filter_complex "${F}concat=n=8:v=1:a=1[v][a0];[a0]loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset medium -b:v 2600k -maxrate 3200k -bufsize 5200k -pix_fmt yuv420p -r 60 \
  -c:a aac -b:a 160k -ar 48000 -movflags +faststart output/zam_cup_full.mp4
ls -la output/zam_cup_full.mp4
