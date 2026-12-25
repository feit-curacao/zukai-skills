## 調べた結果、この実装でいいか

現象 → 提案 → 判断。代替案や失うものを出す。承認前に実装済みと書かない。

```html
<article class="z-case">
  <b>実装の承認待ち</b><h2>検索に300msの待ち時間を入れる？</h2>
  <div class="z-change"><div>現状<strong>5回</strong></div><span>→</span><div>提案<strong>1回</strong></div></div>
  <details class="more z-detail"><summary>試算の条件</summary><div>5文字を100ms間隔で入力。最後の入力から300ms後に検索する案。途中で手を止めると複数回送信される。未実装。</div></details>
</article>
```
