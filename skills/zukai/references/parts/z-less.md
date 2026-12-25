## 減った数をひと目で

AI が読む量・扱う件数が減った時。厚い束を抱えて前が見えない AI → 軽く持って笑う AI と、特大の後の数字。厚みは `--to / --from` の比で自動で決まる。

いちばん見せたい 1 つなら、山場（`parts/peak.md`）の中に置く:

```html
<section class="band peak" id="less">
  <div class="in">
    <h2>AI が読む説明書は、3 分の 1</h2>
    <figure class="z-less" style="--from:90;--to:30">
      <figcaption>問い合わせに答える前に、AI が読む説明書</figcaption>
      <div class="zl-was"><div class="zl-art" role="img" aria-label="今まで。90 頁を全部抱えて、前が見えない"><i></i></div><b class="when">今まで</b><span class="zl-n"><b>90</b>頁</span></div>
      <div class="zl-now"><div class="zl-art" role="img" aria-label="これから。30 頁だけを軽く持って笑う"><i></i></div><b class="when af">これから</b></div>
      <p class="zl-big"><span>読むのは、要る章だけ</span><b>30</b><small>頁</small></p>
      <p class="note">厚みは実際の比</p>
    </figure>
  </div>
</section>
```

ほかの区切り（白い地）でも、`figure` の中身は同じまま、面の `peak` を外すだけ。色は自分で変わる。要る分・要らない分の濃淡を見せる時は `zl-mix` と凡例を足す:

```html
<figure class="z-less zl-mix" style="--from:90;--to:30">
  <figcaption>問い合わせに答える前に、AI が読む説明書</figcaption>
  <div class="zl-was"><div class="zl-art" role="img" aria-label="今まで。90 頁を全部抱えて、前が見えない"><i></i></div><b class="when">今まで</b><span class="zl-n">約<b>90</b>頁</span></div>
  <div class="zl-now"><div class="zl-art" role="img" aria-label="これから。30 頁だけを軽く持って笑う"><i></i></div><b class="when af">これから</b></div>
  <p class="zl-big"><span>読むのは、要る章だけ、約</span><b>30</b><small>頁</small></p>
  <p class="note zl-key"><span><i></i>要る頁</span><span><i></i>要らない頁</span><span>厚みは実際の比。濃淡は様子の絵</span></p>
</figure>
```

- 絵は AI。AI が扱う量の時だけ使う。人が読む量・件数は棒（`parts/hb.md`）へ
- 書くのは、前と後の数（`style` と表示の字の 2 か所。同じ数に）・単位・何の量か（`figcaption`）・絵の説明（`aria-label`）。`<i></i>` は紙の束になるので消さない
- `--from`・`--to` は桁区切り無し（`1200`）。表示の字は `1,200` でよい
- 後の字の大きさは桁の数から決まる。小数の時だけ、`style` に `--zl-n` で字の数を足す（`7.5` は `--zl-n:2.5`）
- 濃淡（`zl-mix`）は実測の並びではない。「濃淡は様子の絵」と注に書く
- 増えた数・2 割も減っていない数には使わない（絵の差が見えない）。時間の短縮で「何がどこへ届くか」も見せるなら `parts/z-impact.md`、3 つ以上の比べは `parts/hb.md`
- 1 頁に 1 つ。推定の数は「約」を付け、測っていない数・掛け算した数は書かない
