## 折れ線で推移を見る

等間隔の時点を左から並べ、各点の値を下に置く。縦軸は 0〜40 件、y = 160 − 件数 × 3.5。欠測を線でつながない。

```html
<figure class="z-trend">
  <svg viewBox="0 0 600 174" role="img" aria-label="問い合わせ件数は月曜32件から金曜12件へ減少">
    <path d="M60 20H540M60 90H540M60 160H540" stroke="var(--line)" stroke-width="2"/>
    <path d="M60 48 180 76 300 62 420 104 540 118V160H60Z" fill="var(--ct)"/>
    <g stroke="currentColor" stroke-width="5" fill="var(--bg)">
      <polyline points="60,48 180,76 300,62 420,104 540,118" fill="none"/>
      <circle cx="60" cy="48" r="7"/><circle cx="180" cy="76" r="7"/><circle cx="300" cy="62" r="7"/><circle cx="420" cy="104" r="7"/><circle cx="540" cy="118" r="7"/>
    </g>
  </svg>
  <figcaption><span>月<b>32件</b></span><span>火<b>24件</b></span><span>水<b>28件</b></span><span>木<b>16件</b></span><span>金<b>12件</b></span></figcaption>
</figure>
```
