## 置き場の移り変わり

どこに在った物が、どこへ行ったか。左が前の置き場、右が後の置き場。札から行き先の箱へ線が集まる（線は base.html が引くので、座標は書かない）。

```html
<div class="mvmap" role="img" aria-label="担当の PC と紙の台帳にあった物が、共有フォルダと注文システムに分かれて移った">
  <div class="mv-side">
    <b class="mv-h">前</b>
    <div class="mv-pl m"><span class="mv-ph"><svg><use href="#pc"/></svg>担当の PC</span>
      <span class="mv-it" data-to="mv-a">見積もりの表<small>共有フォルダへ</small></span>
      <span class="mv-it is-copy" data-to="mv-a">請求のひな形<small>共有フォルダへ写し</small></span>
      <span class="mv-it is-drop">下書きのメモ</span>
    </div>
    <div class="mv-pl"><span class="mv-ph"><svg><use href="#book"/></svg>紙の台帳</span>
      <span class="mv-it" data-to="mv-a">納品の控え<small>共有フォルダへ</small></span>
      <span class="mv-it" data-to="mv-b">顧客の名簿<small>注文システムへ</small></span>
      <span class="mv-it is-stay">原本の綴り</span>
    </div>
  </div>
  <div class="mv-side">
    <b class="mv-h af">後</b>
    <div class="mv-pl c" id="mv-a"><span class="mv-ph"><svg viewBox="0 0 80 58"><use href="#folder"/></svg>共有フォルダ</span>
      <span class="mv-n">3 個が入る</span>
      <span class="mv-it is-new">版の一覧</span>
    </div>
    <div class="mv-pl y" id="mv-b"><span class="mv-ph"><svg viewBox="0 0 64 70"><use href="#db"/></svg>注文システム</span>
      <span class="mv-n">1 個が入る</span>
    </div>
  </div>
</div>
<div class="mv-lg"><span class="mv-k">移した</span><span class="mv-k is-copy">写した（元も残る）</span><span class="mv-k is-stay">そのまま</span><span class="mv-k is-drop">入れない</span><span class="mv-k is-new">新しく出来た</span></div>
```

| 札の種類 | 書き方 | 見た目 |
|---|---|---|
| 移した | `.mv-it` と `data-to` | 実線の矢印 |
| 写した（元も残る） | `.mv-it.is-copy` と `data-to` | 点線の矢印、重なった札 |
| そのまま（動かない） | `.mv-it.is-stay` | 線なし、薄い札 |
| 入れない・やめた | `.mv-it.is-drop` | 線なし、点線の縁と ✕ |
| 新しく出来た（右の箱にだけ） | `.mv-it.is-new` | 薄い黄と ＋ |

- `data-to` は行き先の箱（札でもよい）の `id`。同じページに 2 つ置くときは `id` を分ける
- `<small>` は行き先。線が引けないとき（JavaScript が動かない・幅 760px 以下・印刷）にだけ出るので、`data-to` のある札には必ず書く
- 右の箱は名前・入る数（`.mv-n`）・新しく出来た札だけ。左の札の名前を書き直さない。数は移した＋写した札の数に合わせる
- 線の色は行き先の箱の `.c` `.m` `.y`。凡例 `.mv-lg` は使った種類だけ残す
- 横幅いっぱいの区切りに置く（`.two` などの中に入れない）。線が交わって追えないときは、左の札を行き先の順に並べ替える
- 使わない場面: 順番が大事ならシーケンス図 `.sq`、項目ごとの違いなら対照表 `.cmp`
