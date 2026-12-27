#!/bin/sh
# /sites/work: homepages we designed, each playing its own opening, one after the other. Run from the repo root.
cd "$(dirname "$0")/../../site/media" || exit 1
part() { ffmpeg -y -v error $4 -i "$1" -vf "$3,fps=30,tpad=stop_mode=clone:stop_duration=4,trim=duration=3.6,setpts=PTS-STARTPTS,fade=t=in:st=0:d=0.2:color=0x0c0c0e,fade=t=out:st=3.4:d=0.2:color=0x0c0c0e,format=yuv420p" -an -c:v libx264 -crf 23 -preset medium "/tmp/reel-$2.mp4"; }
D="scale=1616:-2,crop=1616:968:0:0"; part sites/intro/petrified-giants-desktop.mp4 d1 "$D"; part sites/intro/rueda-desktop.mp4 d2 "$D"; part sites/et-desktop.mp4 d3 "scale=1616:-2,crop=1616:856:0:0,pad=1616:968:0:0:0xB23323" "-ss 1"
P="scale=990:-2,crop=990:1180:0:0"; part sites/intro/petrified-giants-phone.mp4 p1 "$P"; part sites/intro/rueda-phone.mp4 p2 "$P";
# the loop starts and ends in the middle of the first one, so the still picture and the first frame are the same
cut() { ffmpeg -y -v error $2 -i "/tmp/reel-$1.mp4" $3 -c:v libx264 -crf 21 -preset medium -r 30 "/tmp/reel-$4.mp4"; }
join() { n=$1; shift; : > /tmp/reel.txt; for x in "$@"; do echo "file /tmp/reel-$x.mp4" >> /tmp/reel.txt; done; ffmpeg -y -v error -f concat -safe 0 -i /tmp/reel.txt -c copy -movflags +faststart hero/work-$n.mp4; ffmpeg -y -v error -i hero/work-$n.mp4 -frames:v 1 -quality 86 hero/work-$n.webp; ffprobe -v error -show_entries stream=width,height,duration -of csv=p=0 hero/work-$n.mp4; }
cut d1 "-ss 1.8" "" da; cut d1 "" "-t 1.8" db; join desktop da d2 d3 db; cut p1 "-ss 1.8" "" pa; cut p1 "" "-t 1.8" pb; join phone pa p2 pb
