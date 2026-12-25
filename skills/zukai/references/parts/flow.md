## 仕分け

入口 → 処理 → 行き先の箱。900px 未満で縦になり、矢印が下を向く。

```html
<div class="flow">
  <div class="src"><svg class="mini" viewBox="0 0 52 66"><use href="#paper"/></svg><b>予定の CSV</b></div>
  <span class="ar">→</span>
  <div class="mach"><svg viewBox="0 0 64 64"><use href="#gear"/></svg><div><b>取り込み</b><p class="note">10 分ごと。倉庫の名前で行き先を決める</p></div></div>
  <span class="ar">→</span>
  <div class="bins">
    <div class="bin"><div><b>通常の注文</b><small>orders</small></div><span class="tag">ほかの全部</span></div>
    <div class="bin"><div><b>ギフト注文</b><small>gift_orders</small></div><span class="lock">テスト用の 12 件だけ</span></div>
  </div>
</div>
<div class="out">
  <div class="res"><svg viewBox="0 0 80 58"><use href="#folder"/></svg><div><b>SUCCESS</b><br><span class="note">全部入ったら</span></div></div>
  <div class="res"><svg viewBox="0 0 80 58"><use href="#folder"/></svg><div><b>ERROR</b><br><span class="note">1 行でも失敗したら</span></div></div>
</div>
```
