## 状態の移り変わり

状態を横に並べ、間に進む操作（`.go`）、下に戻る道（`.bk`）。スマホでは縦になる。`.bk` は `--a`＝左の状態、`--b`＝右の状態＋1、重なる 2 本目は `--r:2`、進む向きなら `.fw`。

```html
<div class="stm" style="--n:4" role="img" aria-label="未確定から確定、CSV 作成済み、送信済みへ進む。［確定を戻す］で未確定に戻る">
  <div class="sx">未確定<span class="go"><span class="btn">確定</span></span></div>
  <div class="sx c">確定<span class="go"><span class="btn">CSV 作成</span></span></div>
  <div class="sx">CSV 作成済み<span class="go">10 分ごと</span></div>
  <div class="sx on">送信済み</div>
  <div class="bk" style="--a:1;--b:3"><span><span class="btn">確定を戻す</span>で戻る</span></div>
  <div class="bk" style="--a:1;--b:5;--r:2"><span>予約注文すると最初から</span></div>
</div>
```

状態は 5 つまで。フラグの値なら、状態の名前に値を添える（「0 新規」）。
