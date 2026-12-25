## データの流れを一手ずつ追う

各矢印に渡すものと処理名を付ける。再生中は送る側と受ける側を囲み、今の経路を下に表示。静止時にも全手順が読める。逆向きなら pa に back を付ける。

```html
<div class="pipe focus anim z-route z-transfer">
  <div class="pn"><svg viewBox="0 0 30 30" aria-hidden="true"><use href="#tbl"/></svg><b>注文一覧</b><span class="note">全4件</span></div>
  <div class="pa"><b>注文4件</b><i></i><span>状態を確認</span></div>
  <div class="pn"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#zoom"/></svg><b>絞り込み</b><span class="note">発送済みを除く</span></div>
  <div class="pa"><b>未発送2件</b><i></i><span>画面に反映</span></div>
  <div class="pn"><svg viewBox="0 0 30 30" aria-hidden="true"><use href="#win"/></svg><b>表示結果</b><span class="note">#1048・#1046</span></div>
</div>
```
