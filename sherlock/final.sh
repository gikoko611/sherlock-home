#!/bin/bash
# sherlock/final.sh [--no-render | scene ids...]: ရှားလော့ဟုမ်း from scenes to a finished file.
#   bash sherlock/final.sh              render every scene (one Chrome at a time), then sound, concat, mux
#   bash sherlock/final.sh title case   re-render only those scenes, then the rest of the chain
#   bash sherlock/final.sh --no-render  only sound + concat + mux
# -> out/sherlock/sherlock_home.mp4 (1080x1920, 30 fps) and out/sherlock/sherlock_home_tg.mp4 (720x1280)
cd "$(dirname "$0")/.." || exit 1
O=out/sherlock
ALL=$(python3 -c "import json; print(' '.join(s['id'] for s in json.load(open('sherlock/timeline.json', encoding='utf-8'))['scenes']))")
if [ "$1" != "--no-render" ]; then for s in ${@:-$ALL}; do node tools_sherlock.mjs --video --scene=$s || echo "RENDER FAILED: $s"; done; fi
node tools_sherlock.mjs --cues || exit 1
python3 tools_sherlock_audio.py || exit 1
: > $O/list.txt; for s in $ALL; do echo "file 'seg/$s.mp4'" >> $O/list.txt; done
ffmpeg -y -v error -f concat -safe 0 -i $O/list.txt -i $O/mix.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $O/sherlock_home.mp4 || exit 1
ffmpeg -y -v error -i $O/sherlock_home.mp4 -vf scale=720:1280:flags=lanczos -c:v libx264 -preset medium -crf 21 -maxrate 2600k -bufsize 5M -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart $O/sherlock_home_tg.mp4
for f in $O/sherlock_home.mp4 $O/sherlock_home_tg.mp4; do ffprobe -v error -show_entries format=duration,size -of csv=p=0 $f; done; ls -la $O/sherlock_home*.mp4
