## 変えるファイル（何を・なぜ）

```html
<div class="chl">
  <div><span class="op c">変更</span><code class="p">order_form.js</code><span><b>確定で予約注文を見分ける</b><span class="note">前の明細を送らないため</span></span></div>
  <div><span class="op a">追加</span><code class="p">preorder.js</code><span><b>予約注文かどうかを返す</b><span class="note">3 つの画面で使う</span></span></div>
  <div><span class="op d">削除</span><code class="p">old_export.sql</code><span><b>使っていないクエリ</b><span class="note">呼ぶところが 0 件</span></span></div>
</div>
```

「何を」は画面での動きの言葉で。理由は `.note` に 1 行。
