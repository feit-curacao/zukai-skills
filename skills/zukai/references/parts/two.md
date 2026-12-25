## 今と直したあと・案の比べ

左右に並べる。760px 未満で縦に並ぶ。**太い枠 `.pick` は「勧める案・選んだ物」だけ**。前と後・種類の違う列に付けると「こちらを選んだ」に見える。

前 → 後（どちらも同じ重さの枠。間の矢印は自動で出る。後は札の色 `.when.af` で分かる）:

```html
<div class="two ba">
  <div class="panel"><b class="when">今</b>
    <div class="seq"><span class="st">③ ギフト加工指示 <span class="btn">確定</span></span><span class="ar">→</span><span class="ng">✕</span><span>前の明細で送る</span></div>
  </div>
  <div class="panel"><b class="when af">直したあと</b>
    <div class="seq"><span class="st">③ ギフト加工指示 <span class="btn">確定</span></span><span class="ar">→</span><span class="ok">✓</span><span>送らない</span></div>
  </div>
</div>
```

案の比べ（勧める方にだけ `.pick` と札）:

```html
<div class="two">
  <div class="panel pick"><span class="tag" style="align-self:flex-start">こちらを勧める</span><b>案 A 共通の関数で直す</b>
    <div class="seq"><span class="nd">直すのは 1 か所</span><span class="ok">✓</span></div>
  </div>
  <div class="panel"><b>案 B 画面ごとに直す</b>
    <div class="seq"><span class="nd">直すのは 3 か所</span></div>
  </div>
</div>
```

種類の違う列（どれも同じ重さ。種類は見出しの記号と言葉で言う。記号の代わりに絵 `<svg><use href="#…"/></svg>` でもよい）:

```html
<div class="three kinds">
  <div class="panel"><b class="kh"><i aria-hidden="true">＋</i>作る</b><span>予約注文の見分け</span></div>
  <div class="panel"><b class="kh"><i aria-hidden="true">＝</i>変えない</b><span>CSV の列の並び</span></div>
  <div class="panel"><b class="kh"><i aria-hidden="true">…</i>まだ決めていない</b><span>取消の CSV</span></div>
</div>
```

3 つなら `.three`、4 つなら `.four`（中は `.oc` のカード）。
