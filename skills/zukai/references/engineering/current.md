## 今どう動くか

処理の起点と終点を示す。調査した範囲を明記し、実機とコードの確認を分ける。

```html
<article class="z-case">
  <b>現行仕様・実送信は未確認</b><h2>通知は保存後に別処理で送る</h2>
  <div class="z-chain"><span>注文保存</span><i>→</i><span>キュー</span><i>→</i><span>送信</span></div>
  <details class="more z-detail"><summary>呼び出し元</summary><div>OrderController の保存後に NotifyOrder を登録。コード上の呼び出しまで確認。</div></details>
</article>
```
