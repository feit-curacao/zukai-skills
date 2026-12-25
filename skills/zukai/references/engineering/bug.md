## バグの再現と影響

再現操作、期待と実際、影響範囲。推測の原因と確認済みの直接原因を混ぜない。

```html
<article class="z-case">
  <b>不具合・原因未確定</b><h2>保存を連打すると注文が重複</h2>
  <div class="z-change bad"><div>期待<strong>1件</strong></div><span>≠</span><div>実際<strong>2件</strong></div></div>
  <details class="more z-detail"><summary>再現手順</summary><div>検証環境で新規注文を作成し、保存を2回押す。別の注文番号が2つ発行された。単押しでは1件。</div></details>
</article>
```
