#!/bin/sh
# src/ts3d.src.js ＋ src/seam.js ＋ src/shape.b64 → public/ts3d.js
cd "$(dirname "$0")/.." && mkdir -p public && python3 - <<'P'
s=open('src/ts3d.src.js').read().replace('/*SEAM*/',open('src/seam.js').read().strip()+'\n'); s=s.replace('/*DATA*/',open('src/shape.b64').read())
open('public/ts3d.js','w').write(s); print('ts3d.js',len(s.encode()))
P
