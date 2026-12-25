## 使う列と使わない列

表のうち、送る列だけ色を付け、送らない列は打ち消し線。

```html
<div class="sched" role="img" aria-label="〈どの列だけを使うか〉">
  <div class="hd off">倉庫</div><div class="hd off">棚</div><div class="hd off">梱包順</div><div class="hd on">出荷日</div>
  <div class="to"><span class="ar">→</span><svg class="mini" viewBox="0 0 52 66"><use href="#paper"/></svg><span class="note">CSV に入るのは出荷日だけ</span></div>
  <div class="off">東</div><div class="off">A-3</div><div class="off">3</div><div class="on">12/10</div>
  <div class="off">西</div><div class="off">B-1</div><div class="off">1</div><div class="on">12/11</div>
  <div class="off" style="border:0">（例）</div><div style="border:0"></div><div style="border:0"></div><div style="border:0"></div>
</div>
```
