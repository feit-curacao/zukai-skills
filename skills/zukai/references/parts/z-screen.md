## スクリーンショットに追加位置を示す

番号を振り、枠の外に「何を・何のために」を一行。写真・画面に重ねる枠の座標は左、上、幅、高さの順で画像全体の百分率。複数なら番号と説明を対にする。

```html
<figure class="z-screen">
  <div class="z-shot">
    <div class="z-mock" role="img" aria-label="注文一覧の右上に空きがある略図"><b>注文一覧</b></div>
    <span class="z-pin" aria-hidden="true" style="--x:69%;--ypos:6%;--w:29%;--h:27%"><b>1</b></span>
  </div>
  <figcaption><b>1　追加案</b>　発送待ちを探せるよう、一覧の右上にスイッチを置く。</figcaption>
</figure>
```
