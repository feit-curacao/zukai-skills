## 流れの中の「ここを直す」と拡大

ソースの話は **流れ（シーケンス・手順）→ 直す場所に印 → その中を拡大 → 差分** の順に見せる。印は `.ms.tgt`（シーケンス）・`.st.tgt`（手順）・`.pn.tgt`（データの流れ）と `.tg`。拡大の札と流れの番号をそろえる。

```html
<div class="sq" style="--n:3" role="img" aria-label="確定すると保存し、CSV を作る関数を呼んで共有フォルダに置く。② の CSV を作るところを直す">
  <span class="ll" style="--i:1"></span><span class="ll" style="--i:2"></span><span class="ll" style="--i:3"></span>
  <div class="ac c">注文入力</div><div class="ac c">CSV を作る関数</div><div class="ac y">共有フォルダ</div>
  <div class="sr"><div class="ms c self" style="--a:1;--b:2">① 保存</div></div>
  <div class="sr"><div class="ms c tgt" style="--a:1;--b:3">② 作って <span class="tg">ここを直す</span></div></div>
  <div class="sr"><div class="ms c" style="--a:2;--b:4">③ CSV を置く</div></div>
</div>
<div class="zm"><span class="zh"><svg><use href="#zoom"/></svg>② の中</span>
  <div class="seq"><span class="st">注文を読む</span><span class="ar">→</span><span class="st tgt">予約注文なら明細の確定を見る</span><span class="ar">→</span><span class="st">1 行ずつ書く</span></div>
</div>
```

拡大の中には手順（`.seq`）・呼び出しの木・差分のどれを入れてもよい。拡大は 1 ページに 1〜2 か所まで。
