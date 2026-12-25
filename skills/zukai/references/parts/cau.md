## 気をつける所

黒枠のカードを 2×2 で。見出しに ! を付け、中は小さな図 1 つと 1〜2 行。

```html
<div class="cau">
  <div class="cc"><h3><span class="hz">!</span>本番で動いている版がわからない</h3>
    <div class="vs"><div class="box">本番の注文システム</div><span class="eq">＝？</span><div class="box c">main（v1.4）</div></div>
    <p class="note">違っていたら、直す元が変わる</p>
  </div>
  <div class="cc"><h3><span class="hz">!</span>テストのつもりで本番へ送る心配</h3>
    <div class="vs"><div class="box">テストの注文システム</div><div class="dash"><span>?</span></div><div class="box m">本番の相手</div></div>
  </div>
</div>
```

カードの中で使える小さな図: `.vs`（A ＝？ B、A ≠ B）、`.dash`（つながっているかわからない線）、`.tline`（版の前後。`.lost` は消える版）、`.tiles`（触られている場所を並べ、`<svg><use href="#pen"/></svg>` で印）。

```html
<div class="tline"><div><i></i>元にした古い版</div><div class="lost"><i></i>8/28 の別の修正</div><div><i></i>今の main</div></div>
```
