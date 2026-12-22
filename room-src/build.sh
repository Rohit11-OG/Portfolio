#!/usr/bin/env bash
# Rebuilds every room asset into client/public/room, and the social preview client/public/og.jpg. Needs Blender 5.3 and Python with Pillow and numpy.
#   bash room-src/build.sh [stills|film|all]      BLENDER=/path/to/blender to override
set -euo pipefail
cd "$(dirname "$0")/.."
BLENDER="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
WORK="${WORK:-$PWD/room-src/.work}"; OUT="$PWD/client/public/room"; what="${1:-all}"
command -v cygpath >/dev/null && { WORK="$(cygpath -m "$WORK")"; OUT="$(cygpath -m "$OUT")"; }
mkdir -p "$WORK/tex" "$WORK/film" "$WORK/graded" "$OUT"
run() { "$BLENDER" --background --factory-startup --python-exit-code 1 --python "$@"; }
room() { run room-src/room.py -- "$WORK" "$@"; }
python room-src/tex.py "$WORK"
if [ "$what" != film ]; then
  room data 960 1; cp "$WORK/room.json" "$WORK/room.glb" "$OUT/"
  for s in on off; do room "still-$s" 2560 220; python room-src/post.py "$WORK/still-$s.png" "$OUT/room-$s.webp"; done
  python room-src/post.py "$WORK/still-on.png" "$OUT/poster.webp" 960
  python -c "import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=90,method=6)" "$WORK/tex/os.png" "$OUT/os-idle.webp"
  python -c "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').resize((1200,750),Image.LANCZOS).crop((0,14,1200,644)).save(sys.argv[2],quality=88,optimize=True)" "$OUT/room-on.webp" "$OUT/../og.jpg"
fi
if [ "$what" != stills ]; then
  room film 1600 128
  for f in "$WORK"/film/*.png; do python room-src/post.py "$f" "$WORK/graded/$(basename "$f")"; done
  run room-src/encode.py -- "$WORK/graded" "$OUT/zoom-in.mp4"
  run room-src/encode.py -- "$WORK/graded" "$OUT/zoom-out.mp4" reverse
fi
ls -la "$OUT"
