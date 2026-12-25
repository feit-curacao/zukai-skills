## 構成図

どこに何があり、何でつながるか。場所を箱（`.zone`）に、間の線（`.lk`）に何でつながるかを書く。一直線に並ぶ構成向け。線が交差するなら、ページの頭の図と同じく SVG で横長・縦長の 2 枚を描く。

```html
<div class="arch" role="img" aria-label="DB サーバーと利用者の PC の 注文システム が SQL でやりとりし、注文システム が共有フォルダに CSV を置き、先方の PC が読む">
  <div class="zone"><span class="zh"><svg viewBox="0 0 64 70"><use href="#db"/></svg>DB サーバー</span><span class="nd">DB</span></div>
  <div class="lk two"><b>SQL</b><i></i>読む・書く</div>
  <div class="zone c"><span class="zh"><svg><use href="#pc"/></svg>利用者の PC</span><span class="nd c">注文システム</span><span class="nd">Excel の帳票</span></div>
  <div class="lk dsh"><b>CSV</b><i></i>確定のとき</div>
  <div class="zone y"><span class="zh"><svg viewBox="0 0 80 58"><use href="#folder"/></svg>共有フォルダ</span><span class="nd">送る・返す</span></div>
  <div class="lk"><b>読む</b><i></i>10 分ごと</div>
  <div class="zone m"><span class="zh"><svg><use href="#pc"/></svg>先方の PC</span><span class="nd m">倉庫システム</span></div>
</div>
```

`.lk.two`＝両向き、`.lk.dsh`＝ときどき・ファイルで渡す。`.zone.c` 自分・`.m` 相手・`.y` ファイルの置き場（薄い黄）。
