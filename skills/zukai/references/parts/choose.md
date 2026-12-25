## 決めてほしいこと

質問 1 つに選択肢のカード。勧める方に太枠と札、選ぶとどうなるかを 1 行。答えが出たら `.choose.ansd` と選ばれた方に `.got`（ほかは薄くなる）。

```html
<div class="choose">
  <div class="qh"><span class="qn">Q1</span>予約注文のとき、CSV はいつ送りますか？</div>
  <div class="opts">
    <div class="opt pick"><span class="tag">勧める</span><b>A 明細の確定まで待つ</b><span class="then"><span class="ok">✓</span>前の明細は届かない</span></div>
    <div class="opt"><b>B 今のまま確定で送る</b><span class="then"><span class="hz">!</span>前の明細が一度届く</span></div>
  </div>
</div>
```
