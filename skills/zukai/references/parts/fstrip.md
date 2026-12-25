## フラグ・桁の帯

何桁目がどうなるか。マス 1 つが 1 桁。`--d`＝桁の数（既定 8）。

```html
<div class="fstrip" style="--d:8" role="img" aria-label="直したあとは 6 桁目も 0 にする">
  <span class="rl" aria-hidden="true"></span><span class="fc fn">1</span><span class="fc fn">2</span><span class="fc fn">3</span><span class="fc fn">4</span><span class="fc fn">5</span><span class="fc fn">6</span><span class="fc fn">7</span><span class="fc fn">8</span>
  <span class="rl">今</span><span class="fc f0">0</span><span class="fc f0">0</span><span class="fc fk">元</span><span class="fc fk">元</span><span class="fc f0">0</span><span class="fc fk">元</span><span class="fc fk">元</span><span class="fc f0">0</span>
  <span class="rl">直したあと</span><span class="fc f0">0</span><span class="fc f0">0</span><span class="fc fk">元</span><span class="fc fk">元</span><span class="fc f0">0</span><span class="fc fz">0</span><span class="fc fk">元</span><span class="fc f0">0</span>
</div>
<div class="fleg"><span><i class="f0"></i>0 にする</span><span><i class="fk"></i>元のまま</span><span><i class="fz"></i>今回 0 にする</span></div>
```

（桁を省略しない。桁の数だけマスを並べる）
