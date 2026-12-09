#!/bin/bash
# $1 frames dir, $2 out.mp4, $3 kbps, $4 ref, $5 maxrate, $6 bufsize
set -e
cd /tmp/film/smart
P="ref=$4:bframes=3:b-adapt=1:b-pyramid=normal:direct=auto:weightb=1:weightp=2:me=hex:subme=8:trellis=2:rc-lookahead=50:keyint=60:min-keyint=6:scenecut=40:mixed-refs=1:8x8dct=1:fast-pskip=1:deadzone-inter=21:deadzone-intra=11:psy-rd=1.00,0.00:aq-mode=1:aq-strength=1.0:qcomp=0.60:qpmin=0:qpmax=69:qpstep=4:ipratio=1.40:open-gop=0:me-range=16:chroma-me=1:partitions=p8x8,b8x8,i8x8,i4x4:threads=6:lookahead-threads=1:cplxblur=20.0:qblur=0.5:ratetol=1.0:mbtree=1:nr=0:cqm=flat:no-dct-decimate=0"
COMMON=(-framerate 30 -start_number $(ls $1 | head -1 | cut -d. -f1) -i "$1/%05d.png" -vf "scale=out_color_matrix=bt601:out_range=tv,format=yuv420p,setsar=1" -chroma_sample_location center -c:v libx264 -preset slow -profile:v high -b:v ${3}k -maxrate ${5}k -bufsize ${6}k -x264-params "$P" -colorspace bt470bg -color_range tv -an)
ffmpeg -v error -y "${COMMON[@]}" -pass 1 -passlogfile "$2.log" -f mp4 /dev/null
ffmpeg -v error -y "${COMMON[@]}" -pass 2 -passlogfile "$2.log" -movflags +faststart "$2"
