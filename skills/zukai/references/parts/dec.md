## 分かれ道

条件で行き先が分かれるとき。`?` の札から はい／いいえ。**2 段まで**（それより深いなら判定の表に）。

```html
<div class="dec" role="img" aria-label="確定済みで予約注文でなければすぐ送る。予約注文なら明細の確定まで待つ。未確定なら送らない">
  <div class="q">注文は確定済み？</div>
  <div class="br">
    <div class="yes"><span class="lb">はい</span>
      <div class="q">予約注文？</div>
      <div class="br">
        <div class="yes"><span class="lb">はい</span><div class="end">明細の確定まで待つ</div></div>
        <div class="nay"><span class="lb">いいえ</span><div class="end go">すぐ送る</div></div>
      </div>
    </div>
    <div class="nay"><span class="lb">いいえ</span><div class="end bad">送らない</div></div>
  </div>
</div>
```
