# 大翔興業 3Dロゴ（白黒）

taishoukougyou.com のヘッダー・フッター・各ページに出る、回る TS ロゴ。色は白黒とグレーだけ。

| 場所 | 動き |
|---|---|
| ヘッダー | 回り続ける。乗せると速く回る。押すとトップへ |
| フッター | 同じ。手でつかんで回せる。社名の行は元の画像のまま |
| 各ページに1つ | 見えたら、土間 → ブロック → 柱 → 屋根 → フェンス → 木 → TS の順に組み上がって、回る。つかんで回せる。押すともう一度組み上がる |

- 欄と欄のあいだの空いた帯を自動でさがして置く。文章・写真には重ねない。**ページの高さは変えない**（Wix 側で枠の高さが固定のため）。
- 画面の外・別タブでは止まる。「動きを減らす」設定・WebGL が使えない端末では止め絵。
- 外の部品（three.js など）は使っていない。

## ファイル

- `src/ts3d.src.js` 本体 ／ `src/seam.js` 置き場所さがし ／ `src/shape.b64` ロゴの形（`tools/trace.py` → `tools/pack.py` で正式ロゴから作った）
- `tools/build.sh` … `public/ts3d.js` を作る。`tools/still.js` … 止め絵を書き出す
- `public/` … daisho-logo3d.vercel.app に出すもの。`before/` … 差し替える前の版

## 届き方

1. ヘッダー … Wix が読む `daisho-logo3d.vercel.app/header-logo.html`
2. フッターと各ページ … どのページも読む `daisho-fast.vercel.app/m/dm.js` を、Vercel の **daisho-fast のルート設定「ts3d-relay」** で `daisho-logo3d.vercel.app/dm-plus.js` へ中継。中継は元の `dm.js?o=1` と `ts3d.js` を読むだけ。daisho-fast のファイルは変えていないので、Mac から出し直しても消えない。

## 公開

`python3 tools/manifest.py <公開中のファイル>` → コミット・プッシュ → `build.mjs` の先頭の COMMIT（コミット番号）と SUM（manifest.json の SHA-256）を書き込んで、`vercel.json` と2つだけを daisho-logo3d に出す。変えていないファイルは公開中のものを指紋で確かめて引き継ぐ。

2026-12-31 に公開した版：`dpl_3uhAxwgRn2WfQnGbZJZqjYrjWZM5`（コミット e9a6405）

## 戻し方

- 全部やめる：Vercel の daisho-logo3d を `dpl_E6fkrUDgdstKUc8P2757QzYKWeht` に戻し、daisho-fast のルート「ts3d-relay」を切る
- ルートだけ切ると、ヘッダー以外が元に戻る（各ページのうち `ts3d.js` を直接読むページには残る）
