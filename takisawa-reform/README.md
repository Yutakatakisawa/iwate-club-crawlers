# 屋根リフォームのページ（takisawa-reform.vercel.app）の変更分

「屋根材を、3Dで着せ替えて選ぶ。」の欄を作り直したもの。

- `src/index.html` … ページ本体（この欄の HTML・CSS・操作）
- `src/yz2/js/` … 3D（view.js＝画面と操作、cam.js＝なぞる動き、light.js＝光と空、house.js・yard.js・green.js＝家と庭、roof.js・relief.js＝屋根材の形と質感、rw.js＝裏での計算）
- `src/yz2/th/` … 屋根材と色の小さい絵、`src/yz2/st/` … 3D が使えない端末に出す絵
- `manifest.json` … 公開するファイルの一覧と指紋、`build.mjs` … 組み立て

写真・動画・前の3D（`yz/`）は公開中のものをそのまま使う。次に直すときは、必ずこの `src/index.html` をもとにすること。
