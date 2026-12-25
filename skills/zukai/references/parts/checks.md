## 確かめたこと・質問と答え

```html
<div class="checks">
  <div class="chk"><span class="ok">✓</span>〈ソースで確かめたことを 1 行〉</div>
</div>
<div class="ask">
  <div class="done"><span class="ok">✓</span><span><s>〈聞いたこと〉</s><br><b>12/9 答え: 〈答え〉 → 〈どう反映したか〉</b></span></div>
</div>
```

まだ答えの無い質問は `.done` にせず `.warn` で。答えが出ても消さずに、打ち消し線と答えにする（経緯が一目でわかる）。
カードの中に小さく答えを添えるとき: `<span class="ans"><span class="ok">✓</span>先方: これでよい</span>`
