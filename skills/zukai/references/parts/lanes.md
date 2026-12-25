## 誰が何をするか

役割ごとの行に、順番の番号つきのカード。左から右へ進む。スマホでは役割ごとに縦に並ぶ（番号で順がわかる）。

```html
<div class="lanes" style="--n:5" role="img" aria-label="あなたが最新を取り込み、Claude が準備して直し、あなたが手元で確かめ、テスト担当が確認する">
  <div class="ln"><span class="lnm"><svg><use href="#person"/></svg>あなた</span><div class="lt"><span class="lc on" style="--s:1"><span class="no">1</span>最新を取り込む</span><span class="lc" style="--s:4"><span class="no">4</span>手元で確かめる</span></div></div>
  <div class="ln c"><span class="lnm"><svg><use href="#pc"/></svg>Claude</span><div class="lt"><span class="lc" style="--s:2"><span class="no">2</span>準備する</span><span class="lc" style="--s:3"><span class="no">3</span>直す</span></div></div>
  <div class="ln m"><span class="lnm"><svg><use href="#person"/></svg>テスト担当</span><div class="lt"><span class="lc" style="--s:5"><span class="no">5</span>確認と登録</span></div></div>
</div>
```

`--n`＝段の数、`--s`＝何段目、続くなら `--e`＝終わりの段＋1。今の番は `.lc.on`。
