## 判定の表・テストの表

場合 × 条件 → 結果。テストなら 行＝テスト、いちばん右＝結果。見てほしい行は `tr.on`、今回変わるマス・気をつけるマスは `td.hit`（黄の塗り。列まるごとには付けない）。スマホでは横に動かせる（`.scroll`）。

```html
<div class="scroll"><table class="mx">
  <thead><tr><th>テスト</th><th>確定</th><th>予約注文</th><th>明細を確定</th><th class="rcol">CSV</th><th>結果</th></tr></thead>
  <tbody>
    <tr><th>T1 新しい注文</th><td><span class="ok">✓</span></td><td class="na">−</td><td class="na">−</td><td class="rcol">送る</td><td><span class="ok">✓</span></td></tr>
    <tr class="on"><th>T2 予約注文</th><td><span class="ok">✓</span></td><td><span class="ok">✓</span></td><td class="na">−</td><td class="rcol hit">送らない</td><td><span class="tag">まだ</span></td></tr>
    <tr><th>T3 予約注文のあと明細</th><td><span class="ok">✓</span></td><td><span class="ok">✓</span></td><td><span class="ok">✓</span></td><td class="rcol">送る</td><td><span class="ng">✕</span></td></tr>
  </tbody>
</table></div>
```

案の比べの点数は `<span class="dots"><i class="f"></i><i class="f"></i><i></i></span>`（塗りの数）。

表を置くだけで終わらせない。上に結論の 1 行 `<p class="tb-say">`（30 字まで）、いちばん見てほしい行に `tr.tb-key`。その行が太く大きくなり、ほかの行は薄くなる。

```html
<p class="tb-say">予約注文だけ、CSV を送らない</p>
<div class="scroll"><table class="mx">
  <thead><tr><th>テスト</th><th>確定</th><th>CSV</th><th>結果</th></tr></thead>
  <tbody>
    <tr><th>T1 新しい注文</th><td><span class="ok">✓</span></td><td>送る</td><td><span class="ok">✓</span></td></tr>
    <tr class="tb-key"><th>T2 予約注文</th><td><span class="ok">✓</span></td><td>送らない</td><td><span class="ok">✓</span></td></tr>
    <tr><th>T3 取消</th><td class="na">−</td><td>送る</td><td><span class="ok">✓</span></td></tr>
  </tbody>
</table></div>
```

- 注目は 1 つの表に 1 行。結論の 1 行は、表を読まなくても分かる文にする
- `.scroll` の中の表は、結論を `.scroll` の外（上）に置く
