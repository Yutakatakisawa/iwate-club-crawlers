# 雨漏りしやすい場所 TOP10（3Dの家の絵と、雨漏りページのセクション）

| 使う所 | 元のページ | 差し込む物 |
|---|---|---|
| 雨漏りページ `takisawa-amamori.vercel.app/a` | `a.html` の `<section id="ranking">` | `ranking.html`（まるごと入れ替え） |
| ランキングページ `takisawa-amamori-rank.vercel.app` | `index.html` の家の絵11枚 | `rank-parts.json`（`patch.mjs` の `rank()` で入れ替え） |

画像は `img/` を、それぞれの `img/t10/` に置く。

## 直し方
- 文章・リンク・番号の位置：`gen.py` の `SPOTS` / `PIN` / `ZOOM` → `python3 gen.py && python3 gen_rank.py && python3 manifest.py`
- 見た目：`t10.css`、動き：`t10.js` → 同上
- 家の絵：`3d/house.py`（Blender の Python `bpy`。`python house.py <素材> <出力> --name main --w 2400 --samples 150`）。
  カメラや家の形を変えたら、出力の `main.json`・`s1.json`〜`s10.json` を `3d/` に置き直す（赤い線の位置）。
  素材は ambientCG の CC0（Bricks059 / Concrete034 / Gravel022 / Grass004 / WoodFloor051）。

## 高さの決まり（Wix の枠は高さが固定）
雨漏りページ全体は、スマホ（幅320）で 24,830px、PC（幅980以上）で 17,300px まで。
このセクションは、どの順位を押しても高さが変わらない作りにしてある。

## 公開
`deploy-build.mjs` を Vercel のビルドで動かす。元のページが `manifest.json` の `base` と違うときは止まる。

## 2027-01 に足した欄

- 雨漏り修理のページ（takisawa-amamori の `/a`）：`#ima`（いま漏れている方へ）、`#chosa`（調べ方・3Dの断面図）、`#kouji`（部分修理の工事のやり方）
- 仙台の雨漏りのページ（takisawa-sendai の `/sendai-amamori`）：`#basho`（3Dの家で6か所）、`#chosa`（3Dの断面図）、`#kouji`（天窓の直し方）
- 文章は `gen_add.py`、見た目は `add/add.css`。`python3 gen_add.py && python3 manifest.py` で書き出す。差し込みは `patch.mjs` の `serviceAdd` / `sendaiAdd`
- 手元で見る：`node preview.mjs <いまの雨漏りページ> <いまの仙台ページ> <出力先>`
- 断面図：`3d/cut.py`（描く）→ `3d/cut_finish.py`（影と切り抜き）→ `img/cut-*.webp`、`3d/cut.json`（番号の位置）
- 高さが変わったら、Wix の埋め込み「雨漏りページ・仙台雨漏り 枠の高さ（1/1）」の数字も直す
