## APIの互換性

旧・新の値と利用側への影響を同じ行で読む。

```html
<article class="z-case">
  <b>API変更案・実機未確認</b><h2>旧アプリは従来どおり全件</h2>
  <table class="z-facts"><thead><tr><th>指定</th><th>応答</th></tr></thead><tbody><tr><td>省略</td><td>全件</td></tr><tr><td>pending=1</td><td>未発送のみ</td></tr></tbody></table>
  <details class="more z-detail"><summary>判定の範囲</summary><div>GET /orders の絞り込み仕様に限った設計上の判定。レスポンス形式は維持する。</div></details>
</article>
```
