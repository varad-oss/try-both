#!/bin/sh
# Join the rendered picture with the voice track: mux.sh picture.mp4 voice-track.wav out.mp4
set -e
ffmpeg -v error -y -i "$1" -i "$2" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$3"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$3"
