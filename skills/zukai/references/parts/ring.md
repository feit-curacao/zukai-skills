## 影響の広がり

直すもの（黄）を真ん中に、内側が直接呼ぶところ、外側が画面・帳票で変わるところ。変わらないと確かめた所は下に ✓ で。

```html
<div class="ring r3"><span class="rh">画面・帳票で変わるところ</span>
  <div class="rc"><span class="nd"><svg class="ic"><use href="#win"/></svg>注文入力</span><span class="nd"><svg class="ic"><use href="#win"/></svg>梱包の明細入力</span></div>
  <div class="ring r2"><span class="rh">呼んでいるところ</span>
    <div class="rc"><span class="nd">on_confirm</span><span class="nd">on_preorder</span><span class="nd">omake_csv</span></div>
    <div class="core"><svg><use href="#pen"/></svg>is_preorder（足す関数）</div>
  </div>
  <div class="rc"><span class="nd"><svg class="ic"><use href="#xls"/></svg>納品書</span></div>
</div>
<div class="calm"><span class="ok">✓</span>変わらない: 注文入力・請求書・出荷日報</div>
```
