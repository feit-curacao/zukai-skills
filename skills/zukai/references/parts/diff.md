## ソースの差分

直す行だけ。前後は 1〜2 行と `…` に縮める。説明は行の右の番号と、下の `.pins` で。`<` `>` は `&lt;` `&gt;` と書く。

```html
<figure class="diff">
  <figcaption><code>order_form.js</code><span class="tag">確定（on_confirm）</span></figcaption>
  <div class="code">
    <div class="skip">  …</div>
    <div>  if (order) {</div>
    <div class="del">    send_csv(order)</div>
    <div class="add">    // 予約注文は明細が確定するまで送らない</div>
    <div class="add">    if (!is_preorder(order)) send_csv(order)<span class="pin">1</span></div>
    <div>  }</div>
  </div>
</figure>
<div class="pins"><div><span class="pin">1</span>予約注文のときは、ここでは送らない（明細を確定したときに送る）</div></div>
```

1 つの差分は 15 行まで。それより長いなら、関数ごとに分けるか、拡大（`.zm`）の中で区切る。
