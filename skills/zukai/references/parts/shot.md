## 画面の見本

画面で何が変わるか。本物らしい窓に、変わる所（`.chg`、黄に黒の縁）と番号（`.pin`）を付け、右に番号ごとの説明。欄は話に要るものだけ（3〜6 個）。

```html
<div class="shot">
  <div class="win">
    <div class="wt">梱包の明細入力</div>
    <div class="wb">
      <div class="fr"><span class="fd">注文番号<span>501-1</span></span><span class="fd chg">出荷日<span>12/10</span></span><span class="pin">1</span></div>
      <table class="dw"><thead><tr><th>品</th><th>宛名</th><th>数量</th></tr></thead>
        <tbody><tr><td>1</td><td>本店</td><td>30</td></tr><tr class="sel"><td>2</td><td class="chg">支店</td><td>30</td></tr></tbody></table>
      <div class="ob"><span class="pin">2</span><span class="btn chg">確定</span><span class="btn">閉じる</span></div>
    </div>
  </div>
  <div class="pins">
    <div><span class="pin">1</span>出荷日が空だと、確定できない</div>
    <div><span class="pin">2</span>確定すると、CSV を送り直す</div>
  </div>
</div>
```

窓は暗い見た目でも明るいまま（本物の画面に合わせる）。ボタン・メッセージは `parts.md` の「画面の部品」も使える。
