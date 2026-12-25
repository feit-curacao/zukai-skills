## 共通の小さな部品

どの部品の中でも同じ意味で使う。**黄に黒の縁＝今回変わる・直すところ**（目印・分類には使わない）、シアン＝自分の側・直したあと、マゼンタ＝相手、点線＝無い・まだ。

```html
<div class="seq">
  <span class="nd">ふつうの箱</span><span class="nd c">自分の側</span><span class="nd m">先方</span><span class="nd on">今回直す</span><span class="nd off">無い・使わない</span>
</div>
<div class="seq">
  <span class="nd y">ファイル・データ</span><span class="nd c thin">自分の側の物</span><span class="nd m thin">先方の物</span><span class="nd y thin">ファイル</span><span class="nd c fill">主役</span><span class="tag y">CSV</span><span class="tag c thin">画面</span>
</div>
<div class="seq">
  <span class="op a">追加</span><span class="op c">変更</span><span class="op d">削除</span>
  <span class="delta"><s>0 新規</s><i>→</i><b>1 変更</b></span>
  <span class="tg">ここを直す</span><span class="pin">1</span>
</div>
<div class="seq">
  <span class="nd"><svg class="ic"><use href="#win"/></svg>画面</span><span class="nd"><svg class="ic"><use href="#tbl"/></svg>表</span><span class="nd"><svg class="ic"><use href="#vw"/></svg>ビュー</span><span class="nd"><svg class="ic"><use href="#dw"/></svg>一覧の部品</span><span class="nd"><svg class="ic"><use href="#xls"/></svg>Excel</span><span class="nd"><svg class="ic"><use href="#key"/></svg>結ぶ列</span><span class="nd"><svg class="ic"><use href="#pc"/></svg>PC</span><span class="nd"><svg class="ic"><use href="#srv"/></svg>サーバー</span><span class="nd"><svg class="ic"><use href="#person"/></svg>人</span>
</div>
```

- `.nd` 箱（薄い `.c` `.m` `.y`、線だけ `.thin`、塗り `.fill`、今回直す `.on`、無い `.off`）。**名前や種類が並ぶだけの札は `.nd` か `.thin`**。`.on` にすると全部が「今回直す」に見える。段の使い分けは `parts/marks.md`
- ／`.op` 追加・変更・削除の札（`.a` `.c` `.d`。ソースの ADD・CHG・DEL と同じ）／`.delta` 前 → 後／`.tg` ここを直す／`.pin` 説明の番号（下に `.pins` で 1 行ずつ）
- 小さな絵 `<svg class="ic"><use href="#…"/></svg>`: `#win` `#tbl` `#vw` `#dw` `#xls` `#key` `#pc` `#srv` `#person` `#zoom`。大きな絵は `#mon`（画面つきの PC）・`#db`・`#paper`・`#folder`・`#funnel`・`#sort`。色は親の `color` に付いてくる
