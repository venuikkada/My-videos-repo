#!/usr/bin/env bash
# Builds public/audio/closer_cut.wav (62 s) from the full instrumental.
#   0.00-20.21 s : synth drop (track 2:31.855-2:52.065) - energetic opening, 8 bars
#  20.21-62.00 s : final chorus -> synth lift -> final drop -> song end (track 3:12.245 on)
# Both pieces sit on the same 95 BPM grid; a 30 ms crossfade hides the splice.
set -euo pipefail
SRC="${1:?usage: scripts/make-audio.sh <full instrumental audio file>}"
cd "$(dirname "$0")/.."
mkdir -p public/audio
ffmpeg -hide_banner -loglevel error -y -i "$SRC" -filter_complex "\
[0:a]atrim=start=151.855:end=172.065,asetpts=PTS-STARTPTS[a];\
[0:a]atrim=start=192.245:end=234.065,asetpts=PTS-STARTPTS[b];\
[a][b]acrossfade=d=0.03:c1=tri:c2=tri,volume=-1dB,afade=t=in:st=0:d=0.02,afade=t=out:st=60.75:d=1.25,atrim=duration=62[out]" \
  -map "[out]" -ar 48000 -c:a pcm_s16le public/audio/closer_cut.wav
ffprobe -v error -show_entries format=duration -of csv=p=0 public/audio/closer_cut.wav
