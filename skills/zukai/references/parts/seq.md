## 手順の流れ

操作の順番。ボタンは本物らしい `.btn` で、画面名は `.st` で。

```html
<div class="seq">
  <span class="st">元の注文</span><span class="ar">→</span>
  <span class="btn">予約注文</span><span class="ar">→</span>
  <span class="st">新しい注文<span class="tag">梱包の明細もコピー</span></span><span class="ar">→</span>
  <span class="st"><svg viewBox="0 0 52 66"><use href="#paper"/></svg>前の明細で送る</span><span class="hz">!</span>
</div>
```

同じ順番を 2 通り並べるとき（左に見出し）:

```html
<div class="panel">
  <div class="seq"><span class="lbl">①〜⑤</span><span class="st"><svg><use href="#disk"/></svg>保存</span><span class="ar">→</span><span class="st"><svg viewBox="0 0 52 66"><use href="#paper"/></svg>送る</span></div>
  <div class="seq"><span class="lbl">⑥</span><span class="st"><svg viewBox="0 0 52 66"><use href="#paper"/></svg>送る</span><span class="ar">→</span><span class="st"><svg><use href="#disk"/></svg>保存</span></div>
  <div class="warn"><span class="hz">!</span>⑥ は送るのに失敗しても、削除はそのまま進む</div>
</div>
```
