#!/bin/bash
# renders views in parallel and tiles them: tests/sheet.sh <out.jpg> <columns> name:x,y,z,tx,ty,tz ...
cd "$(dirname "$0")/.."; out=$1; cols=$2; shift 2; export OUT=${OUT:-/tmp}; n=$#; h=$(( (n+1)/2 )); a=("$@")
timeout 150 node tests/look.mjs "${a[@]:0:h}" | grep -v '^load\|{"frame' & [ $n -gt 1 ] && timeout 150 node tests/look.mjs "${a[@]:h}" | grep -v '^load\|{"frame' & wait
f=(); for v in "${a[@]}"; do f+=("$OUT/${v%%:*}.png"); done; python3 -I "$SHEET" "$out" "$cols" "${f[@]}"
