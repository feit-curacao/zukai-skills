## データの出どころ

画面の欄が、どの表のどの列から、何を通って出てくるか。1 行が 1 つの欄。スマホでは縦の鎖になる。

```html
<div class="trace" role="img" aria-label="画面の出荷日は注文の表から出る。商品名は表に無く、ビューから出るので、画面の一覧に足す">
  <div class="tr hd"><span><svg class="ic"><use href="#tbl"/></svg>表</span><span><svg class="ic"><use href="#vw"/></svg>ビュー</span><span><svg class="ic"><use href="#dw"/></svg>一覧の部品</span><span><svg class="ic"><use href="#win"/></svg>画面の欄</span></div>
  <div class="tr">
    <div class="tc"><span><svg class="ic"><use href="#tbl"/></svg>注文の表</span><code>ship_date</code></div>
    <div class="tc"><span><svg class="ic"><use href="#vw"/></svg>注文のビュー</span><code>ship_date</code></div>
    <div class="tc"><span><svg class="ic"><use href="#dw"/></svg>order_grid</span><code>ship_date</code></div>
    <div class="tc on"><span><svg class="ic"><use href="#win"/></svg>出荷日</span></div>
  </div>
  <div class="tr">
    <div class="tc nx"><span>表には無い</span></div>
    <div class="tc"><span><svg class="ic"><use href="#vw"/></svg>注文のビュー</span><code>product_name</code></div>
    <div class="tc chg"><span><svg class="ic"><use href="#dw"/></svg>order_grid</span><code>product_name を足す</code></div>
    <div class="tc"><span><svg class="ic"><use href="#win"/></svg>商品名</span></div>
  </div>
</div>
```

段の数が 4 でないときは `.trace` に `style="--n:3"`。
