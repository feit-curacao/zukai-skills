## 出来事をきっかけに動く通知

何を受け取って何を渡すか、矢印を一つずつ追う。開始と終了の時刻を明記する。到着を測れない場合は送信までと書く。

```html
<div class="pipe focus anim z-route" role="img" aria-label="出荷確定と同時に通知を登録し、2分後にメールを送信">
  <div class="pn"><svg viewBox="0 0 30 30" aria-hidden="true"><use href="#truck"/></svg><b>出荷を確定</b><span class="note">10:00</span></div>
  <div class="pa"><b>出荷番号</b><i></i><span>確定時</span></div>
  <div class="pn"><svg viewBox="0 0 30 30" aria-hidden="true"><use href="#bell"/></svg><b>通知を登録</b><span class="note">10:00</span></div>
  <div class="pa"><b>追跡リンク</b><i></i><span>送信処理</span></div>
  <div class="pn"><svg viewBox="0 0 30 30" aria-hidden="true"><use href="#mail"/></svg><b>メールを送信</b><span class="note">10:02</span></div>
</div>
```
