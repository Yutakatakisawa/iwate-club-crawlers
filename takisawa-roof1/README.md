# Roof-1 のページの「3Dで見る Roof-1」

`/roof1` の中身（Vercel プロジェクト `takisawa-parts` の `r1/main.html`）に、3Dの欄を足すためのもの。

- `parts/` … 欄の HTML・CSS・JS（ここを直す）
- `make.mjs` … 公開中の `r1/main.html` に欄を差し込み、`src/r1/main.html` を作る
- `src/r1y/` … 3D（three.js r170）と止め絵。家は屋根リフォームのページの3Dを元に、2階建ての本体を 12.74m×7.28m（横 +2,730mm・縦 +910mm）に広げ、Roof-1 を南・東・西の3面に葺いたもの。フル64枚・ハーフ37枚＝約9.08kW（ブラック）
- `manifest.json` … 全ファイルの指紋（SHA-1）。`src/` を直したら作り直す
- `build.mjs`・`vercel.json` … Vercel での組み立て。ほかのファイルは公開中のものをそのまま使い、指紋が1つでも違えば止まる。`ROOF1_COMMIT`（このリポジトリのコミット）と `ROOF1_SUM`（`manifest.json` の SHA-256）を渡す

## 気をつけること

- Wix の枠の高さは固定（PC 46,600px・スマホ 41,050px）。中身が超えると、最後のお問い合わせフォームが切れる。今の余りは、スマホ 44px・PC 80px 以上
- 家の寸法や屋根の割り付けを変えたら、文章の枚数と kW、止め絵4枚も直す
- `takisawa-parts` を別の場所の元データから公開し直すと、この欄は消える
