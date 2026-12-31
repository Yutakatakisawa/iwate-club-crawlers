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
