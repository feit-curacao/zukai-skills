## 流れと戻る道

誰がどの段を受け持ち、どこで渡し、どこへ戻るか。段の並びと、つながりの相手だけを書く。線・戻る矢印・場所は base.html が決めるので、座標も大きさも書かない。

```html
<div class="relay" role="group" aria-label="注文の承認。申請者の申請を課長が確かめて承認し、申請者が発注する。書き漏れと予算の超過は、申請へ戻る">
  <ul class="rl-rows"><li class="rl-who m"><svg><use href="#person"/></svg>申請者</li><li class="rl-who c"><svg><use href="#person"/></svg>課長</li></ul>
  <ol class="rl-steps">
    <li class="rl-st m hu" id="rl-ask"><svg><use href="#person"/></svg><small class="rl-by">申請者</small><b>申請</b></li>
    <li class="rl-st c hu"><svg><use href="#person"/></svg><small class="rl-by">課長</small><b>内容の確認</b><span class="rl-back" data-to="rl-ask">書き漏れ<small>申請へ戻る</small></span></li>
    <li class="rl-st c hu"><svg><use href="#person"/></svg><small class="rl-by">課長</small><b>承認</b><span class="rl-back" data-to="rl-ask">予算を超える<small>申請へ戻る</small></span></li>
    <li class="rl-st m hu"><svg><use href="#person"/></svg><small class="rl-by">申請者</small><b>発注</b></li>
  </ol>
</div>
```

1 つが 3 つに分かれて、また 1 つに戻る。`.with` は「前の段と同じ列」。枝の行の色が違えば、担当をまたいで分かれて集まる。

```html
<div class="relay" role="group" aria-label="出荷。人が頼むと、受付が梱包・送り状・請求書を同時に進め、人は最後に確かめる。在庫が足りない時だけ、人に聞く">
  <ul class="rl-rows"><li class="rl-who m"><svg><use href="#person"/></svg>人</li><li class="rl-who c"><svg><use href="#pc"/></svg>機械</li></ul>
  <ol class="rl-steps">
    <li class="rl-st m hu"><svg><use href="#person"/></svg><small class="rl-by">人</small><b>まとめて頼む</b></li>
    <li class="rl-st c" id="rl-in"><svg><use href="#pc"/></svg><small class="rl-by">機械</small><b>受付</b></li>
    <li class="rl-st m hu with if"><svg><use href="#person"/></svg><small class="rl-by">人</small><b>答える</b><span class="rl-ask" data-to="rl-in">足りない時だけ<small>受付と行き来</small></span></li>
    <li class="rl-free m">手が空く</li>
    <li class="rl-st c"><svg><use href="#parcel"/></svg><small class="rl-by">機械</small><b>梱包</b></li>
    <li class="rl-st c with"><svg><use href="#truck"/></svg><small class="rl-by">機械</small><b>送り状</b></li>
    <li class="rl-st c with"><svg><use href="#mail"/></svg><small class="rl-by">機械</small><b>請求書</b></li>
    <li class="rl-st m hu"><svg><use href="#person"/></svg><small class="rl-by">人</small><b>確かめる</b></li>
  </ol>
</div>
```

| 見せたいこと | 書き方 |
|---|---|
| 行（誰） | `.rl-who` を上から順に。色は `.m` `.c`、3 つ目は色なし。段は同じ色の行に入る |
| 担当の名前 | 段の `<b>` の前に `<small class="rl-by">課長</small>`。どの段にも書く。縦の並びでは小さい札で見え、横の図では読み上げにだけ残る |
| 段 | `.rl-st` と行の色。人は `.hu`（丸）、別の目で確かめる段は `.chk` と `#zoom`（白抜き） |
| 進む・渡す | 書かない。次の段へ自動で引く。違う先へ進む時だけ `.rl-go` と `data-to`（自動の線の代わりになる。`.if` を付ければ自動の線に足す。前の段を指すと戻る矢印になる） |
| 戻る | `.rl-back` と `data-to`。遠くへ戻るほど太く、山が高い。`.far` を足すと「4 つ手前まで戻る」が大きく出る（数は書かない。1 図に 1 本。2 本で △） |
| 行き来 | 相手の段の次に `.with` の段を置き、`.rl-ask` と `data-to`。何度もなら `.many`。`.rl-set` の中では `.with` なしで、隣にも離れた段にも書ける |
| 同時に進む | 2 つ目から `.with`。行の色は違ってもよい。同じ数が続けば上から 1 対 1、数が違えば全部と結ぶ（違う結び方は `.rl-go`） |
| ある時だけ | 段か `.rl-back` `.rl-go` に `.if`（点線） |
| くり返す範囲 | `<li class="rl-set c"><b>1 件ごとに</b><ol>…段…</ol></li>`。中の段へ戻ると、中で小さく回る |
| 段の中身 | 段の中に [中身を見る](peek.md) の `.peek`。人の丸の段より、四角の段に向く |
| 空いている事を言う | `.rl-free` と行の色。2〜5 字。いちばん広い空きに、入る大きさで出る。その行に空きが在る時だけ置く（入る空きが無いと、図が縦の並びになる） |

- `<small>` は行き先。幅 760px 以下・印刷・JavaScript が動かない時・横に入りきらない時は、縦の並びになってこれが読まれる。`data-to` の有る所には必ず書く
- `aria-label` は、誰が・どの順で・どこへ戻るかを文で書く（線は読み上げに出ない）
- `data-to` は同じ `.relay` の中の、ほかの段の `id`。同じページに 2 つ置くときは `id` を分ける。引けない線は、2 つの点検が ✕ で知らせる。言葉の札が別の線や段に載った時は、撮影の点検が ✕ で知らせる
- 段の名前は 2〜8 字、戻る理由は 15 字まで。広い画面で 1 列に並ぶのは 9 段くらい（人と機械が交互なら 15 段）
- `.rl-set` の中は 1 列だけ（分かれる段は囲みの外に置く）
- 横幅いっぱいの区切りに置く（`.two` などの中に入れない）。前と後を比べるなら上下に 2 つ。それぞれの上に `<p class="cap"><b class="when">今まで</b></p>`（後は `when af`）を置き、見出しは変わった事を数で言う
- 使わない場面: 戻る道も渡す相手も無い順番なら `.seq`、細かいやりとりの順なら `.sq`、担当と期間なら `.lanes`
