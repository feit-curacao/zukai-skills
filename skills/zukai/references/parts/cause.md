## 原因をたどる

起きたこと（`.sym`）から「なぜ？」で下へ。いちばん下（`.root`）が直すところ。段ごとに、確かめたかどうかの札（`.ev`）。

```html
<div class="cause">
  <div class="sym"><span class="hz">!</span><b>予約注文で、前の明細の CSV が届く</b></div>
  <div><b>確定のたびに CSV を作り直している</b><span class="ev"><span class="ok">✓</span>ソースで確認</span></div>
  <div><b>CSV は梱包の明細の表から作る</b><span class="ev"><span class="ok">✓</span>ソースで確認</span></div>
  <div class="root"><b>予約注文は明細を前の注文からコピーする</b><span class="ev q">実機では未確認</span></div>
</div>
```
