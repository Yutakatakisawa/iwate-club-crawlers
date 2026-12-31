# 瀧澤屋根工業トップ：見た目の直し（2026/12/31）

| 直した所 | 場所 |
|---|---|
| 「どこが気になりますか？」の字・点・ボタン | Vercel `takisawa-top` の `soudan.html` |
| 太陽光パネル ROOF1（右上に小さく） | `takisawa-top` の `head.html` と、Wixのカスタムコード「トップ 先出しヒーローのスマホ縮小」（必ず両方） |
| 年末年始のお知らせ | Wixのカスタムコード「トップ 年末年始のお知らせ」 |
| ヘッダーの二重文字 | Wixのカスタムコード「ヘッダーを先に出す（Tロゴ・スマホ4リンク）」 |

置きかえの中身は、すべて `patch.mjs` にある。`build.mjs` は Vercel のビルドで動き、公開中の元に当てて出す。

注意：元の `takisawa-pages`（手元のパソコン）には入っていない。そこから `takisawa-top` を出し直す前に、`patch.mjs` の `head` と `soudan` を当てること。

本番：`dpl_5S3QVRs7tfw14cKKgBMCnJxUAA1r` / 1つ前（戻すとき）：`dpl_FaerjJUj73upQRzZFjLY79iQMjTq`
