## ファイルの中身

CSV などの中身を、紙の絵に行として並べる。場面ごとに紙を並べると、違いが一目でわかる。

```html
<div class="papers">
  <div class="pp"><span class="ph">① 注文確定</span>
    <div class="paper">
      <div class="r rp"><span>通常 まとめて 1 行</span><span><code>501</code> <span class="hz">!</span></span></div>
      <div class="r rt"><span>ギフト 1 つ目</span></div>
      <div class="r rn"><span>ギフトの行は出ない</span></div>
      <p class="pf">箱が 1 つなら <code>501-1</code></p>
    </div>
  </div>
</div>
```

`.rp`＝塗りの行（主な行）、`.rt`＝枠の行（ほかの種類）、`.rn`＝破線（出ない行）。
