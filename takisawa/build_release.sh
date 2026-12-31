#!/bin/bash
# 公開中のページ（$1=元のindex.htmlがあるフォルダ）に差し込み、公開用の差分と一覧を作る。例: ./build_release.sh /tmp/live --nokb
cd "$(dirname "$0")/src" && L=$1; shift
for k in reform tafron; do mkdir -p ../out/$k; python3 build_page.py $k "$L/v-$k.html" ../out/$k --release "$@" || exit 1; done
