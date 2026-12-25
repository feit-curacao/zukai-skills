## 切り替え（同じ形の図を入れ替える）

同じ形の図で一部だけ違うとき、上のボタンで入れ替える（JS なし）。止まった画面では片方しか見えないので、**違いが大事なら `.cmp` か `.two` を先に**。`name` と `id` はページの中で重ねない。

```html
<div class="flip">
  <input type="radio" name="flip1" id="flip1a" checked><label for="flip1a">従来</label>
  <input type="radio" name="flip1" id="flip1b"><label for="flip1b">変えたあと</label>
  <div class="fv"><div class="seq"><span class="st">予約注文</span><span class="ar">→</span><span class="btn">確定</span><span class="ar">→</span><span class="st"><svg viewBox="0 0 52 66"><use href="#paper"/></svg>前の明細で送る</span><span class="ng">✕</span></div></div>
  <div class="fv"><div class="seq"><span class="st">予約注文</span><span class="ar">→</span><span class="btn">確定</span><span class="ar">→</span><span class="st tgt">明細の確定まで待つ</span><span class="ok">✓</span></div></div>
</div>
```
