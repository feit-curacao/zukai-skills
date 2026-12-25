## 時間短縮をひと目で伝える

変更前 → 変更後を同じ単位で。絵は何がどこへ届くかを示す。題材が違えば右の SVG を差し替える。

```html
<figure class="z-impact">
  <figcaption>
    <b>出荷確定からメール送信まで</b>
    <div class="z-amount" aria-label="30分から2分に短縮">
      <span>30<small>分</small></span>
      <svg aria-hidden="true" viewBox="0 0 48 48"><path d="M5 24h36M27 10l14 14-14 14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <strong>2<small>分</small></strong>
    </div>
    <mark>待ち時間を28分短縮</mark>
  </figcaption>
  <svg class="z-art" viewBox="0 0 480 208" role="img" aria-label="出荷をきっかけに購入者へメールを送信する">
    <circle cx="102" cy="107" r="94" fill="var(--bg)" opacity=".6"/>
    <circle cx="390" cy="103" r="88" fill="var(--bg)" opacity=".6"/>
    <g fill="none" stroke="var(--c)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M18 172h181m135 16h117" opacity=".38"/>
      <path d="M159 88C201 8 309 7 356 70" stroke-dasharray="5 10"/>
      <path d="m340 67 19 6-3-19"/>
      <path d="M49 81h99v73H49z" fill="var(--c)"/>
      <path d="M148 101h33l22 27v26h-55z" fill="var(--bg)"/>
      <path d="M163 103v25h38M21 101h15M10 118h26m-16 17h16"/>
      <circle cx="76" cy="157" r="15" fill="var(--bg)"/><circle cx="176" cy="157" r="15" fill="var(--bg)"/>
      <path d="M72 157h8m92 0h8" stroke-width="7"/>
      <rect x="365" y="27" width="83" height="151" rx="15" fill="var(--bg)" stroke-width="5"/>
      <path d="M397 39h19m-17 127h15"/>
    </g>
    <svg x="75" y="93" width="48" height="48" viewBox="0 0 30 30" color="var(--bg)" aria-hidden="true"><use href="#parcel"/></svg>
    <g transform="translate(220 16) rotate(-10 38 27)" fill="var(--y)" stroke="var(--k)" stroke-width="3.5" stroke-linejoin="round">
      <rect x="0" y="0" width="78" height="54" rx="7"/><path d="m3 4 36 29L75 4M3 51l25-25m47 25L50 26" fill="none"/>
    </g>
    <rect x="328" y="82" width="134" height="48" rx="10" fill="var(--m)"/>
    <svg x="339" y="91" width="30" height="30" viewBox="0 0 30 30" color="var(--bg)" aria-hidden="true"><use href="#bell"/></svg>
    <path d="M379 101h66m-66 11h43" stroke="var(--bg)" stroke-width="5" stroke-linecap="round"/>
  </svg>
</figure>
```
