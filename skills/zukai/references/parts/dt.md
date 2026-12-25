## 行の変化

データを足す・変える・消すとき、どの行のどの値がどうなるか。件数が多いなら代表の 3〜5 行と、全部の件数（`.cnt`）。

```html
<div class="scroll"><table class="dt">
  <thead><tr><th>注文番号</th><th>予約注文フラグ</th><th>出荷日</th><th></th></tr></thead>
  <tbody>
    <tr><td>501</td><td><span class="delta"><s>0</s><i>→</i><b>1</b></span></td><td>12/10</td><td><span class="op c">変更</span></td></tr>
    <tr class="ins"><td>502</td><td>0</td><td>12/12</td><td><span class="op a">追加</span></td></tr>
    <tr class="del"><td>377</td><td>0</td><td>—</td><td><span class="op d">削除</span></td></tr>
  </tbody>
</table></div>
```

結論の 1 行 `<p class="tb-say">`（`.scroll` の外）と、注目の行の `tr.tb-key` も使える（[判定の表](mx.md)）。
