/* 大翔興業（taishoukougyou.com）3Dロゴ  ts3d.js
   2026-12-31 作り直し。正式ロゴ（カーポートの下の TS）を部品ごとに立体にして、くるくる回す。色は白黒だけ。
   使い方： <span data-ts3d="head|foot|page"><img src="止め絵" alt=""></span>
     head … ヘッダー（回り続ける・乗せると速く）  foot … フッター（同じ。手でも回せる）
     page … 各ページに1つ（見えたら工事の順に組み上がる → 回る。手で回せる・押すともう一度組み上がる）
     data-ts3d-tone="light"（白い背景用：黒いロゴ）/"dark"（濃い背景用：白いロゴ）を付けた枠だけ動かす。付いていない古い枠は平らな画像のまま
     ヘッダーは <img data-ts3d-cover>、フッターは .co__logo の中のロゴ画像に自動で重なる。各ページの1つは、欄と欄のあいだの空いた帯をさがして自動で置く
   決まり：外の部品（three.js など）は使わない。画面の外・別タブでは止まる。WebGL が無い・「動きを減らす」の人には止め絵のまま。
   直すときは src/ts3d.src.js を直して tools/build.sh（ts3d.js は自動で作られる） */
(function () {
  'use strict';
  var W = window, d = document;
  if (W.__ts3d) return; W.__ts3d = 1;
  var HOST = 'https://daisho-logo3d.vercel.app/', DATA = 'ZR+gAJ4AAABYAh4AAAACAAAAiPsK8BT8DvCg/BTwK/0c8Lf9JPBD/i7wzv458Fr/RfDl/1LwcABh8PsAcPCGAYHwEQKT8JwCpvAmA7rwsQPO8DsE5PDFBPrwTwUS8dkFKvFjBkLx7AZc8XYHdvH/B5HxiAit8REJyvGaCejxIgoI8qsKKPIzC0nyugts8kEMkPLIDLXyTw3c8tUNBPNaDi7z4A5Z82QPhvPoD7TzaxDl8+4QF/RvEUz08BGD9HASvPTuEvj0axM39eYTePVfFL711hQH9koVVfa6Faj2JRYA94oWXvfnFsP3ORct+HwXm/itFwX5xxdh+QsYHfrXF5D6jhen+VIXcPkHFyL5rhbJ+EoWcPjfFRr4bhXJ9/gUfveAFDj3BRT19ogTtvYKE3v2ihJC9gkSC/aHEdj1BRGm9YEQdvX9D0j1eA8c9fMO8fRtDsj05w2g9GANevTZDFX0Ugwx9MsLDvRDC+zzuwrL8zIKq/OqCY3zIQlv85gIUvMPCDXzhgca8/wG//JzBuXy6QXM8l8Fs/LVBJzySwSF8sEDb/I3A1ryrAJF8iICMfKXAR3yDQEL8oIA+fH3/+fxbP/X8eH+xvFW/rfxy/2o8T/9mvG0/I3xKfyA8Z37c/ES+2jxhvpd8fr5U/Fv+Unx4/hA8Vf4N/HM9y/xQPco8bT2IvEo9h3xnPUY8RD1FPGE9BHx+PMP8WzzDvHg8g7xVfIO8czxD/FK8Q/x1vAO8X3wCvGZ7x/xku8B8Xfw4fDM8MvwPfG08L3xnfBE8ojwzvJ08FnzYvDk81Hwb/RC8Pr0NfCG9SrwEfYh8J32GPAp9xLwtPcM8ED4CPDM+AXwWPkD8OT5A/Bw+gTw/PoG8J4AnwAAAJ4AAAABAJ4AAQACAJ4AAgADAJ4AAwAEAJ4ABAAFAJ4ABQAGAJ4ABgAHAJ4ABwAIAJ4ACAAJAJ4ACQAKAJ4ACgALAJ4ACwAMAJ4ADAANAJ4ADQAOAJ4ADgAPAJ4ADwAQAJ4AEAARAJ4AEQASAJ4AEgATAJ4AEwAUAJ4AFAAVAJ4AFQAWAJ4AFgAXAJ4AFwAYAJ4AGAAZAJ4AGQAaAJ4AGgAbAJ4AGwAcAJ4AHAAdAJ4AHQAeAJ4AHgAfAJ4AHwAgAJ4AIAAhAJ4AIQAiAJ4AIgAjAJ4AIwAkAJ4AJAAlAJ4AJQAmAJ4AJgAnAJ4AJwAoAJ4AKAApAJ4AKQAqAJ4AKgArAJ4AKwAsAJ4ALAAtAJ4ALQAuAJ4ALgAvAJ4ALwAwADAAMQAyADAAMgAzADAAMwA0ADAANAA1ADAANQA2ADAANgA3ADAANwA4ADAAOAA5ADAAOQA6ADoAOwA8ADwAPQA+ADwAPgA/AIQAhQCGAIQAhgCHAIQAhwCIAIgAiQCKAIgAigCLAIgAiwCMAIgAjACNAIgAjQCOAIgAjgCPAIgAjwCQAIgAkACRAIgAkQCSAIgAkgCTAIgAkwCUAIgAlACVAIgAlQCWAIgAlgCXAIgAlwCYAIgAmACZAIgAmQCaAIgAmgCbAIgAmwCcAIgAnACdAIgAnQCeADAAOgA8ADAAPAA/ADAAPwBAADAAQABBADAAQQBCADAAQgBDADAAQwBEADAARABFADAARQBGADAARgBHADAARwBIADAASABJADAASQBKADAASgBLADAASwBMADAATABNADAATQBOADAATgBPADAATwBQADAAUABRADAAUQBSADAAUgBTADAAUwBUADAAVABVADAAVQBWADAAVgBXADAAVwBYADAAWABZAIMAhACIAIMAiACeAJ4AMABZAJ4AWQBaAJ4AWgBbAJ4AWwBcAJ4AXABdAJ4AXQBeAJ4AXgBfAJ4AXwBgAJ4AYABhAJ4AYQBiAJ4AYgBjAJ4AYwBkAJ4AZABlAJ4AZQBmAJ4AZgBnAJ4AZwBoAJ4AaABpAJ4AaQBqAJ4AagBrAJ4AawBsAJ4AbABtAJ4AbQBuAJ4AbgBvAJ4AbwBwAJ4AcABxAJ4AcQByAJ4AcgBzAJ4AcwB0AJ4AdAB1AJ4AdQB2AJ4AdgB3AJ4AdwB4AJ4AeAB5AJ4AeQB6AJ4AegB7AJ4AewB8AJ4AfAB9AJ4AfQB+AJ4AfgB/AJ4AfwCAAJ4AgACBAJ4AgQCCAJ4AggCDAAQAAgAAAOABEAAAAAIAKAA087/xr/r+8Xj84PP+9uXzAgADAAAAAgAAAAEABAACAAAA4AEQAAAAAgAvAI/+Dvb/+hP2r/c/9NL8OvQCAAMAAAACAAAAAQAFAAMAAADgARAAAAACADYAkvse8ocBvvIhCOrzIgfp9AP+6fQDAAQAAAADAAAAAQADAAEAAgAEAAIAAADgARAAAAACAD0AW/5S9cEGRvXiBRX2Hv8V9gIAAwAAAAIAAAABAAQAAgAAAOAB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DgAYAA4ADwAYAA8AEAAYABAAEQAYABEAEgAYABIAEwAYABMAFAAYABQAFQAYABUAFgAYABYAFwAaABgA1P5uABoAAgACAL8Bbe+U8qfvpfLY78byAPD08iXwJfNE8FXzV/CH8zvwuvMU8Ofz4u8N9KnvKfRt7zz0Lu9E9O/uQPSy7jH0ee4X9Eju8/Md7snzJu6X80XuZ/Nj7jPze+768pTux/K57qHy8O6S8i7vj/IYABkAAAAYAAAAAQAYAAEAAgAYAAIAAwAYAAMABAAYAAQABQAYAAUABgAYAAYABwAYAAcACAAYAAgACQAYAAkACgAYAAoACwAYAAsADAAYAAwADQAYAA0ADgAYAA4ADwAYAA8AEAAYABAAEQAYABEAEgAYABIAEwAYABMAFAAYABQAFQAYABUAFgAYABYAFwAOAAwALAFuABEAAgACAMYBvPCE8v7whPI88Y3ye/GY8p7xxvJ38fvyS/Ei8xPxN/PW8DfznPAi82zw/fJA8M/yOfCU8oDwjfINAAAAAQANAAEAAgANAAIAAwANAAMABAANAAQABQANAAUABgANAAYABwANAAcACAANAAgACQANAAkACgANAAoACwANAAsADAAOAAwA1P5uABEAAgACAMYBvPCE8v7whPI88Y3ye/GY8p7xxvJ38fvyS/Ei8xPxN/PW8DfznPAi82zw/fJA8M/yOfCU8oDwjfINAAAAAQANAAEAAgANAAIAAwANAAMABAANAAQABQANAAUABgANAAYABwANAAcACAANAAgACQANAAkACgANAAoACwANAAsADAAaABgALAFuABoAAgACAM0BufFm8/Txb/Mv8oPzaPKb85byvvO58u/z0/In9OTyYPTX8pT0sPK/9Hvy4PQ+8vP0/vH59L3x9PR+8eX0QPHP9AbxsvTQ8I30pPBg9InwLfSJ8PfzofDF88zwovME8Y/zQfGB837xb/MYABkAAAAYAAAAAQAYAAEAAgAYAAIAAwAYAAMABAAYAAQABQAYAAUABgAYAAYABwAYAAcACAAYAAgACQAYAAkACgAYAAoACwAYAAsADAAYAAwADQAYAA0ADgAYAA4ADwAYAA8AEAAYABAAEQAYABEAEgAYABIAEwAYABMAFAAYABQAFQAYABUAFgAYABYAFwAaABgA1P5uABoAAgACAM0BufFm8/Txb/Mv8oPzaPKb85byvvO58u/z0/In9OTyYPTX8pT0sPK/9Hvy4PQ+8vP0/vH59L3x9PR+8eX0QPHP9AbxsvTQ8I30pPBg9InwLfSJ8PfzofDF88zwovME8Y/zQfGB837xb/MYABkAAAAYAAAAAQAYAAEAAgAYAAIAAwAYAAMABAAYAAQABQAYAAUABgAYAAYABwAYAAcACAAYAAgACQAYAAkACgAYAAoACwAYAAsADAAYAAwADQAYAA0ADgAYAA4ADwAYAA8AEAAYABAAEQAYABEAEgAYABIAEwAYABMAFAAYABQAFQAYABUAFgAYABYAFwANAAsALAFuABEAAgACANQBx/KL8gbzlvIo88XyCPP98tzyJfOi8jrzY/I68ynyI/P78f7y4vHE8gjymfJG8ovyhvKF8gsADAAAAAsAAAABAAsAAQACAAsAAgADAAsAAwAEAAsABAAFAAsABQAGAAsABgAHAAsABwAIAAsACAAJAAsACQAKAA0ACwDU/m4AEQACAAIA1AHH8ovyBvOW8ijzxfII8/3y3PIl86LyOvNj8jrzKfIj8/vx/vLi8cTyCPKZ8kbyi/KG8oXyCwAMAAAACwAAAAEACwABAAIACwACAAMACwADAAQACwAEAAUACwAFAAYACwAGAAcACwAHAAgACwAIAAkACwAJAAoAFAASACwBbgAaAAIAAgDbARv0IvNa9DbzkfRV87r0gPPE9LjztvTz85P0J/Rj9FH0KvRt9OvzePSs83H0cvNY9EHzMPQd8/zzCfPC8wvzifMu81vzYPM285vzIfPb8xvzEgATAAAAEgAAAAEAEgABAAIAEgACAAMAEgADAAQAEgAEAAUAEgAFAAYAEgAGAAcAEgAHAAgAEgAIAAkAEgAJAAoAEgAKAAsAEgALAAwAEgAMAA0AEgANAA4AEgAOAA8AEgAPABAAEgAQABEAFAASANT+bgAaAAIAAgDbARv0IvNa9DbzkfRV87r0gPPE9LjztvTz85P0J/Rj9FH0KvRt9OvzePSs83H0cvNY9EHzMPQd8/zzCfPC8wvzifMu81vzYPM285vzIfPb8xvzEgATAAAAEgAAAAEAEgABAAIAEgACAAMAEgADAAQAEgAEAAUAEgAFAAYAEgAGAAcAEgAHAAgAEgAIAAkAEgAJAAoAEgAKAAsAEgALAAwAEgAMAA0AEgANAA4AEgAOAA8AEgAPABAAEgAQABEAEwARACwBbgAaAAIAAgDiAdL0jPQP9ZL0TPWj9IP1vfSw9eX00fUX9e/1TPXO9Xz1nvWf9WT1s/Ul9bb15vSr9av0k/V29G/1TfRA9TP0C/Us9ND0YvSz9Jf0mPQRABIAAAARAAAAAQARAAEAAgARAAIAAwARAAMABAARAAQABQARAAUABgARAAYABwARAAcACAARAAgACQARAAkACgARAAoACwARAAsADAARAAwADQARAA0ADgARAA4ADwARAA8AEAATABEA1P5uABoAAgACAOIB0vSM9A/1kvRM9aP0g/W99LD15fTR9Rf17/VM9c71fPWe9Z/1ZPWz9SX1tvXm9Kv1q/ST9Xb0b/VN9ED1M/QL9Sz00PRi9LP0l/SY9BEAEgAAABEAAAABABEAAQACABEAAgADABEAAwAEABEABAAFABEABQAGABEABgAHABEABwAIABEACAAJABEACQAKABEACgALABEACwAMABEADAANABEADQAOABEADgAPABEADwAQAAoACAAsAW4ADQACAAIA6QGG9dTzvfXm8/f1CPTY9UH0m/VT9GH1WfQk9VL0+/Qn9B/18PNM9dPzCAAJAAAACAAAAAEACAABAAIACAACAAMACAADAAQACAAEAAUACAAFAAYACAAGAAcACgAIANT+bgANAAIAAgDpAYb11PO99ebz9/UI9Nj1QfSb9VP0YfVZ9CT1UvT79Cf0H/Xw80z10/MIAAkAAAAIAAAAAQAIAAEAAgAIAAIAAwAIAAMABAAIAAQABQAIAAUABgAIAAYABwAOAAwALAFuABUAAgACAPABmfZa9Nb2bvQK9430Svet9B735fT09g/1vvYs9YH2M/VI9iL1Gvb89P71yfT19ZD0JfZs9Fz2WPQMAA0AAAAMAAAAAQAMAAEAAgAMAAIAAwAMAAMABAAMAAQABQAMAAUABgAMAAYABwAMAAcACAAMAAgACQAMAAkACgAMAAoACwAOAAwA1P5uABUAAgACAPABmfZa9Nb2bvQK9430Svet9B735fT09g/1vvYs9YH2M/VI9iL1Gvb89P71yfT19ZD0JfZs9Fz2WPQMAA0AAAAMAAAAAQAMAAEAAgAMAAIAAwAMAAMABAAMAAQABQAMAAUABgAMAAYABwAMAAcACAAMAAgACQAMAAkACgAMAAoACwAPAA0AqgAoAAgAAgABAMwBQO5k9KDuiPTd7pX0Le+c9DfvoPQ576f0K++99KruSvV77nT1X+579UjuePU47m31M+5H9TTubPQ27mb0DQAOAAAADQAAAAEAAgADAAQAAgAEAAUAAgAFAAYAAgAGAAcAAgAHAAgAAgAIAAkAAgAJAAoAAgAKAAsAAgALAAwADAANAAEADAABAAIADwANAFb/KAAIAAIAAQDMAUDuZPSg7oj03e6V9C3vnPQ376D0Oe+n9CvvvfSq7kr1e+509V/ue/VI7nj1OO5t9TPuR/U07mz0Nu5m9A0ADgAAAA0AAAABAAIAAwAEAAIABAAFAAIABQAGAAIABgAHAAIABwAIAAIACAAJAAIACQAKAAIACgALAAIACwAMAAwADQABAAwAAQACABAADgCqACgACAACAAEA0wGr8FT1vPA+9t3wDvf98Jr38fDR9+Pw5/fQ8Ov30O/a98Lvzve677/3tu+R9sXvdfb97zn2OPDu9ZbwXfWk8FD1DgAPAAAADgAAAAEADgABAAIAAgADAAQAAgAEAAUAAgAFAAYAAgAGAAcAAgAHAAgAAgAIAAkAAgAJAAoAAgAKAAsAAgALAAwAAgAMAA0AAgANAA4AEAAOAFb/KAAIAAIAAQDTAavwVPW88D723fAO9/3wmvfx8NH34/Dn99Dw6/fQ79r3wu/O97rvv/e275H2xe919v3vOfY48O71lvBd9aTwUPUOAA8AAAAOAAAAAQAOAAEAAgACAAMABAACAAQABQACAAUABgACAAYABwACAAcACAACAAgACQACAAkACgACAAoACwACAAsADAACAAwADQACAA0ADgAqACgAqgAoAAgAAgABANoBOPJ69aPy6PUq86n2VPPT9qrzGPfF80v3EvT79xj0DPgT9Bb4APQZ+FvzDvgy8wj4IfP/9xjz2/cW8yj3+/IA9+by7vbe8vL23PL/9tvy6PfJ8gD4oPIE+ELx7/co8ej3JPHf9ybxxfdg8cn2cvFN9nfxwPV+8af1hfGp9Y7xt/XU8VL2DvK/9mDyLveA8k33kfJQ95LyMfd38r/2HfKB9R3yd/Uj8nL1KAApAAAAKAAAAAEAKAABAAIAAwAEAAUAAwAFAAYAAwAGAAcAAwAHAAgAAwAIAAkAAwAJAAoAAwAKAAsAAwALAAwAAwAMAA0AAwANAA4AAwAOAA8AAwAPABAAEgATABQAEgAUABUAFQAWABcAFQAXABgAFQAYABkAFQAZABoAFQAaABsAFQAbABwAFQAcAB0AHQAeAB8AHQAfACAAJgAnACgAJgAoAAIAJgACAAMAJgADABAAJgAQABEAJgARABIAFQAdACAAFQAgACEAFQAhACIAFQAiACMAFQAjACQAFQAkACUAJQAmABIAJQASABUAKgAoAFb/KAAIAAIAAQDaATjyevWj8uj1KvOp9lTz0/aq8xj3xfNL9xL0+/cY9Az4E/QW+AD0Gfhb8w74MvMI+CHz//cY89v3FvMo9/vyAPfm8u723vLy9tzy//bb8uj3yfIA+KDyBPhC8e/3KPHo9yTx3/cm8cX3YPHJ9nLxTfZ38cD1fvGn9YXxqfWO8bf11PFS9g7yv/Zg8i73gPJN95HyUPeS8jH3d/K/9h3ygfUd8nf1I/Jy9SgAKQAAACgAAAABACgAAQACAAMABAAFAAMABQAGAAMABgAHAAMABwAIAAMACAAJAAMACQAKAAMACgALAAMACwAMAAMADAANAAMADQAOAAMADgAPAAMADwAQABIAEwAUABIAFAAVABUAFgAXABUAFwAYABUAGAAZABUAGQAaABUAGgAbABUAGwAcABUAHAAdAB0AHgAfAB0AHwAgACYAJwAoACYAKAACACYAAgADACYAAwAQACYAEAARACYAEQASABUAHQAgABUAIAAhABUAIQAiABUAIgAjABUAIwAkABUAJAAlACUAJgASACUAEgAVAA0ACwCqACgACAACAAEA4QH68iX16/N79Sf0tfU/9OP1QfT59Sb0AfbZ8/n1ofPl9X7z0fVN86v1LPOK9e/yL/Xx8in1CwAMAAAACwAAAAEACwABAAIACwACAAMACwADAAQACwAEAAUACwAFAAYACwAGAAcACwAHAAgACwAIAAkACwAJAAoADQALAFb/KAAIAAIAAQDhAfryJfXr83v1J/S19T/04/VB9Pn1JvQB9tnz+fWh8+X1fvPR9U3zq/Us84r17/Iv9fHyKfULAAwAAAALAAAAAQALAAEAAgALAAIAAwALAAMABAALAAQABQALAAUABgALAAYABwALAAcACAALAAgACQALAAkACgAMAAoAqgAoAAgAAgABAOgBTPOs9NjzzfTg89n05fPw9OjzDvXk8yD13fMk9crzIvWG8wD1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XgBUAF4AXwBUAF8AYABUAGAAYQBUAGEAYgBiAGMAZABiAGQAZQBiAGUAZgBiAGYAZwBiAGcAaABiAGgAaQBiAGkAagBiAGoAawBiAGsAbABiAGwAbQBiAG0AbgBiAG4AbwBiAG8AcAB3AHgAeQB3AHkAegB3AHoAewB3AHsAfAB3AHwAfQB3AH0AfgB3AH4AfwB3AH8AgAB3AIAAgQB3AIEAggB3AIIAgwB3AIMAhAB3AIQAhQB3AIUAhgB3AIYAhwB3AIcAiAB3AIgAiQB3AIkAigB3AIoAiwB3AIsAjAB3AIwAjQCSAJMAlACSAJQAlQCSAJUAlgCSAJYAlwCSAJcAmACSAJgAmQCSAJkAmgCSAJoAmwCSAJsAnACSAJwAnQChAKIAowChAKMApAChAKQApQChAKUApgCsAK0ArgCsAK4ArwCsAK8AsACyALMAtACyALQAtQCyALUAtgCyALYAtwCyALcAuACyALgAuQCyALkAugCyALoAuwCyALsAvACyALwAvQCyAL0AvgCyAL4AvwCyAL8AwACyAMAAwQDGAMcAyADGAMgAyQDGAMkAygDGAMoAywDGAMsAzADGAMwAzQDGAM0AzgDGAM4AzwDGAM8A0ADGANAA0QDGANEA0gDGANIA0wDGANMA1ADGANQA1QDXANgA2QDXANkA2gDXANoA2wDXANsA3ADXANwA3QDXAN0A3gDXAN4A3wDXAN8A4ADXAOAA4QDXAOEA4gDXAOIA4wDXAOMA5ADXAOQA5QDXAOUA5gDXAOYA5wDXAOcA6ADXAOgA6QDqAOsA7ADqAOwA7QDqAO0A7gDqAO4A7wDqAO8A8ADqAPAA8QDqAPEA8gDqAPIA8wDqAPMA9ADqAPQA9QDqAPUA9gDqAPYA9wD5APoA+wD5APsA/AD5APwA/QD5AP0A/gD5AP4A/wD5AP8AAAH5AAABAQH5AAEBAgH5AAIBAwH5AAMBBAH5AAQBBQEPARABEQEPAREBEgEPARIBEwEPARMBFAEPARQBFQEPARUBFgEPARYBFwEPARcBGAEPARgBGQEPARkBGgEPARoBGwEPARsBHAEPARwBHQEPAR0BHgEPAR4BHwEPAR8BIAEPASABIQEPASEBIgEPASIBIwEPASMBJAErASwBLQErAS0BLgErAS4BLwErAS8BMAErATABAwArAQMABAArAQQABQArAQUABgArAQYABwAKAAsAFwAYABkAKAAYACgAKQAYACkAKgAtAC4ARgAtAEYARwAtAEcASABTAFQAYgBTAGIAcABTAHAAcQB2AHcAjQCRAJIAnQCgAKEApgCgAKYApwCrAKwAsACxALIAwQCxAMEAwgDFAMYA1QDFANUA1gDWANcA6QDpAOoA9wDpAPcA+AD4APkABQH4AAUBBgEOAQ8BJAEOASQBJQEOASUBJgEqASsBBwAqAQcACAAJAAoAFwAXABgAKgAsAC0ASABSAFMAcQB1AHYAjQB1AI0AjgB1AI4AjwCQAJEAnQCQAJ0AngCQAJ4AnwCfAKAApwCqAKsAsACqALAAsQDEAMUA1gDEANYA6QANAQ4BJgENASYBJwENAScBKAEpASoBCAApAQgACQAJABcAKgAJACoAKwArACwASAArAEgASQBRAFIAcQB0AHUAjwB0AI8AkAB0AJAAnwB0AJ8ApwB0AKcAqADDAMQA6QDDAOkA+AAMAQ0BKAEMASgBKQEJACsASQBQAFEAcQBQAHEAcgBzAHQAqABzAKgAqQDCAMMA+AALAQwBKQEpAQkASQApAUkASgApAUoASwApAUsATAApAUwATQApAU0ATgBPAFAAcgByAHMAqQCxAMIA+ACxAPgABgGxAAYBBwELASkBTgBOAE8AcgBOAHIAqQCqALEABwGqAAcBCAGqAAgBCQGqAAkBCgGqAAoBCwELAU4AqQALAakAqgASABAAWgAeAAcAAgACAP4Bwur+/+LqBwAE6xAA/uooAOvqQwDV6loAuOpsAJjqdgB36noAVep4ADbqcAAW6mMAFupIACvqLwBD6hkAYOoIAH/q/v+h6vv/EAARAAAAEAAAAAEAEAABAAIAEAACAAMAEAADAAQAEAAEAAUAEAAFAAYAEAAGAAcAEAAHAAgAEAAIAAkAEAAJAAoAEAAKAAsAEAALAAwAEAAMAA0AEAANAA4AEAAOAA8AGQAXAOL/HgAHAAIAAgAHAv3rLAH261AB9OtwAffrkgH967QBAOzWAf3r+AH16xkC5es2As/rUAK162QCmOt3AoDraAJ460gCdOsnAnXrBAJ86+QBjOvGAaLrqwG665MBzut5AdfrXQHT60YBxOs4AdvrLAEXABgAAAAXAAAAAQADAAQABQADAAUABgADAAYABwADAAcACAADAAgACQADAAkACgADAAoACwADAAsADAADAAwADQADAA0ADgADAA4ADwADAA8AEAADABAAEQADABEAEgADABIAEwADABMAFAADABQAFQADABUAFgAWABcAAQAWAAEAAgAWAAIAAwAUABIAbgAeAAcAAgACABAC2+7CAvvuzQIY794CNO/xAkvvBwNg7yADRe80AyrvRgML71MD6u5ZA8nuWAOq7k0Dju47A3buJANh7goDSu7vAl7u3QJ77tACmu7EArvuvgISABMAAAASAAAAAQASAAEAAgASAAIAAwASAAMABAASAAQABQASAAUABgASAAYABwASAAcACAASAAgACQASAAkACgASAAoACwASAAsADAASAAwADQASAA0ADgASAA4ADwASAA8AEAASABAAEQAVABMAnP8eAAcAAgACABkCUOz4AkbsGANF7DMDUOxOA17sbANk7IwDYuytA1bsywND7OQDK+z8AxLs8gMG7NMDAOyzA//rkwME7HED8utqA9nraQPw608DBew2AxvsHgMy7AQDEwAUAAAAEwAAAAEAEwABAAIAEwACAAMAEwADAAQAEwAEAAUAEwAFAAYAEwAGAAcAEwAHAAgAEwAIAAkAEwAJAAoAEwAKAAsAEwALAAwAEwAMAA0AEwANAA4AEwAOAA8AEwAPABAAEwAQABEAEwARABIAMwAxAOL/HgAHAAIAAgAiAmDrSAN+61cDm+tmA7frbQPV62UD6utoA8/rfgO/65cDueu1A7nr1wO46/gDsusZBKTrNgSP61AEdetjBFnrdgQ9624EO+tLBDrrKwQ86wsEOevqAyPrAAQS6xwE/uo3BOfqTwTL6mIErOptBIzqcwRq6nEESuprBCnqYgQs6kUEPeopBFHqDwRp6vgDherlA6Tq2QPF6tMD5+rTAwjr1QMp69gDSOvNAy7rugMT66oD+OqWA+LqfwPN6mMD4OpPA/7qRQMf6z8DQOs/AzEAMgAAADEAAAABADEAAQACAAMABAAFAAMABQAGAAMABgAHAAMABwAIAAMACAAJAAMACQAKAAMACgALAAMACwAMAAMADAANAAMADQAOAAMADgAPAAMADwAQAAMAEAARAAMAEQASAAMAEgATAAMAEwAUABUAFgAXABUAFwAYABUAGAAZABUAGQAaABUAGgAbABUAGwAcABUAHAAdABUAHQAeABUAHgAfABUAHwAgABUAIAAhABUAIQAiABUAIgAjABUAIwAkABUAJAAlABUAJQAmABUAJgAnABUAJwAoABUAKAApACoAKwAsACoALAAtACoALQAuACoALgAvACoALwAwACoAMAAxACoAMQACACoAAgADABQAFQApACkAKgADACkAAwAUAB0AGwDi/x4ABwACAAIAKwJI7WYDXu2BA3XtmgOL7bQDoe3OA7ft6APO7QAE4+0WBPTtLgTf7TEExO0fBKbtDQSn7TEEpO1RBJ/tcwSV7ZEEiu2yBG7tpgRY7Y4ERO10BDXtVgQv7TYEMO0VBDrt9gNI7dcDUe25A03tmwNB7X4DLu1fAxsAHAAAABsAAAABABsAAQACABsAAgADABsAAwAEABsABAAFABsABQAGABsABgAHABsABwAIABsACAAJABsACQAKABsACgALABsACwAMABsADAANAA0ADgAPAA0ADwAQAA0AEAARAA0AEQASAA0AEgATAA0AEwAUAA0AFAAVAA0AFQAWAA0AFgAXAA0AFwAYAA0AGAAZAA0AGQAaAA0AGgAbABgAFgAoAB4ABwACAAIANAJ77gcEm+4UBLjuJgTS7jwE6e5VBNrubgS+7n8Enu6JBHzuiwRb7ooEOe6HBEnuowRY7sAEPu67BC3unAQZ7oAEA+5lBO7tSQTY7S4E0e0RBPXtEwQV7gwEN+4FBFnuAwQWABcAAAAWAAAAAQAWAAEAAgAWAAIAAwAWAAMABAAWAAQABQAWAAUABgAWAAYABwAWAAcACAAWAAgACQAWAAkACgAKAAsADAAKAAwADQAKAA0ADgAKAA4ADwAKAA8AEAAKABAAEQAKABEAEgAKABIAEwAKABMAFAAKABQAFQAKABUAFgAaABgAZAAeAAcAAgACAD0Cw+uXBObrlQQI7JgEJ+yfBD/ssQRS7MwEY+zqBG3sCgVv7CwFZ+xNBVnsbAVJ7IwFL+yJBR/saQUR7EoFB+wpBfzrCwXq6/oEyev+BKjrAQWG6/4EZOv6BFTr4QRt68gEhuuxBKProAQYABkAAAAYAAAAAQAYAAEAAgAYAAIAAwAYAAMABAAYAAQABQAYAAUABgAYAAYABwAYAAcACAAYAAgACQAJAAoACwAJAAsADAAJAAwADQAJAA0ADgAJAA4ADwAJAA8AEAAJABAAEQARABIAEwARABMAFAARABQAFQARABUAFgARABYAFwARABcAGAARABgACQATABEA2P8eAAcAAgACAEYCMu6dBFXurAR17rcEle7GBLPu2ATN7u8E4O4MBezuLQXy7k4F9O5xBdfuewW37ncFlu5sBXnuWQVf7kEFTO4kBUHuBAU97uEEPe7BBBIAAAABABIAAQACABIAAgADABIAAwAEABIABAAFABIABQAGABIABgAHABIABwAIABIACAAJABIACQAKABIACgALABIACwAMABIADAANABIADQAOABIADgAPABIADwAQABIAEAARABMAEQBGAB4ABwACAAIATwLe6yAF3OtEBdzrZQXY64YFzuumBbzrwgWk69kFh+vpBWjr9AVI6/wFLuvyBTHrzwU1668FP+uPBU7rcQVk61gFf+tEBZ3rNQW86ysFEQASAAAAEQAAAAEAEQABAAIAEQACAAMAEQADAAQAEQAEAAUAEQAFAAYAEQAGAAcAEQAHAAgAEQAIAAkAEQAJAAoAEQAKAAsAEQALAAwAEQAMAA0AEQANAA4AEQAOAA8AEQAPABAAEwARAM7/HgAHAAIAAgBYAkTtngVX7b4Fae3aBXft+gWA7RsGhO09BoHtYAZ57YIGbO2gBlztwAY/7a0GKe2VBhftdwYL7VcGBu01BgftEgYP7fEFHe3RBS7ttAURABIAAAARAAAAAQARAAEAAgARAAIAAwARAAMABAARAAQABQARAAUABgARAAYABwARAAcACAARAAgACQARAAkACgARAAoACwARAAsADAARAAwADQARAA0ADgARAA4ADwARAA8AEAAIAAYAAABUASAAAQAAAFgCIO8+ASj5PgEQ9Jj2GvmY9vD9HgEQAR4BJAV6BKDxegQGAAcAAAAGAAAAAQABAAIAAwABAAMABAABAAQABQABAAUABgBiAF8AAABUASAAAQAAAJQC7ATyAs8E8QKzBO8CmATrAn4E5QJlBN4CTATVAjMEywIaBL8CAQSyAugDpALOA5QCswODApcDcAJ6A1wCaAHkAEz/aP8o/0z/Bv8w/+b+E//I/vb+rP7X/pL+t/56/pf+Zf50/lP+UP5E/iv+OP4D/i/+2v0q/q79KP6A/Sr+Tf0y/hr9Pv7o/E/+uPxk/or8f/5e/J3+NvzA/hH86P7x+xT/1ftE/7/7eP+u+7D/pPvs/6D7OAeg+xgG9vlw/fb51Pmg9kAGoPZoBqH2kAal9rgGrPbfBrX2BQfA9iwHzvZSB932eAfu9p4HAffDBxX36Qcr9w8IQvc2CFv3XAh09+wJgPgfCqL4UQrI+IEK8fivCh352wpN+QQLgfkqC7f5TAvx+WoLLvqEC276mAux+qcL9/qxC0D7tAuM+68L4fugCzT8iAuE/GgL0fw/Cxr9Dwte/dgKnf2aCtb9VgoH/g4KMv7ACVT+bglt/hkJff7ACIL+4AKC/ggE5v9YDOb/oA/yAuwE8gJgAAAAAQBgAAEAAgBgAAIAAwBgAAMABABgAAQABQBgAAUABgBgAAYABwBgAAcACABgAAgACQBgAAkACgBgAAoACwBgAAsADABgAAwADQBgAA0ADgBgAA4ADwBgAA8AEABgABAAEQBgABEAEgBgABIAEwBgABMAFABgABQAFQBgABUAFgBgABYAFwBgABcAGAAYABkAGgAYABoAGwAYABsAHAAYABwAHQAYAB0AHgAYAB4AHwAYAB8AIAAYACAAIQAYACEAIgAYACIAIwAYACMAJAAYACQAJQAYACUAJgAYACYAJwAYACcAKAAYACgAKQAYACkAKgAYACoAKwAYACsALAAYACwALQAuAC8AMAAuADAAMQAuADEAMgAuADIAMwAuADMANAAuADQANQAuADUANgAuADYANwAuADcAOAAuADgAOQAuADkAOgAuADoAOwAuADsAPAAuADwAPQAuAD0APgAuAD4APwAuAD8AQAAuAEAAQQAuAEEAQgAuAEIAQwAuAEMARAAuAEQARQAuAEUARgAuAEYARwAuAEcASAAuAEgASQAuAEkASgAuAEoASwAuAEsATAAuAEwATQAuAE0ATgAuAE4ATwAuAE8AUAAuAFAAUQAuAFEAUgAuAFIAUwAuAFMAVAAuAFQAVQAuAFUAVgAuAFYAVwAuAFcAWAAuAFgAWQAuAFkAWgBaAFsAXABaAFwAXQBeAF8AYABeAGAAGAAtAC4AWgAtAFoAXQBdAF4AGABdABgALQA=';
  var REDUCE = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------- 形 */
  var geo = null;
  function build() {
    if (geo) return geo;
    var s = atob(DATA), n = s.length, u8 = new Uint8Array(n), i;
    for (i = 0; i < n; i++) u8[i] = s.charCodeAt(i);
    var a = new Int16Array(u8.buffer), V = [], I = [], q = 1, end = (a[0] & 65535) + 1, nv = 0;
    function v(x, y, z, nx, ny, nz, m) { V.push(x, y, z, nx, ny, nz, m[0], m[1], m[2], m[3]); return nv++; }
    while (q < end) {
      var np = a[q], nt = a[q + 1], z0 = a[q + 2] / 10, h = a[q + 3] / 10, b = a[q + 4] / 10, col = a[q + 5], ent = a[q + 6], ord = a[q + 7] / 10, P = [], T = [], j, k;
      q += 8;
      for (i = 0; i < np; i++) { P.push([a[q] / 20, a[q + 1] / 20]); q += 2; }
      for (i = 0; i < nt * 3; i++) T.push(a[q++]);
      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      P.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
      var m = [(x0 + x1) / 2, ent === 1 ? y0 : (y0 + y1) / 2, ord, ent + 4 * col], E = [], N = [], M = [];
      for (i = 0; i < np; i++) { var A = P[i], B = P[(i + 1) % np], ex = B[0] - A[0], ey = B[1] - A[1], l = Math.hypot(ex, ey) || 1; E.push([ey / l, -ex / l]); }
      for (i = 0; i < np; i++) {
        var e0 = E[(i + np - 1) % np], e1 = E[i], c = e0[0] * e1[0] + e0[1] * e1[1], sx = e0[0] + e1[0], sy = e0[1] + e1[1], f = 1 / Math.max(.32, 1 + c), sl = Math.hypot(sx, sy) || 1;
        M.push([sx * f, sy * f]); N.push(c > .76 ? [sx / sl, sy / sl] : null);
      }
      /* 前と後ろの面（角の丸みのぶん内側） */
      [1, -1].forEach(function (g) {
        var o = nv;
        for (i = 0; i < np; i++) v(P[i][0] - M[i][0] * b, P[i][1] - M[i][1] * b, z0 + g * h, 0, 0, g, m);
        for (i = 0; i < T.length; i += 3) I.push(o + T[i], o + T[i + 1], o + T[i + 2]);
      });
      /* 横の面と、丸めた角 */
      var R = [[b, h, 1], [b * .29, h - b * .29, .7071], [0, h - b, 0], [0, b - h, 0], [b * .29, b * .29 - h, -.7071], [b, -h, -1]];
      for (i = 0; i < np; i++) {
        j = (i + 1) % np; var na = N[i] || E[i], nb = N[j] || E[i], o = nv;
        for (k = 0; k < 6; k++) {
          var r = R[k], w = Math.sqrt(1 - r[2] * r[2]);
          v(P[i][0] - M[i][0] * r[0], P[i][1] - M[i][1] * r[0], z0 + r[1], na[0] * w, na[1] * w, r[2], m);
          v(P[j][0] - M[j][0] * r[0], P[j][1] - M[j][1] * r[0], z0 + r[1], nb[0] * w, nb[1] * w, r[2], m);
        }
        for (k = 0; k < 10; k += 2) I.push(o + k, o + k + 1, o + k + 2, o + k + 1, o + k + 3, o + k + 2);
      }
    }
    return geo = { v: new Float32Array(V), i: new Uint16Array(I), n: I.length, nv: nv };
  }

  /* ---------------------------------------------------------------- 光と色 */
  var VS = 'attribute vec3 p,n;attribute vec4 m;uniform mat3 R;uniform vec4 C;uniform float T,F;varying vec3 N,Q;varying vec2 O;varying float K,H;' +
    'void main(){float k=floor(m.w/4.),e=m.w-4.*k,t=clamp((T-m.z*.036)/(k==1.?.85:.62),0.,1.),u=1.-t;vec3 q=p,o=n;K=k;O=p.xy;' +
    'float s=1.-u*u*u*(1.-t*1.9);' +                                       /* 少し行きすぎて止まる */
    'if(e<.5){float g=smoothstep(0.,.3,t);q.xy=mix(m.xy,q.xy,g);q.z*=g;q.y+=(1.-s)*(k==1.?230.:150.);}' +
    'else if(e<1.5){q.y=mix(m.y,q.y,s);q.xz*=vec2(1.,step(.001,t));if(t<=0.)q.x=m.x;}' +
    'else{q=mix(vec3(m.xy,q.z*.0),q,s);}' +
    'if(k==1.&&F<0.){q.x=-16.-q.x;o.x=-o.x;}' +                            /* 裏に回ったとき、TS だけ左右を入れ替えて、裏からも TS と読めるようにする */
    'H=abs(o.z);q=R*q;N=R*o;Q=q;gl_Position=vec4(q.x*C.x,q.y*C.y+C.w*(C.z-q.z),(-q.z)*.9,C.z-q.z);}';
  var FS = 'precision highp float;varying vec3 N,Q;varying vec2 O;varying float K,H;uniform vec4 C;uniform float D;' +
    'float bx(float v,float c,float w,float s){return smoothstep(w+s,w-s,abs(v-c));}' +
    'float env(vec3 r){float a=atan(r.x,r.z),e=r.y;' +                     /* 撮影スタジオの照明：上の大きな面光源・左右の細長い光・足元の照り返し */
    'return .05+.16*smoothstep(-.5,1.,e)+1.7*bx(e,.90,.16,.12)' +
    '+2.6*bx(a,-.80,.13,.07)*bx(e,.10,.70,.25)+1.1*bx(a,-.46,.035,.03)*bx(e,.10,.70,.25)' +
    '+1.8*bx(a,.95,.09,.06)*bx(e,.10,.70,.25)+.8*bx(a,2.5,.5,.3)*bx(e,.2,.6,.3)+.22*bx(e,-.6,.25,.3);}' +
    'void main(){vec3 n=normalize(N),v=normalize(vec3(0.,0.,C.z)-Q);if(dot(n,v)<0.)n=-n;' +
    'float ts=step(.5,K)*step(K,1.5),sd=1.-smoothstep(.35,.95,H);' +       /* ts=TSの文字  sd=厚みの面（正面は0） */
    'n=normalize(n+vec3(Q.x*.0007,Q.y*.0009,0.)*(1.-sd));' +              /* 正面をほんの少しふくらませて、光がすべるように */
    'float nv=max(dot(n,v),0.),l=env(reflect(-v,n)),f=pow(1.-nv,5.),g;' +
    'float df=max(dot(n,normalize(vec3(-.5,.72,.55))),0.),sk=.5+.5*n.y;' +
    'if(D>.5){' +                                                          /* 濃い背景用：正面は白、厚みはグレー */
    'float w=mix(mix(.62,1.08,ts)*(.62+.42*df+.12*sk),mix(.105,.075,ts)*(.12+1.9*df+.5*sk),sd);' +
    'g=w+l*mix(.05,mix(.12,.15,ts),sd)*(1.+3.*f);' +
    '}else{' +                                                             /* 白い背景用：正面は黒、厚みは銀 */
    'float w=mix(mix(.007,.002,ts),mix(.045,.21,ts)*(.22+1.8*df+.5*sk),sd);' +
    'g=w+l*mix(mix(.018,.040,ts),mix(.10,.24,ts),sd)*(1.+6.*f);' +
    '}g=pow(clamp(g/(1.+g*.06),0.,1.),.4545);gl_FragColor=vec4(vec3(g),1.);}';

  function gl0(c) {
    var o = { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power', preserveDrawingBuffer: !!W.__ts3dKeep };
    try { return c.getContext('webgl', o) || c.getContext('experimental-webgl', o); } catch (e) { return null; }
  }
  function sh(g, t, s) { var o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }

  /* ---------------------------------------------------------------- 1つぶん */
  function Logo(el) {
    var self = this, mode = el.getAttribute('data-ts3d'); if (mode === 'mini') mode = 'head'; if (mode === 'show') mode = 'page';
    this.el = el; this.mode = mode; this.a = 0; this.v = 0; this.t = mode === 'page' ? 0 : 9; this.on = false; this.vis = false; this.last = 0; this.drag = null; this.pit = 0; this.pitT = 0;
    this.dark = (el.getAttribute('data-ts3d-tone') || 'dark') === 'dark';
    var c = this.c = d.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;touch-action:pan-y;-webkit-tap-highlight-color:transparent';
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.appendChild(c);
    c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); self.dead = 1; self.show(false); });
    c.addEventListener('webglcontextrestored', function () { self.dead = 0; if (self.init()) self.kick(); });
    if (W.ResizeObserver) new ResizeObserver(function () { self.size(); self.kick(); }).observe(el);
    if (W.IntersectionObserver) new IntersectionObserver(function (es) { self.vis = es[es.length - 1].isIntersecting; self.kick(); }, { threshold: mode === 'page' ? .35 : 0 }).observe(el);
    else this.vis = true;
    d.addEventListener('visibilitychange', function () { self.kick(); });
    this.hands(); this.size(); this.kick();
  }
  Logo.prototype.init = function () {
    var g = this.g = gl0(this.c); if (!g) return false;
    var o = build(), p = g.createProgram(), U = this.u = {}; if (o.nv > 65535) return false;
    g.attachShader(p, sh(g, g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g, g.FRAGMENT_SHADER, FS)); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) { if (W.console) console.warn('ts3d', g.getProgramInfoLog(p)); return false; }
    g.useProgram(p); ['R', 'C', 'T', 'F', 'D'].forEach(function (k) { U[k] = g.getUniformLocation(p, k); });
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, o.v, g.STATIC_DRAW);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, o.i, g.STATIC_DRAW);
    [['p', 3, 0], ['n', 3, 12], ['m', 4, 24]].forEach(function (k) { var l = g.getAttribLocation(p, k[0]); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, k[1], g.FLOAT, false, 40, k[2]); });
    g.enable(g.DEPTH_TEST); g.clearColor(0, 0, 0, 0); this.n = o.n; return true;
  };
  Logo.prototype.size = function () {
    var r = this.c.getBoundingClientRect(), w = r.width, h = r.height; if (!w || !h) return;
    var k = Math.min(W.devicePixelRatio || 1, 3); if (w < 140) k = Math.max(k, 2); while (w * k > 1100) k *= .8;
    this.w = w; this.h = h; this.c.width = Math.round(w * k); this.c.height = Math.round(h * k);
  };
  Logo.prototype.draw = function () {
    var g = this.g, w = this.w, h = this.h; if (!w || this.dead) return;
    var Z = 2500, s = Math.min(w / 650, h / 452), a = this.a, x = this.pit + .075, ca = Math.cos(a), sa = Math.sin(a), cx = Math.cos(x), sx = Math.sin(x);
    g.viewport(0, 0, this.c.width, this.c.height); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.uniformMatrix3fv(this.u.R, false, [ca, sx * sa, -cx * sa, 0, cx, sx, sa, -sx * ca, cx * ca]);
    g.uniform4f(this.u.C, 2 * s * Z / w, 2 * s * Z / h, Z, 0);
    g.uniform1f(this.u.T, this.t); g.uniform1f(this.u.F, ca); g.uniform1f(this.u.D, this.dark ? 1 : 0);
    g.drawElements(g.TRIANGLES, this.n, g.UNSIGNED_SHORT, 0);
  };
  Logo.prototype.show = function (y) {
    this.c.style.opacity = y ? 1 : 0; if (this.onshow) this.onshow(y); var m = this.el.querySelector('img'); if (m) m.style.setProperty('opacity', y ? '0' : '1', 'important');
  };
  Logo.prototype.kick = function () {
    var self = this; if (this.on || !this.vis || d.hidden || this.dead) return;
    if (!this.g && !this.init()) { this.dead = 1; if (this.onfail) this.onfail(); return; }      /* 画面に入って初めて WebGL を用意する */
    this.on = true; this.last = 0;
    requestAnimationFrame(function f(t) {
      if (!self.vis || d.hidden || self.dead) { self.on = false; return; }
      var dt = self.last ? Math.min((t - self.last) / 1000, .05) : .016; self.last = t; self.step(dt); self.draw();
      if (!self.seen) { self.seen = 1; self.show(true); }
      requestAnimationFrame(f);
    });
  };
  var BUILT = 3.6;                                                          /* 組み上がりにかかる秒 */
  Logo.prototype.step = function (dt) {
    this.t += dt; var s = Math.sin(this.a), go = this.mode === 'page' ? Math.min(Math.max((this.t - BUILT + .5) / 1.2, 0), 1) : 1;
    if (this.drag) { this.pit += (this.pitT - this.pit) * Math.min(1, dt * 14); return; }
    this.pitT = 0; this.pit += (0 - this.pit) * Math.min(1, dt * 3);
    var w = (this.hover ? 1.5 : .62) * (1 + 1.7 * s * s) * go;              /* 正面でゆっくり、横を向く所は速く */
    this.v *= Math.exp(-dt * 1.5); this.a += (w + this.v) * dt;
    if (this.mode === 'page' && this.t < BUILT) this.a = -.5 * (1 - Math.min(this.t / BUILT, 1)) * 1;
  };
  Logo.prototype.push = function (k) { this.v = Math.max(-14, Math.min(14, this.v + k)); this.kick(); };
  Logo.prototype.hands = function () {
    var self = this, e = this.el, c = this.c, moved = 0;
    e.addEventListener('pointerenter', function (v) { if (v.pointerType === 'mouse') { self.hover = 1; self.push(2.2); } });
    e.addEventListener('pointerleave', function () { self.hover = 0; });
    if (this.mode === 'head') return;
    c.style.cursor = 'grab';
    c.addEventListener('pointerdown', function (v) { if (v.button) return; self.drag = { x: v.clientX, y: v.clientY, t: v.timeStamp }; moved = 0; self.v = 0; c.style.cursor = 'grabbing'; try { c.setPointerCapture(v.pointerId); } catch (_) { } });
    c.addEventListener('pointermove', function (v) {
      var g = self.drag; if (!g) return; var x = v.clientX - g.x, y = v.clientY - g.y, dt = Math.max(v.timeStamp - g.t, 8);
      moved += Math.abs(x) + Math.abs(y); self.a += x * 2.6 / (self.w || 200); self.v = self.v * .6 + .4 * (x * 2.6 / (self.w || 200)) / dt * 1000;
      self.pitT = Math.max(-.45, Math.min(.45, self.pitT + y * .006)); g.x = v.clientX; g.y = v.clientY; g.t = v.timeStamp;
    });
    function up(v) { if (!self.drag) return; var idle = v.timeStamp - self.drag.t > 90; self.drag = null; c.style.cursor = 'grab'; if (idle) self.v = 0; self.v = Math.max(-14, Math.min(14, self.v));
      if (v.type === 'pointerup' && moved < 6 && self.mode === 'page') { self.t = 0; self.a = -.5; self.v = 0; } }
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    e.addEventListener('click', function (v) { if (moved >= 6) { v.preventDefault(); v.stopPropagation(); } }, true);
    e.addEventListener('dragstart', function (v) { v.preventDefault(); });
  };

  /* ---------------------------------------------------------------- 各ページの置き場所
     欄と欄のあいだの、何も無い帯をさがして、その真ん中に置く。文章・写真には重ねない。ページの高さは変えない（埋め込みの高さは Wix 側で固定）。 */
  function lum(c) { return c && (c[3] === undefined || c[3] > .5) ? (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255 : null; }
  function nums(s) { var m = (s || '').match(/[\d.]+/g); return m && m.map(Number); }
  function tone(e) {                                                        /* その欄の地の明るさ（0=黒 1=白）。写真の地は使わない */
    for (; e && e.nodeType === 1; e = e.parentNode) {
      var s = getComputedStyle(e), g = s.backgroundImage, l;
      if (/url\(/.test(g)) return null;
      if (/gradient/.test(g)) { var a = (g.match(/rgba?\([^)]*\)/g) || []).map(nums).map(lum).filter(function (x) { return x !== null; }); if (a.length) return Math.max.apply(0, a) - Math.min.apply(0, a) > .4 ? null : a[a.length - 1]; }
      l = lum(nums(s.backgroundColor)); if (l !== null) return l;
    }
    return 1;
  }
  function edge(sec, bottom) {                                              /* 欄の中身の、いちばん下（または上） */
    var q = sec.getBoundingClientRect(), v = null, k, r, n, es = sec.querySelectorAll('*');
    for (k = 0; k < es.length; k++) {
      n = es[k]; if (n.closest('[data-ts3d-page],script,style,.dm-bg,noscript')) continue;
      r = n.getBoundingClientRect(); if (r.height < 2 || r.width < 2) continue;
      if (bottom ? r.bottom <= (v === null ? q.top : v) : r.top >= (v === null ? q.bottom : v)) continue;
      var s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none') continue;
      var leaf = /^(IMG|SVG|svg|VIDEO|CANVAS|IFRAME|INPUT|BUTTON|TABLE|HR)$/.test(n.tagName), txt = 0, c;
      if (leaf && s.position === 'absolute' && r.width >= q.width * .95) continue;                       /* 背景の飾り */
      for (c = n.firstChild; c && !txt; c = c.nextSibling) if (c.nodeType === 3 && c.data.trim()) txt = 1;
      var box = r.width < q.width * .97 && (nums(s.backgroundColor) || [0, 0, 0, 0])[3] !== 0 && s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderBottomWidth) + parseFloat(s.borderTopWidth) > 0 && s.borderStyle !== 'none' || /url\(|gradient/.test(s.backgroundImage) && r.width < q.width * .97 || s.boxShadow !== 'none' && r.width < q.width * .97;
      if (!(leaf || txt || box)) continue;
      var u = n.closest('.dm-up,.dm-mi'), o = u ? +(nums(getComputedStyle(u).transform.replace('matrix3d', 'matrix')) || [])[5] || 0 : 0;   /* dm.js が出番前に下へずらしている分は引く */
      if (o < 0 || o > 40) o = 0;
      if (bottom ? r.bottom - o <= (v === null ? q.top : v) : r.top - o >= (v === null ? q.bottom : v)) continue;
      v = bottom ? Math.min(r.bottom - o, q.bottom) : Math.max(r.top - o, q.top);
    }
    return v === null ? (bottom ? q.top : q.bottom) : v;
  }
  function seams() {
    var vw = d.documentElement.getBoundingClientRect().width, H = W.innerHeight, L = [], out = [], i, j;
    var es = d.querySelectorAll('section,header,main>div,.tsk-page>div,body>div>div,footer');
    for (i = 0; i < es.length; i++) { var r = es[i].getBoundingClientRect(); if (r.width >= vw * .93 && r.height > 150) L.push([es[i], r]); }
    L = L.filter(function (a) { return !L.some(function (b) { return a !== b && a[0] !== b[0] && a[0].contains(b[0]) && b[1].height < a[1].height * .97; }); });
    L.sort(function (a, b) { return a[1].top - b[1].top; });
    for (i = 0; i + 1 < L.length; i++) {
      var A = L[i], B = L[i + 1]; if (Math.abs(A[1].bottom - B[1].top) > 60 || A[0].contains(B[0])) continue;
      if (A[1].bottom < H * .06 || A[1].bottom > H * .8) continue;
      var ta = tone(A[0]), tb = tone(B[0]); if (ta === null || tb === null || (ta > .5) !== (tb > .5) || Math.abs(ta - tb) > .3) continue;
      var y0 = edge(A[0], true), y1 = edge(B[0], false);
      out.push({ a: A[0], b: B[0], y: y0, h: y1 - y0, dark: ta < .5 });
    }
    return out;
  }
  function best() {                                                         /* 早めに出てきて、広い帯をえらぶ。せまい帯しか無いページは、その中でいちばん広い所 */
    var H = W.innerHeight, L = seams(), m = null, ph = d.documentElement.getBoundingClientRect().width < 760, full = ph ? 110 : 210;
    [ph ? 74 : 120, 44].forEach(function (min, k) {
      if (!m) L.forEach(function (s) { if (s.h < min) return; s.sc = Math.min(s.h, full) / full - (k ? .2 : .9) * (s.y / H); if (!m || s.sc > m.sc) m = s; });
    });
    return m;
  }

  /* 帯が無いページ（規約・お知らせなど）：最初の見出しのまわりで、何にも重ならない右寄りの所をさがす */
  function corner() {
    var hs = d.querySelectorAll('h1,h2'), vw = d.documentElement.getBoundingClientRect().width, ph = vw < 760, h, t, i, j, g = d.createRange(), R = [], n, w, r, y, x, k, o;
    for (i = 0; i < hs.length && !h; i++) { r = hs[i].getBoundingClientRect(); if (r.height > 9 && r.bottom < W.innerHeight * .8) h = hs[i]; }
    if (!h) {                                                              /* お知らせ（/gaikou-news）は中身が別の枠（daisho-news）で測れないので、見出しの右のあいている所を決め打ち */
      if (!d.querySelector('iframe[src*="daisho-news"]')) return null;
      if (ph) return vw < 420 ? { x: vw - 88, y: 181, w: 70, dark: false } : null;
      r = Math.min(vw / 2 + 536, vw - 24); k = Math.min(250, r - Math.max(vw / 2 - 536, 24) - 790); return k < 100 ? null : { x: r - k, y: 128 - k / 2.92, w: k, dark: false };
    }
    g.selectNodeContents(h); t = g.getBoundingClientRect(); var right = vw - Math.max(t.left, ph ? 12 : 24), y0 = Math.max(6, t.top - 40), y1 = t.bottom + (ph ? 200 : 160), l = tone(h); if (l === null) return null;
    w = d.createTreeWalker(d.body, 4);
    while ((n = w.nextNode())) { if (!n.data.trim() || n.parentNode.closest('script,style,noscript,[data-ts3d-page]')) continue; g.selectNodeContents(n); o = g.getClientRects(); for (j = 0; j < o.length; j++) if (o[j].bottom > y0 - 20 && o[j].top < y1 + 260) R.push(o[j]); }
    n = d.body.querySelectorAll('*');
    for (i = 0; i < n.length; i++) {
      r = n[i].getBoundingClientRect(); if (r.width < 3 || r.height < 1 || r.width > vw * .97 || r.bottom < y0 - 20 || r.top > y1 + 260 || n[i].closest('[data-ts3d-page]')) continue; var s = getComputedStyle(n[i]);
      if (/^(IMG|svg|VIDEO|CANVAS|IFRAME|INPUT|BUTTON|SELECT|TABLE|HR)$/.test(n[i].tagName) || (nums(s.backgroundColor) || [])[3] !== 0 || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || parseFloat(s.borderTopWidth) + parseFloat(s.borderBottomWidth) > 0) R.push(r);
    }
    for (k = ph ? 130 : 260; k >= 56; k -= 6) {
      x = right - k;
      for (y = y0; y < y1; y += 6) { for (j = 0; j < R.length; j++) if (R[j].left < x + k + 4 && R[j].right > x - 8 && R[j].top < y + k / 1.46 + 5 && R[j].bottom > y - 5) break; if (j === R.length) return { x: x, y: y, w: k, dark: l < .5 }; }
    }
    return null;
  }

  /* ---------------------------------------------------------------- 置く */
  function still(el, dark) { var i = el.querySelector('img') || d.createElement('img'); i.alt = ''; i.src = HOST + 'ts-still-' + (dark ? 'dark' : 'light') + '.webp'; i.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain'; el.appendChild(i); }
  function box(mode, dark) {
    var e = d.createElement('span'); e.setAttribute('data-ts3d', mode); e.setAttribute('data-ts3d-tone', dark ? 'dark' : 'light'); e.setAttribute('aria-hidden', 'true'); e.style.cssText = 'position:absolute;display:block;margin:0;padding:0;border:0;background:none';
    return e;
  }
  function go(e) { if (e.__ts3d) return; e.__ts3d = 1; var l = new Logo(e); W.__ts3dLogos.push(l); return l; }

  /* ヘッダー・フッター：元のロゴ画像のうち「TAISHO KOGYO CO., LTD.」の行だけ残して、上に3Dを重ねる。3Dが出せないときは元の画像のまま */
  function cover(img) {
    var a = img.parentNode, foot = !img.hasAttribute('data-ts3d-cover'), e = box(foot ? 'foot' : 'head', foot), l;
    if (foot && !(a.classList && a.classList.contains('co__logo'))) return;
    if (getComputedStyle(a).position === 'static') a.style.position = 'relative';
    function fit() {
      var w = img.offsetWidth || img.width, h = img.offsetHeight || img.height, tiny = !foot && w <= 60, k = foot ? (w > 130 ? 1.32 : 1.2) : 1, H = tiny ? h : foot ? w * k * .695 : h * .875; if (!w) return;
      e.style.width = w * k + 'px'; e.style.height = H + 'px'; e.style.left = img.offsetLeft - w * (k - 1) / 2 + 'px'; e.style.top = img.offsetTop + (tiny ? 0 : h * .875 - H) + 'px';
      if (l && l.seen) img.style.clipPath = tiny ? 'inset(100% 0 0 0)' : 'inset(88% 0 0 0)';
    }
    a.appendChild(e); l = go(e); l.onfail = function () { img.style.clipPath = ''; e.remove(); };
    l.onshow = function (y) { if (y) fit(); else img.style.clipPath = ''; };
    fit(); if (W.ResizeObserver) new ResizeObserver(fit).observe(a); if (!img.complete) img.addEventListener('load', fit);
  }

  /* 各ページに1つ */
  function page() {
    var B = d.body, e, l, S = null, C = null, tm = 0, k;
    if (d.querySelector('[data-ts3d-cover]') || d.querySelector('.co__logo') && !d.querySelector('h1') ) return;    /* ヘッダー・フッターの枠には置かない */
    e = box('page', false); e.setAttribute('data-ts3d-page', ''); e.style.zIndex = 3; e.style.left = e.style.top = 0; e.style.visibility = 'hidden';
    function put() {
      tm = 0; if (W.innerWidth < 260 || W.innerHeight < 700) return;
      if (!(l && l.seen)) { S = best(); C = S ? null : corner(); } else if (C) C = corner() || C;      /* 一度見えたあとは、帯は変えずに位置だけ合わせる */
      if (!S && !C) { e.remove(); return; }
      if (e.parentNode !== B) B.appendChild(e);
      e.style.transform = 'none'; e.style.width = '1000px'; e.style.height = '1000px'; e.style.left = e.style.top = '0px';
      var r = e.getBoundingClientRect(), z = r.width / 1000 || 1, vw = d.documentElement.getBoundingClientRect().width, x, y, w, h;   /* z … ページの縮小（スマホは zoom:.8）を打ち消す */
      if (S) { var y0 = edge(S.a, true), y1 = edge(S.b, false); h = Math.min((y1 - y0) * (vw < 760 ? .84 : .86), vw < 760 ? 118 : 220); if (h < 36) h = 36; w = Math.min(h * 1.46, vw * .8); x = vw / 2 - w / 2; y = (y0 + y1) / 2 - h / 2; }
      else { x = C.x; y = C.y; w = C.w; h = w / 1.46; }
      e.style.width = w / z + 'px'; e.style.height = h / z + 'px'; e.style.left = (x - r.left) / z + 'px'; e.style.top = (y - r.top) / z + 'px'; e.style.visibility = '';
      var dark = (S || C).dark; if (l) { if (!l.seen) l.dark = dark; return; }
      e.setAttribute('data-ts3d-tone', dark ? 'dark' : 'light');
      if (REDUCE) { still(e, dark); return; }
      l = go(e); l.onfail = function () { still(e, l.dark); };
    }
    function later(ms) { clearTimeout(tm); tm = setTimeout(put, ms || 120); }
    put(); W.addEventListener('load', function () { later(60); }); if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { later(60); });
    [900, 2500, 6000].forEach(function (t) { setTimeout(put, t); }); W.addEventListener('resize', function () { later(); });
    if (W.ResizeObserver) { k = B.offsetHeight + '/' + B.offsetWidth; new ResizeObserver(function () { var n = B.offsetHeight + '/' + B.offsetWidth; if (n !== k) { k = n; later(); } }).observe(B); }
  }

  /* 親ページ（Wix）から届く画面の位置：スクロールの勢いで少し回す */
  var top0 = null;
  W.addEventListener('message', function (v) {
    var s = v.data && v.data.dsvp; if (!s || !(s.length > 1)) return; var dy = top0 === null ? 0 : s[0] - top0; top0 = s[0];
    if (dy && Math.abs(dy) < 1500) (W.__ts3dLogos || []).forEach(function (l) { if (l.vis && !l.drag && l.t > BUILT) l.push(Math.max(-1.2, Math.min(1.2, Math.abs(dy) * .006))); });
  });

  /* 前からある枠（data-ts3d だけで tone の付いていないもの）は、12月6日からと同じく平らな画像のまま見せる */
  (function () { var s = d.createElement('style'), o = '[data-ts3d]:not([data-ts3d-tone])>'; s.textContent = o + 'img{object-fit:contain!important;opacity:1!important;visibility:visible!important;filter:none!important}' + o + 'canvas{display:none!important}'; (d.head || d.documentElement).appendChild(s); })();

  function start() {
    W.__ts3dLogos = [];
    if (!REDUCE) {
      [].forEach.call(d.querySelectorAll('[data-ts3d][data-ts3d-tone]'), go);
      [].forEach.call(d.querySelectorAll('img[data-ts3d-cover],.co__logo>img[src*="taisho-kogyo-logo"]'), cover);
    }
    page();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
