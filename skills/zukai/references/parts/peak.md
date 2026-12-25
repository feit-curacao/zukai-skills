## 山場の区切り

頁の中でいちばん見てほしい 1 か所を、全幅の青い面にする。`band` に `peak` を足すだけ。字は白、見出しは 1 段大きくなり、中の部品の色も自分で変わる。

```html
<section class="band peak" id="peak">
  <div class="in">
    <h2>返品の受付は、電話なしで終わる</h2>
    <div class="two ba">
      <div class="panel"><b class="when">今</b>
        <div class="seq"><span class="nd">電話</span><span class="ar">→</span><span class="nd">折り返し</span><span class="ar">→</span><span class="nd">受付</span></div>
      </div>
      <div class="panel"><b class="when af">直したあと</b>
        <div class="seq"><span class="nd">画面で申し込む</span><span class="ar">→</span><span class="nd">受付</span><span class="ok">✓</span></div>
      </div>
    </div>
    <p class="note">対象は、届いてから 7 日までの注文</p>
  </div>
</section>
```

- **1 頁に 1〜2 か所まで**。続けて並べない（間に白い区切りを挟む）
- 合う場面: 結論の 1 枚、いちばん大きく変わった所、減った数（`parts/z-less.md`）、頁の途中で 1 度だけ目を止めたい所
- 使わない場面: 注意・危険（`.warn`）、質問や次にやること（`parts/call.md`）、長い表や細かい一覧、読む順の最初から最後まで続く説明
- 中は図 1 つと注 1 行まで。見出しは結論を一文で
- 中の部品に色を書き足さない。図を自分で描く時も色は変数（`--c`・`--ink`・`--bg` など）だけにする。`#fff` や `--c0` の塗りをじかに書くと、面に沈む事が在る
- 青と赤紫は、面の上ではどちらも白に近くなる。自分の側と相手は、色だけでなく絵と言葉でも分ける
- 印刷でも青い面のまま出る
