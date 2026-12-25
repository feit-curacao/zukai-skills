## 新しく足した中身

案件が進んで出し直すとき、新しい中身はいちばん上のこの帯に入れる。

```html
<section class="band new" id="preorder">
  <div class="in">
    <span class="badge">12/8 の新しい依頼</span> <span class="tag">12/9 先方の答えを反映</span>
    <h2>〈結論の一文〉</h2>
    …
  </div>
</section>
```

一部だけ答えが出たら、その場所に `.done` の箱を足す（`<div class="done"><span class="ok">✓</span><span>〈いつ・何が決まったか〉</span></div>`）。
