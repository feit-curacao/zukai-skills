## ER 図

表 3〜10 個のつながりを見せる。`.erd` の中の `<div>` が左から 1 列ずつで、その中に表のカードを置く。つながりは、子の列に `data-to="行き先の表の名前"` を 1 回書くだけ。線・端の字（1・0か1・多）・凡例は base.html が作るので、座標も凡例も書かない。

```html
<div class="erd" role="group" aria-label="お客様 1 人に注文が何件もつながる。注文は担当者にもつながり、担当者は空のこともある。分類は親の分類につながる">
  <div>
    <div class="tb"><div class="th">お客様<small>customers</small></div>
      <div class="cl k">番号<code>id</code></div>
      <div class="cl">名前<code>name</code></div>
    </div>
    <div class="tb"><div class="th">担当者<small>staff</small></div>
      <div class="cl k">番号<code>id</code></div>
    </div>
  </div>
  <div>
    <div class="tb"><div class="th">注文<small>orders</small></div>
      <div class="cl k">番号<code>id</code></div>
      <div class="cl" data-to="customers">お客様<code>customer_id</code></div>
      <div class="cl nul" data-to="staff">認めた人<code>approved_by</code></div>
    </div>
  </div>
  <div>
    <div class="tb add"><div class="th">分類<small>categories</small></div>
      <div class="cl k">番号<code>id</code></div>
      <div class="cl nul" data-to="categories">親の分類<code>parent_id</code></div>
    </div>
  </div>
</div>
```

| 事実（DDL・migration で確かめる） | 書き方 | 線の端の字（子・親） |
|---|---|---|
| 主キー | `.cl.k` | |
| 外部キー（多対 1） | `data-to="customers"`（主キー以外へは `customers.code`） | 多・1 |
| 空を許す | `.nul` | 多・0か1 |
| 一意（1 対 1） | `.uq` | 0か1・1 |
| 主キーがそのまま外部キー（1 対 1） | `.cl.k.uq` に `data-to="users"` | 0か1・1 |
| 制約が無く、名前から推したつながり | `.guess` | 点線と「推定」 |
| 多対多 | つなぎの表に `.tb.mm`、そこから 2 本 | |
| 足す・変える・消す | 表は `.tb` に、列は `.cl` に `add` `chg` `del`。線と札は自動 | |

- `<code>` は列の名前（`data-to` の照らし合わせに使う）。表の名前は `.th` の `<small>`（`dbo.orders` のような schema つきも、その字のまま `data-to` に書ける）。型と既定は [表の定義](coldef.md)
- 列は話に要る物だけ。同じ列の中は上から下の順
- 線が追いにくいときは、つながる表を隣の列へ、多くつながる表を真ん中の列へ置き、同じ列の中を行き先の高さに合わせて並べ替える
- 線が出るのは列が 2 つ以上で、表の幅が取れる時だけ（4 列は幅 1100px くらいから）。狭い幅・印刷・JavaScript 無しでは、列の下の「→ 表の名前（多 対 1）」で読める
- 横幅いっぱいの区切りに置く（`.two` などの中に入れない）
- 使い分け: 1 組の結ぶ列だけなら [`.er`](er.md)
