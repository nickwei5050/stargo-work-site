#!/bin/bash
# $1 frames dir, $2 out.webm, $3 kbps, $4 tile-columns
set -e
cd /tmp/film/smart
C=(-framerate 30 -start_number $(ls $1 | head -1 | cut -d. -f1) -i "$1/%05d.png" -vf "scale=out_color_matrix=bt601:out_range=tv,format=yuv420p,setsar=1" -c:v libvpx-vp9 -b:v ${3}k -g 600 -auto-alt-ref 1 -lag-in-frames 25 -row-mt 1 -tile-columns $4 -colorspace bt470bg -color_range tv -an)
ffmpeg -v error -y "${C[@]}" -pass 1 -passlogfile "$2.log" -deadline good -cpu-used 4 -f webm /dev/null
ffmpeg -v error -y "${C[@]}" -pass 2 -passlogfile "$2.log" -deadline good -cpu-used 1 "$2"
