#!/usr/bin/env python3
# manifest.json を作り直す： python3 tools/manifest.py <公開中のファイルを保存したフォルダ>
import hashlib, json, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); L = sys.argv[1]
def walk(r): return {os.path.relpath(os.path.join(d, f), r): hashlib.sha1(open(os.path.join(d, f), 'rb').read()).hexdigest() for d, _, fs in os.walk(r) for f in fs}
live, repo = walk(L), walk('public'); live.pop('vercel.json', None)
m = {'base': {p: s for p, s in sorted(live.items()) if p in repo}, 'live': {p: s for p, s in sorted(live.items()) if p not in repo}, 'repo': dict(sorted(repo.items()))}
b = (json.dumps(m, indent=1) + '\n').encode(); open('manifest.json', 'wb').write(b); print(hashlib.sha256(b).hexdigest(), {k: len(v) for k, v in m.items()})
