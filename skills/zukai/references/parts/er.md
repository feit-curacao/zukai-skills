## 表のつながり・表の変更

表のカードに列を並べ、結ぶ列の札でつなぐ。列の追加・変更・削除もこのカードで（`.cl.add` `.cl.chg` `.cl.del`、無い列は `.cl.nx`）。

```html
<div class="er" role="img" aria-label="注文の表には商品名が無いので、商品コードで商品のビューと結ぶ。注文の表に予約注文フラグを足し、備考を 400 字にする">
  <div class="tb"><div class="th"><svg class="ic"><use href="#tbl"/></svg>注文の表<small>orders</small></div>
    <div class="cl k"><svg class="ic"><use href="#key"/></svg>注文番号</div>
    <div class="cl on">商品コード</div>
    <div class="cl nx">商品名（この表には無い）</div>
    <div class="cl add"><span class="op a">追加</span>予約注文フラグ<code>CHAR(1)</code></div>
    <div class="cl chg"><span class="op c">変更</span>備考<span class="delta"><s>100</s><i>→</i><b>400 字</b></span></div>
    <div class="cl del"><span class="op d">削除</span>旧コード</div>
  </div>
  <div class="jn"><b><svg class="ic"><use href="#key"/></svg>商品コード</b><i></i>で結ぶ</div>
  <div class="tb v"><div class="th"><svg class="ic"><use href="#vw"/></svg>商品のビュー<small>v_products</small></div>
    <div class="cl k"><svg class="ic"><use href="#key"/></svg>商品コード</div>
    <div class="cl on">商品名</div>
  </div>
</div>
```

表が 3 つ以上で、線が何本もあるなら [ER 図 `.erd`](erd.md)。`.tb.v`＝ビュー（点線）、`.tb.m`＝相手の表。列は話に要るものだけ（3〜7 行）。列の名前・型は実際の DDL で確かめてから書く。
