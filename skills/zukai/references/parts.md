# 部品の見本（assets/base.html の CSS で動く）

中身に合う部品を選んで、HTML をそのまま写して文字を替える。CSS は base.html に全部入っている（足すときは base.html にも足す）。
クラス名は短いので、下の見出しで「何に使うか」から探す。ソースの直し方・DB・仕様・段取りの部品は `parts-dev.md`、ページ全体の並びは `recipes.md`。

目次: [記号](#記号) / [最初の大きな図](#最初の大きな図) / [手順の流れ](#手順の流れ) / [今と直したあと](#今と直したあと案の比べ) / [やりとりの順番](#やりとりの順番シーケンス図) / [画面の部品](#画面の部品) / [場面ごとのカード](#場面ごとのカード) / [フラグの帯](#フラグ桁の帯) / [ファイルの中身](#ファイルの中身) / [使う列と使わない列](#使う列と使わない列) / [仕分け](#仕分け) / [数の比べ](#数の比べ) / [気をつける所](#気をつける所) / [直すファイル](#直すファイルとほかの作業) / [確かめたこと・質問と答え](#確かめたこと質問と答え) / [新しい帯](#新しく足した中身) / [次にやること](#次にやること)

## 記号

ページ全体で意味を変えない。

| 見た目 | HTML | 意味 |
|---|---|---|
| 黄色の丸に黒の ! | `<span class="hz">!</span>` | 気をつける所・困ること |
| シアンの丸に ✓ | `<span class="ok">✓</span>` | 確かめた・答えが出た・よい |
| 黒の丸に黄の ✕ | `<span class="ng">✕</span>` | だめ・起きてしまうこと |
| 破線のカード | `<div class="cd wip">` | 作業中・まだ無い |
| 灰色の丸い札 | `<span class="tag">12/9 先方の答えを反映</span>` | いつの情報か・補足の札 |
| 太いシアンの枠 | `<div class="panel pick">` | 勧める案・直したあと |

注意の一行: `<div class="warn"><span class="hz">!</span>〈何が起きるか〉</div>`

開発の部品で足した記号（黄に黒の縁＝今回変わる所、追加・変更・削除の札、前 → 後、説明の番号）は `parts-dev.md` の「共通の小さな部品」。

## 最初の大きな図

base.html の `figure.loop` が見本（2 つのシステムの間を、ファイルが一周する。動く紙つき）。
- 横長（`.wide`）と縦長（`.tall`、900px 未満で入れ替わる）の 2 枚を必ず作る。横長 1 枚だけだと、スマホで文字が 5px ほどに縮む
- 絵は実物に寄せる: 画面（タイトルバーと確定ボタン）、紙（`#paper`）、フォルダ（`#folder`）、DB（`#db`）、処理（`#gear` と `#clock`）
- 動くのは流れを見せるトークン 1 つだけ（`<g class="tok">…<animateMotion path="…"/></g>`）。path は矢印の線をなぞる
- 仕組みでない題材は、題材そのものを大きく描く: 案の比べなら案を並べた図、状況なら段の帯（下の「次にやること」を大きくしたもの）、データの形なら桁の帯

## 手順の流れ

操作の順番。ボタンは本物らしい `.btn` で、画面名は `.st` で。

```html
<div class="seq">
  <span class="st">元の注文</span><span class="ar">→</span>
  <span class="btn">予約注文</span><span class="ar">→</span>
  <span class="st">新しい注文<span class="tag">梱包の明細もコピー</span></span><span class="ar">→</span>
  <span class="st"><svg viewBox="0 0 52 66"><use href="#paper"/></svg>前の明細で送る</span><span class="hz">!</span>
</div>
```

同じ順番を 2 通り並べるとき（左に見出し）:

```html
<div class="panel">
  <div class="seq"><span class="lbl">①〜⑤</span><span class="st"><svg><use href="#disk"/></svg>保存</span><span class="ar">→</span><span class="st"><svg viewBox="0 0 52 66"><use href="#paper"/></svg>送る</span></div>
  <div class="seq"><span class="lbl">⑥</span><span class="st"><svg viewBox="0 0 52 66"><use href="#paper"/></svg>送る</span><span class="ar">→</span><span class="st"><svg><use href="#disk"/></svg>保存</span></div>
  <div class="warn"><span class="hz">!</span>⑥ は送るのに失敗しても、削除はそのまま進む</div>
</div>
```

## 今と直したあと・案の比べ

左右 2 枚。勧める方（直したあと）に `.pick` と札。760px 未満で縦に並ぶ。

```html
<div class="two">
  <div class="panel"><b>今</b>
    <div class="seq"><span class="st">③ ギフト加工指示 <span class="btn">確定</span></span><span class="ar">→</span><span class="ng">✕</span><span>前の明細で送る</span></div>
  </div>
  <div class="panel pick"><span class="tag" style="align-self:flex-start">こちらを勧める</span><b>共通の関数で直す</b>
    <div class="seq"><span class="st">③ ギフト加工指示 <span class="btn">確定</span></span><span class="ar">→</span><span class="ok">✓</span><span>送らない</span></div>
  </div>
</div>
```

3 案なら `.three`、4 つなら `.four`（中は `.oc` のカード）。

## やりとりの順番（シーケンス図）

誰が誰に、どの順で渡すか。`.anim` を付けると行ごとに進む。上から下へ時間が進む。`--n` は登場する数。メッセージは `--a`＝左の端の列、`--b`＝右の端の列＋1（2 列目から 3 列目へなら `--a:2;--b:4`）。右から左へ向かうときは `rev` を付ける（列の指定は同じく小さい方から）。色は `c`（自分の側）・`m`（相手）。

```html
<div class="sq anim" style="--n:3" role="img" aria-label="注文入力で確定すると、保存してから CSV を共有フォルダに置き、倉庫システムが読む">
  <span class="ll" style="--i:1"></span><span class="ll" style="--i:2"></span><span class="ll" style="--i:3"></span>
  <div class="ac c">注文システム</div><div class="ac y">共有フォルダ</div><div class="ac m">倉庫システム</div>
  <div class="sr"><div class="ms c self" style="--a:1;--b:2">保存</div></div>
  <div class="sr"><div class="ms c" style="--a:1;--b:3">CSV を置く</div></div>
  <div class="sr"><div class="ms m" style="--a:2;--b:4">CSV を読む</div></div>
  <div class="sr"><div class="ms m rev" style="--a:2;--b:4">予定の CSV を置く <span class="hz">!</span></div></div>
</div>
```

- 自分の中だけの処理（保存など）は `self` を付け、その列だけ（`--a:1;--b:2`）にする。線の上に小さな箱が付き、文字は右に出る
- メッセージの文字は 10 字くらいまで。長いときは下に `.note` を 1 行

## 画面の部品

「画面での動き」で説明するときに。古い業務アプリ（Windows の画面）に似せてある。似せる画面は案件の設定（.zukai/settings.md の「似せる画面」）で決める。

```html
<span class="btn">確定</span>                     <!-- ふつうのボタン -->
<span class="btn dis">CSV 作成</span>              <!-- 押せないボタン -->
<span class="btn cm">明細</span>                   <!-- 確定済みで水色のボタン -->
<span class="cbx"><i></i>ピッキングリスト・配送伝票</span>  <!-- 選べないチェック -->
<div class="mbox"><div class="mt">注文システム</div><div><span class="hz">!</span>〈メッセージの文言そのまま〉</div><div class="ob"><span class="btn">OK</span></div></div>
<div class="swrow"><span class="lb">元の注文</span><span class="btn cm">明細</span><span class="btn cm">送り先</span></div>
<span class="fl">フラグ <i>0 新規</i>初回だけ、あとは <i>1 変更</i></span>
```

画面ごとの「変わること」をカードで並べる:

```html
<div class="four">
  <div class="oc"><b>注文入力</b><span class="btn dis">CSV 作成</span><span class="note">出荷の明細を確定し直すまで押せない</span></div>
  <div class="oc"><b>納品書印刷</b><span class="cbx"><i></i>ピッキングリスト</span><span class="note">梱包の明細を確定し直すまで選べない</span></div>
</div>
```

## 場面ごとのカード

番号つきの場面（①〜⑦ など）を、まとまりごとに色の地で囲む。最初のまとまりだけ `.pre`（シアンの地）。

```html
<div class="grid4">
  <div class="grp pre"><div class="gh">CSV 作成の前だけ送る</div>
    <div class="cards">
      <div class="cd"><span class="no">①</span><span class="sc">注文入力</span><span class="btn">確定</span><span class="fl">フラグ <i>0 新規</i></span></div>
      <div class="cd"><span class="no">②</span><span class="sc">梱包の明細入力</span><span class="btn">確定</span></div>
    </div>
  </div>
  <div class="grp"><div class="gh">予定を組んだとき</div>
    <div class="cards"><div class="cd wip"><span class="no">⑦</span><span class="sc">出荷の予定表</span><span class="tag">先方が作業中</span></div></div>
  </div>
</div>
```

`.grid4` は 4 まとまり用（列の幅 1.6:1:1.6:1）。数が違うときは `grid-template-columns` を中身に合わせる。
同じ形の場面を 6 つ並べるだけなら `.six` と `.oc`（`.oc.bad` は黒枠）。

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

## ファイルの中身

CSV などの中身を、紙の絵に行として並べる。場面ごとに紙を並べると、違いが一目でわかる。

```html
<div class="papers">
  <div class="pp"><span class="ph">① 注文確定</span>
    <div class="paper">
      <div class="r rp"><span>通常 まとめて 1 行</span><span><code>501</code> <span class="hz">!</span></span></div>
      <div class="r rt"><span>ギフト 1 つ目</span></div>
      <div class="r rn"><span>ギフトの行は出ない</span></div>
      <p class="pf">箱が 1 つなら <code>501-1</code></p>
    </div>
  </div>
</div>
```

`.rp`＝塗りの行（主な行）、`.rt`＝枠の行（ほかの種類）、`.rn`＝破線（出ない行）。

## 使う列と使わない列

表のうち、送る列だけ色を付け、送らない列は打ち消し線。

```html
<div class="sched" role="img" aria-label="〈どの列だけを使うか〉">
  <div class="hd off">倉庫</div><div class="hd off">棚</div><div class="hd off">梱包順</div><div class="hd on">出荷日</div>
  <div class="to"><span class="ar">→</span><svg class="mini" viewBox="0 0 52 66"><use href="#paper"/></svg><span class="note">CSV に入るのは出荷日だけ</span></div>
  <div class="off">東</div><div class="off">A-3</div><div class="off">3</div><div class="on">12/10</div>
  <div class="off">西</div><div class="off">B-1</div><div class="off">1</div><div class="on">12/11</div>
  <div class="off" style="border:0">（例）</div><div style="border:0"></div><div style="border:0"></div><div style="border:0"></div>
</div>
```

## 仕分け

入口 → 処理 → 行き先の箱。900px 未満で縦になり、矢印が下を向く。

```html
<div class="flow">
  <div class="src"><svg class="mini" viewBox="0 0 52 66"><use href="#paper"/></svg><b>予定の CSV</b></div>
  <span class="ar">→</span>
  <div class="mach"><svg viewBox="0 0 64 64"><use href="#gear"/></svg><div><b>取り込み</b><p class="note">10 分ごと。倉庫の名前で行き先を決める</p></div></div>
  <span class="ar">→</span>
  <div class="bins">
    <div class="bin"><div><b>通常の注文</b><small>orders</small></div><span class="tag">ほかの全部</span></div>
    <div class="bin"><div><b>ギフト注文</b><small>gift_orders</small></div><span class="lock">テスト用の 12 件だけ</span></div>
  </div>
</div>
<div class="out">
  <div class="res"><svg viewBox="0 0 80 58"><use href="#folder"/></svg><div><b>SUCCESS</b><br><span class="note">全部入ったら</span></div></div>
  <div class="res"><svg viewBox="0 0 80 58"><use href="#folder"/></svg><div><b>ERROR</b><br><span class="note">1 行でも失敗したら</span></div></div>
</div>
```

## 数の比べ

横棒は HTML の % 幅で（いちばん大きい数を 100%）。数は右の列に。

```html
<div class="hb"><span>仕様書</span><div class="tr"><div class="f" style="width:100%;background:var(--sub)"></div></div><em>51</em></div>
<div class="hb"><span>今の注文システム</span><div class="tr"><div class="f" style="width:98%;background:var(--c)"></div></div><em>50</em></div>
```

場所ごとに値が違うだけなら、札を並べる:

```html
<div class="enc"><div class="stamp">書く側<b>指定なし</b></div><div class="stamp">読む側<b>Shift-JIS</b></div><div class="stamp">手元の CSV<b>UTF-8</b></div></div>
```

## 気をつける所

黒枠のカードを 2×2 で。見出しに ! を付け、中は小さな図 1 つと 1〜2 行。

```html
<div class="cau">
  <div class="cc"><h3><span class="hz">!</span>本番で動いている版がわからない</h3>
    <div class="vs"><div class="box">本番の注文システム</div><span class="eq">＝？</span><div class="box c">main（v1.4）</div></div>
    <p class="note">違っていたら、直す元が変わる</p>
  </div>
  <div class="cc"><h3><span class="hz">!</span>テストのつもりで本番へ送る心配</h3>
    <div class="vs"><div class="box">テストの注文システム</div><div class="dash"><span>?</span></div><div class="box m">本番の相手</div></div>
  </div>
</div>
```

カードの中で使える小さな図: `.vs`（A ＝？ B、A ≠ B）、`.dash`（つながっているかわからない線）、`.tline`（版の前後。`.lost` は消える版）、`.tiles`（触られている場所を並べ、`<svg><use href="#pen"/></svg>` で印）。

```html
<div class="tline"><div><i></i>元にした古い版</div><div class="lost"><i></i>8/28 の別の修正</div><div><i></i>今の main</div></div>
```

## 直すファイルと、ほかの作業

同じファイルを誰が触っているか。

```html
<div class="files">
  <div class="file"><code class="p">warehouse_sync.js</code><div class="who"><span class="w1">今回の修正</span><span class="w2">先方の作業（作業中）</span></div><span class="note">直す関数は重なっていない</span></div>
</div>
```

## 確かめたこと・質問と答え

```html
<div class="checks">
  <div class="chk"><span class="ok">✓</span>〈ソースで確かめたことを 1 行〉</div>
</div>
<div class="ask">
  <div class="done"><span class="ok">✓</span><span><s>〈聞いたこと〉</s><br><b>12/9 答え: 〈答え〉 → 〈どう反映したか〉</b></span></div>
</div>
```

まだ答えの無い質問は `.done` にせず `.warn` で。答えが出ても消さずに、打ち消し線と答えにする（経緯が一目でわかる）。
カードの中に小さく答えを添えるとき: `<span class="ans"><span class="ok">✓</span>先方: これでよい</span>`

## 新しく足した中身

案件が進んで出し直すとき、新しい中身はいちばん上のこの帯に入れる。

```html
<section class="band new" id="preorder">
  <div class="in">
    <span class="badge">12/8 の新しい依頼</span> <span class="tag">12/9 先方の答えを反映</span>
    <h2>〈結論の一文〉</h2>
    …
  </div>
</section>
```

一部だけ答えが出たら、その場所に `.done` の箱を足す（`<div class="done"><span class="ok">✓</span><span>〈いつ・何が決まったか〉</span></div>`）。

## 次にやること

番号の段と、いちばん効く一手を黄色の帯で。

```html
<div class="steps">
  <div class="step"><span class="no">1</span>最新を取り込む</div><span class="ar">→</span>
  <div class="step"><span class="no">2</span>計画を出して了承をもらう</div><span class="ar">→</span>
  <div class="step"><span class="no">3</span>直して確かめる</div>
</div>
<div class="best"><svg width="46" height="58" viewBox="0 0 52 66" style="flex:none"><use href="#paper"/></svg><div><b>いちばん早く片付く一手</b><br>〈それと理由を 1 行〉</div></div>
```
