# 頁の骨組みと本文の書き方

複製した頁の本文の例は読まない。書くのは 3 か所。**本文の置き換えを先に**する（先に例の中を直すと置き換えを断る）。

## 1. 本文

下の形の本文だけを新しい file に書き、`node scripts/body.mjs "出力.html" "本文.html"`。`<!-- zukai:本文ここから` と `本文ここまで` の間（例の大きな図・nav・区切り・footer）が丸ごと置き換わる。`</header>` は書かない（足される）。`<nav`・`<section`・`<footer` は行の頭から。一度書いた頁には使えない（直すときは [直し](edit.md)）。

```html
〈大きな図の部品の HTML。一直線なら pipe など。figure で包まず直接置く〉

<nav class="nav" aria-label="ページ内の移動">
  <a href="#s1">〈区切り 1 を短く〉</a><a href="#next">次にやること</a>
</nav>

<section class="band" id="s1">
  <div class="in">
    <h2>〈この区切りの結論を一文で〉</h2>
    〈部品の HTML〉
    <p class="note">〈図だけでは足りないことを 1〜2 行。無ければ消す〉</p>
  </div>
</section>

<section class="band" id="next">
  <div class="in">
    <h2>〈次にすることを一文で〉</h2>
    〈部品 call（質問・次・実行）など〉
  </div>
</section>

<footer class="band">
  <div class="in foot"><p>〈出典・対象版・していないこと〉</p></div>
</footer>
```

- 一周の図（`figure.loop`）を使うときは、図の代わりに `<!-- 一周の図を残す -->` の 1 行を書く。置き換えた後で `<figure class="loop">` から `</figure>` だけを読み、文字を直す（横長と縦長の 2 枚）。
- 絵は `<use href="#名前"/>`。標準: `paper` 紙 `folder` `gear` 処理 `db` `clock` `disk` 保存 `pen` `mon` 画面つき PC `win` `tbl` 表 `vw` ビュー `dw` 画面の一覧 `xls` `key` `funnel` `sort` `person` `pc` `srv` `zoom` `queue` `test` `branch` `photo`。ほかの絵は `style-icons.md` の表。
- `.steps` は PC の幅で 5 つまで 1 行に入る。段の言葉は 8 字くらいまでに縮める（長いと段の中で折り返す）
- `node` が無いときは `grep -n 'zukai:本文' "出力.html"` の間だけを読んで直接書き換える（図の後ろの `</div></header>` は残す）。

## 2. 頭の数行（先頭から 16 行だけ読む）

`<title>`、`claude:search`（何のページ・何をする・どんな見た目かを 2〜4 文、600 字まで。人の名前・目的は書かない）、`<style>` の頭のデザインメモの `PICTURE`（いちばん上の大きな図が何を見せるか）。ほかの CSS と script は触らない。

## 3. 題のまわり（`grep -n -B12 -A12 '<h1>' "出力.html" | sed -E 's#(data:image/[a-z.+-]+;base64,)[A-Za-z0-9+/=]+#\1…#g'` の所だけ）

`<h1>`・`p.lead`・`p.meta`（日付、何を読んだ結果か、していないこと）・色の凡例 `.bar`（`〈相手〉` を入れ、使わない色は消す）。`.brand` に `〈〉` が残るとき（`cp` で複製した）は、社名・ロゴを入れるか、上の comment ごと消す。
