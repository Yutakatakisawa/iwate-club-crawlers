# 屋根リフォームのページ（takisawa-reform.vercel.app）の変更分

「屋根材を、3Dで着せ替えて選ぶ。」の欄を作り直したもの。

- `src/index.html` … ページ本体（この欄の HTML・CSS・操作）
- `src/yz2/js/` … 3D（view.js＝画面と操作、cam.js＝なぞる動き、light.js＝光と空、house.js・yard.js・green.js＝家と庭、roof.js・relief.js＝屋根材の形と質感、rw.js＝裏での計算）
- `src/yz2/th/` … 屋根材と色の小さい絵、`src/yz2/st/` … 3D が使えない端末に出す絵
- `manifest.json` … 公開するファイルの一覧と指紋、`build.mjs` … 組み立て

写真・動画・前の3D（`yz/`）は公開中のものをそのまま使う。

## 3Dの家（2026-12-27 に作り替え）

日本の邸宅ふうの2階建て。寄棟の大屋根と、寄棟の下屋（1階の屋根）の2段。軒の出は900mm、鼻隠しは厚く、軒天は水平で木目。正面の屋根に天窓が1か所。外構は門柱・敷石のアプローチ・2台分の駐車場・植え込み・格子フェンス。

- 形と寸法は `src/yz2/js/house.js` の先頭、棟と雨押え・天窓の水切りは `src/yz2/js/roof.js`、庭は `src/yz2/js/yard.js`、カメラの位置は `src/yz2/js/view.js` の `VIEWS`
- 家の形を変えたら、`src/yz2/st/` の止め絵（104色＋スマホ用1枚）も作り直すこと

## ページ本体（index.html）について

`src/index.html` は 2026-12-27 時点の公開版の写し。このあとも社長のMacから直接公開されることがあるので、組み立てでは index.html をこのリポジトリからではなく公開中のものから取る（`manifest.json` の `live` 側に入れてある）。公開中の index.html が変わっていたら組み立ては止まり、公開中のページは変わらない。そのときは `manifest.json` の指紋を取り直す。
