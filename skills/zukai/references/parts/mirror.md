## 左右でそろう対比

今とこれからを、左右の同じ行に並べる。変わらない段は控えめ、足された・消えた・変わった所だけが大きく目に入る。段は 1 回だけ書き、変わる所に印を付ける。左右の 2 枚・矢印・点線の空きは base.html が作るので、座標も大きさも書かない。

流れ（`<ol>`。下向きの矢印が付く）:

```html
<div class="mirror" role="group" aria-label="本の貸し出し。貴重な本だけ、窓口の受け付けの後に館長の許可が足される。ほかの本は今のまま受け取りへ進む">
  <ol>
    <li><svg><use href="#person"/></svg><small>利用者</small><b>申し込み</b></li>
    <li><svg><use href="#person"/></svg><small>窓口</small><b>受け付け</b></li>
    <li class="add"><svg><use href="#person"/></svg><small>館長</small><b>許可</b><em>貴重な本</em><em class="else">ほかの本はそのまま</em></li>
    <li><svg><use href="#book"/></svg><b>受け取り</b></li>
  </ol>
</div>
```

画面の見た目（`.scr` と画面の名前 `.mr-t`。名前と値を、実際の文言で）:

```html
<div class="mirror scr" role="group" aria-label="貸し出しの画面。返す日の 5月20日 の後ろに曜日（水）が足される。日付とほかの欄は同じ">
  <p class="mr-t">貸し出し中</p>
  <ul>
    <li><small>書名</small><b>星の図鑑</b></li>
    <li><small>冊数</small><b>1 冊</b></li>
    <li><small>返す日</small><b>5月20日<ins>（水）</ins></b></li>
  </ul>
</div>
```

一覧の増減（`<ul>`。矢印なし）:

```html
<div class="mirror" role="group" aria-label="お客様に聞く項目。FAX 番号が消え、メールアドレスが足される。ほかの 3 つは同じ">
  <ul>
    <li><svg><use href="#person"/></svg><b>お名前</b></li>
    <li><svg><use href="#phone"/></svg><b>電話番号</b></li>
    <li class="del"><svg><use href="#paper"/></svg><b>FAX 番号</b></li>
    <li class="add"><svg><use href="#mail"/></svg><b>メールアドレス</b></li>
    <li><svg><use href="#truck"/></svg><b>届け先</b></li>
  </ul>
</div>
```

数・役が変わる:

```html
<div class="mirror" data-was="前" data-now="直したあと" role="group" aria-label="問い合わせの返事。下書きを作る役が、担当の人から AI に変わる。1 日の件数は 20 件から 60 件に増える">
  <ul>
    <li><del><svg><use href="#person"/></svg></del><ins><svg><use href="#pc"/></svg></ins><small>下書き</small><b><del>担当の人</del><ins>AI</ins></b></li>
    <li><svg><use href="#mail"/></svg><small>1 日の返事</small><b><del>20 件</del><ins>60 件</ins></b></li>
    <li><svg><use href="#person"/></svg><small>送る前の確認</small><b>担当の人</b></li>
  </ul>
</div>
```

| 見せたいこと | 書き方 |
|---|---|
| 足す段・項目 | `<li class="add">`。今 には点線の空き「ここに足される」が出る |
| 消す段・項目 | `<li class="del">`。これから には点線の空き「なくなる」が出る |
| 中の一部が変わる | 前の字を `<del>`、後の字を `<ins>`。足すだけなら `<ins>` だけ（今 には小さい空きが出る）。絵が変わる時も同じに包む |
| 誰がするか | 頭に絵と、`<small>` に役の名前。人は `#person` `#team`（丸）、AI・仕組みは `#pc` `#srv` `#gear`（四角）。分からなければ書かない |
| 条件が合う時だけ通る段 | 段の終わりに `<em>条件</em>` と `<em class="else">ほかはどうなるか</em>`。ほかの分が、段の横を抜ける道で出る |
| 見出しの言葉 | 「今」「これから」を替えるなら `data-was` `data-now`。`data-was="今まで"`（済んだ後）の時は、空きの字が「無かった」「なくした」になる |

- 「ほかは」の札は 10 字くらいまで。狭い幅では縦に積む（6 字までの数字と英字の語は割れない）
- 印は変わる所だけ。1 つも無いと点検が △ で知らせる。段は 3〜6、名前は 8 字くらいまで
- `aria-label` に、何が変わるかを文で書く
- 使わない場面: 並びがまるごと違う（`.two.ba`）、枝の両方に別の段が続く（`.dec`）、戻る道や受け渡しが肝（`.relay`）、数の差そのものを大きく見せる（`.hb` `.z-less`）
