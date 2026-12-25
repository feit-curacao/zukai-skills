## 場面ごとのカード

番号つきの場面（①〜⑦ など）を、まとまりごとに色の地で囲む。最初のまとまりだけ `.pre`（シアンの地）。

```html
<div class="grid4">
  <div class="grp pre"><div class="gh">CSV 作成の前だけ送る</div>
    <div class="cards">
      <div class="cd"><span class="no">①</span><span class="sc">注文入力</span><span class="btn">確定</span><span class="fl">フラグ <i>0 新規</i></span></div>
      <div class="cd"><span class="no">②</span><span class="sc">梱包の明細入力</span><span class="btn">確定</span></div>
    </div>
  </div>
  <div class="grp"><div class="gh">予定を組んだとき</div>
    <div class="cards"><div class="cd wip"><span class="no">⑦</span><span class="sc">出荷の予定表</span><span class="tag">先方が作業中</span></div></div>
  </div>
</div>
```

`.grid4` は 4 まとまり用（列の幅 1.6:1:1.6:1）。数が違うときは `grid-template-columns` を中身に合わせる。
同じ形の場面を 6 つ並べるだけなら `.six` と `.oc`（`.oc.bad` は黒枠）。
