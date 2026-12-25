## 帳票のシート

Excel の帳票のどこが変わるか。1 行目は列の文字、ブロックを `grid-area: 行の始め / 列の始め / 行の終わり / 列の終わり` で置く（行は 2 から）。`.on`＝話の中心、`.chg`＝変わる、`.add`＝足す。

```html
<div class="sheet" style="--cols:8;--rows:7" role="img" aria-label="納品書の右上の宛名の欄が変わり、左下に備考を足す">
  <i>A</i><i>B</i><i>C</i><i>D</i><i>E</i><i>F</i><i>G</i><i>H</i>
  <b class="blk" style="grid-area:2/1/4/5">商品・注文番号</b>
  <b class="blk chg" style="grid-area:2/5/4/9">宛名 <span class="pin">1</span></b>
  <b class="blk on" style="grid-area:4/1/7/9">明細の表</b>
  <b class="blk add" style="grid-area:7/1/9/5">備考（足す）</b>
  <b class="blk" style="grid-area:7/5/9/9">押印</b>
</div>
<div class="stab"><span class="on">納品書</span><span>ピッキングリスト</span></div>
```

帳票の呼び方は案件の資料にそろえる（正本の場所を .zukai/settings.md の「言葉」に書いておく）。
