# 開発の説明に使う部品（assets/base.html の CSS で動く）

基本の部品（記号・一周の図・手順・比べの 2 枚・シーケンス図・カード・注意など）は `parts.md`。ここは、ソースの直し方・DB・仕様・段取りを見せる部品。
HTML をそのまま写して文字を替える。例の名前（関数・列・表）は説明のための仮のもの。

目次:
- 共通: [小さな部品](#共通の小さな部品)
- 比べる: [対照表](#対照表1-行ずつ比べる) / [時系列の比べ](#時系列の比べ同じ時間の軸に-2-本) / [切り替え](#切り替え同じ形の図を入れ替える)
- 流れ: [ここを直すと拡大](#流れの中のここを直すと拡大) / [データの流れ（絵つき）](#データの流れ絵つき) / [構成図](#構成図) / [誰が何をするか](#誰が何をするか)
- ソース: [変えるファイル](#変えるファイル何をなぜ) / [差分](#ソースの差分) / [呼び出しの木](#呼び出しの木) / [影響の広がり](#影響の広がり) / [原因をたどる](#原因をたどる)
- 仕様: [画面の見本](#画面の見本) / [帳票のシート](#帳票のシート) / [状態の移り変わり](#状態の移り変わり) / [分かれ道](#分かれ道) / [判定の表・テストの表](#判定の表テストの表)
- DB: [表のつながり・表の変更](#表のつながり表の変更) / [データの出どころ](#データの出どころ) / [行の変化](#行の変化) / [SQL を絵で](#sql-を絵で) / [本番の変更の手順](#本番の変更の手順)
- 段取り・決める: [進み具合](#案件の進み具合) / [いつ・どの順に](#いつどの順に) / [予定の帯](#予定の帯) / [決めてほしいこと](#決めてほしいこと) / [2 つの物差し](#2-つの物差しで置く) / [用語の対応](#用語の対応) / [開くと出る細かいこと](#開くと出る細かいこと)

## 共通の小さな部品

どの部品の中でも同じ意味で使う。**黄に黒の縁＝今回変わる・直すところ**、シアン＝自分の側・直したあと、マゼンタ＝相手、点線＝無い・まだ。

```html
<div class="seq">
  <span class="nd">ふつうの箱</span><span class="nd c">自分の側</span><span class="nd m">先方</span><span class="nd on">今回直す</span><span class="nd off">無い・使わない</span>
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

- `.nd` 箱（`.c` `.m` `.on` `.off`）／`.op` 追加・変更・削除の札（`.a` `.c` `.d`。ソースの ADD・CHG・DEL と同じ）／`.delta` 前 → 後／`.tg` ここを直す／`.pin` 説明の番号（下に `.pins` で 1 行ずつ）
- 小さな絵 `<svg class="ic"><use href="#…"/></svg>`: `#win` `#tbl` `#vw` `#dw` `#xls` `#key` `#pc` `#srv` `#person` `#zoom`。大きな絵は `#mon`（画面つきの PC）・`#db`・`#paper`・`#folder`・`#funnel`・`#sort`。色は親の `color` に付いてくる

## 対照表（1 行ずつ比べる）

場面・項目ごとに「従来」と「変えたあと」を 1 行で。**違う行（`.df`）だけ色**、同じ行は「同じ」とだけ書く。

```html
<div class="cmp" role="img" aria-label="4 つの場面のうち、予約注文の 2 つだけが変わる">
  <div class="ch"><span>場面</span><span>従来</span><span class="af">変えたあと</span></div>
  <div class="cr"><span class="k">① 注文確定</span><span>CSV を送る</span><span>同じ</span></div>
  <div class="cr df"><span class="k">② 予約注文</span><span><span class="ng">✕</span>前の明細で送る</span><span><span class="ok">✓</span>明細の確定まで送らない</span></div>
  <div class="cr"><span class="k">③ ギフト加工</span><span>CSV を送る</span><span>同じ</span></div>
  <div class="cr df"><span class="k">④ 予約注文の取消</span><span><span class="ng">✕</span>何も送らない</span><span><span class="ok">✓</span>取消の CSV を送る</span></div>
</div>
```

- スマホでは項目名が上の段になり、従来と変えたあとが左右に残る
- 8 行を超えるなら、変わる行だけ残し、最後に「ほか 6 つは同じ」と 1 行

## 時系列の比べ（同じ時間の軸に 2 本）

順番・時間で違いが出るとき。**PC では時間が右へ、スマホでは下へ自動で向きが変わる**。段が 6 つを超える・文字が長いときは `.v` で常に下へ。

```html
<div class="tcmp" style="--n:4" role="img" aria-label="従来は予約注文の確定で前の明細を送る。変えたあとは明細を確定したときに送る">
  <span class="tq" style="--i:1">注文を作る</span><span class="tq" style="--i:2">予約注文で確定</span><span class="tq" style="--i:3">明細を確定</span><span class="tq" style="--i:4">CSV 作成</span>
  <span class="vl" style="--v:1">従来</span><span class="trk" style="--v:1"></span>
  <span class="vl af" style="--v:2">変えたあと</span><span class="trk" style="--v:2"></span>
  <span class="ev" style="--v:1;--i:1">送る</span>
  <span class="ev" style="--v:1;--i:2">送る<span class="hz">!</span></span>
  <span class="ev" style="--v:1;--i:3">送る</span>
  <span class="ev" style="--v:2;--i:1">送る</span>
  <span class="ev nx" style="--v:2;--i:2">送らない</span>
  <span class="ev df" style="--v:2;--i:3;--e:5">ここで送る</span>
</div>
```

- `--n`＝段の数、`--i`＝何段目、`--v`＝何本目（1＝従来、2＝変えたあと）。いくつかの段にまたがるなら `--e`＝終わりの段＋1（ほかの部品と同じ数え方）。3 本なら `--m:3`
- `.ev.df`＝変わるところ（黄）、`.ev.nx`＝起きない（点線）、`.ev.c`＝ふつうに起きることを強める

## 切り替え（同じ形の図を入れ替える）

同じ形の図で一部だけ違うとき、上のボタンで入れ替える（JS なし）。止まった画面では片方しか見えないので、**違いが大事なら `.cmp` か `.two` を先に**。`name` と `id` はページの中で重ねない。

```html
<div class="flip">
  <input type="radio" name="flip1" id="flip1a" checked><label for="flip1a">従来</label>
  <input type="radio" name="flip1" id="flip1b"><label for="flip1b">変えたあと</label>
  <div class="fv"><div class="seq"><span class="st">予約注文</span><span class="ar">→</span><span class="btn">確定</span><span class="ar">→</span><span class="st"><svg viewBox="0 0 52 66"><use href="#paper"/></svg>前の明細で送る</span><span class="ng">✕</span></div></div>
  <div class="fv"><div class="seq"><span class="st">予約注文</span><span class="ar">→</span><span class="btn">確定</span><span class="ar">→</span><span class="st tgt">明細の確定まで待つ</span><span class="ok">✓</span></div></div>
</div>
```

## 流れの中の「ここを直す」と拡大

ソースの話は **流れ（シーケンス・手順）→ 直す場所に印 → その中を拡大 → 差分** の順に見せる。印は `.ms.tgt`（シーケンス）・`.st.tgt`（手順）・`.pn.tgt`（データの流れ）と `.tg`。拡大の札と流れの番号をそろえる。

```html
<div class="sq" style="--n:3" role="img" aria-label="確定すると保存し、CSV を作る関数を呼んで共有フォルダに置く。② の CSV を作るところを直す">
  <span class="ll" style="--i:1"></span><span class="ll" style="--i:2"></span><span class="ll" style="--i:3"></span>
  <div class="ac c">注文入力</div><div class="ac c">CSV を作る関数</div><div class="ac y">共有フォルダ</div>
  <div class="sr"><div class="ms c self" style="--a:1;--b:2">① 保存</div></div>
  <div class="sr"><div class="ms c tgt" style="--a:1;--b:3">② 作って <span class="tg">ここを直す</span></div></div>
  <div class="sr"><div class="ms c" style="--a:2;--b:4">③ CSV を置く</div></div>
</div>
<div class="zm"><span class="zh"><svg><use href="#zoom"/></svg>② の中</span>
  <div class="seq"><span class="st">注文を読む</span><span class="ar">→</span><span class="st tgt">予約注文なら明細の確定を見る</span><span class="ar">→</span><span class="st">1 行ずつ書く</span></div>
</div>
```

拡大の中には手順（`.seq`）・呼び出しの木・差分のどれを入れてもよい。拡大は 1 ページに 1〜2 か所まで。

## データの流れ（絵つき）

どこが何をして、何がどこへ渡るか。PC と PC、DB の列、関数と関数のどれでも、**ものを絵で**並べ、矢印に渡るものを書く。`.anim` で紙が矢印の上を動く（ページの頭に動く図があるときは付けない）。

```html
<div class="pipe anim" role="img" aria-label="注文の表の出荷日を、CSV を作る関数が読んで共有フォルダに置き、倉庫システムが 10 分ごとに読む">
  <div class="pn"><svg class="s" viewBox="0 0 64 70"><use href="#db"/></svg><b>注文の表</b><div class="cols"><span>注文番号</span><span class="on">出荷日</span><span>明細</span></div></div>
  <div class="pa"><b>出荷日</b><i></i><span>確定のとき</span></div>
  <div class="pn tgt"><div class="fnc"><code>make_csv()</code><span><i>入</i>注文番号</span><span><i>出</i>CSV 1 行</span></div><span class="tg">ここを直す</span></div>
  <div class="pa"><b>CSV</b><i></i><span>1 注文 1 行</span></div>
  <div class="pn"><svg class="s" viewBox="0 0 80 58"><use href="#folder"/></svg><b>共有フォルダ</b></div>
  <div class="pa m"><b>読む</b><i></i><span>10 分ごと</span></div>
  <div class="pn m"><svg viewBox="0 0 120 100"><use href="#mon"/></svg><b>倉庫システム</b></div>
</div>
```

- もの（`.pn`）: PC は `#mon`（`.c` 自分・`.m` 相手で色が変わる）、DB は `#db`＋列（`.cols`、使う列 `.on`・変わる列 `.chg`）、関数は `.fnc`（入・出を 1 行ずつ）、ファイルは `#paper`、フォルダは `#folder`
- 矢印（`.pa`）: 上に渡るもの（`<b>`）、下に「いつ」（`<span>`）。`.c` `.m` で色、`.back` で逆向き
- 1 列に 4 つまで（5 つ以上は 2 段に分けるか、ページの頭の一周の図にする）。スマホでは縦に並ぶ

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

`.lk.two`＝両向き、`.lk.dsh`＝ときどき・ファイルで渡す。`.zone.c` 自分・`.m` 相手・`.y` ファイルの置き場。

## 誰が何をするか

役割ごとの行に、順番の番号つきのカード。左から右へ進む。スマホでは役割ごとに縦に並ぶ（番号で順がわかる）。

```html
<div class="lanes" style="--n:5" role="img" aria-label="あなたが最新を取り込み、Claude が準備して直し、あなたが手元で確かめ、テスト担当が確認する">
  <div class="ln"><span class="lnm"><svg><use href="#person"/></svg>あなた</span><div class="lt"><span class="lc on" style="--s:1"><span class="no">1</span>最新を取り込む</span><span class="lc" style="--s:4"><span class="no">4</span>手元で確かめる</span></div></div>
  <div class="ln c"><span class="lnm"><svg><use href="#pc"/></svg>Claude</span><div class="lt"><span class="lc" style="--s:2"><span class="no">2</span>準備する</span><span class="lc" style="--s:3"><span class="no">3</span>直す</span></div></div>
  <div class="ln m"><span class="lnm"><svg><use href="#person"/></svg>テスト担当</span><div class="lt"><span class="lc" style="--s:5"><span class="no">5</span>確認と登録</span></div></div>
</div>
```

`--n`＝段の数、`--s`＝何段目、続くなら `--e`＝終わりの段＋1。今の番は `.lc.on`。

## 変えるファイル（何を・なぜ）

```html
<div class="chl">
  <div><span class="op c">変更</span><code class="p">order_form.js</code><span><b>確定で予約注文を見分ける</b><span class="note">前の明細を送らないため</span></span></div>
  <div><span class="op a">追加</span><code class="p">preorder.js</code><span><b>予約注文かどうかを返す</b><span class="note">3 つの画面で使う</span></span></div>
  <div><span class="op d">削除</span><code class="p">old_export.sql</code><span><b>使っていないクエリ</b><span class="note">呼ぶところが 0 件</span></span></div>
</div>
```

「何を」は画面での動きの言葉で。理由は `.note` に 1 行。

## ソースの差分

直す行だけ。前後は 1〜2 行と `…` に縮める。説明は行の右の番号と、下の `.pins` で。`<` `>` は `&lt;` `&gt;` と書く。

```html
<figure class="diff">
  <figcaption><code>order_form.js</code><span class="tag">確定（on_confirm）</span></figcaption>
  <div class="code">
    <div class="skip">  …</div>
    <div>  if (order) {</div>
    <div class="del">    send_csv(order)</div>
    <div class="add">    // 予約注文は明細が確定するまで送らない</div>
    <div class="add">    if (!is_preorder(order)) send_csv(order)<span class="pin">1</span></div>
    <div>  }</div>
  </div>
</figure>
<div class="pins"><div><span class="pin">1</span>予約注文のときは、ここでは送らない（明細を確定したときに送る）</div></div>
```

1 つの差分は 15 行まで。それより長いなら、関数ごとに分けるか、拡大（`.zm`）の中で区切る。

## 呼び出しの木

どこから何が呼ばれるか。画面の行き来・フォルダの中にも使える。

```html
<ul class="tree">
  <li><span class="nd c"><svg class="ic"><use href="#win"/></svg>注文入力</span>
    <ul>
      <li><span class="nd">確定（on_confirm）</span>
        <ul>
          <li><span class="nd">保存</span></li>
          <li><span class="nd on">send_csv</span><span class="tg">ここを直す</span></li>
        </ul>
      </li>
      <li><span class="nd off">閉じる（on_close）</span><span class="note">関係なし</span></li>
    </ul>
  </li>
</ul>
```

## 影響の広がり

直すもの（黄）を真ん中に、内側が直接呼ぶところ、外側が画面・帳票で変わるところ。変わらないと確かめた所は下に ✓ で。

```html
<div class="ring r3"><span class="rh">画面・帳票で変わるところ</span>
  <div class="rc"><span class="nd"><svg class="ic"><use href="#win"/></svg>注文入力</span><span class="nd"><svg class="ic"><use href="#win"/></svg>梱包の明細入力</span></div>
  <div class="ring r2"><span class="rh">呼んでいるところ</span>
    <div class="rc"><span class="nd">on_confirm</span><span class="nd">on_preorder</span><span class="nd">omake_csv</span></div>
    <div class="core"><svg><use href="#pen"/></svg>is_preorder（足す関数）</div>
  </div>
  <div class="rc"><span class="nd"><svg class="ic"><use href="#xls"/></svg>納品書</span></div>
</div>
<div class="calm"><span class="ok">✓</span>変わらない: 注文入力・請求書・出荷日報</div>
```

## 原因をたどる

起きたこと（`.sym`）から「なぜ？」で下へ。いちばん下（`.root`）が直すところ。段ごとに、確かめたかどうかの札（`.ev`）。

```html
<div class="cause">
  <div class="sym"><span class="hz">!</span><b>予約注文で、前の明細の CSV が届く</b></div>
  <div><b>確定のたびに CSV を作り直している</b><span class="ev"><span class="ok">✓</span>ソースで確認</span></div>
  <div><b>CSV は梱包の明細の表から作る</b><span class="ev"><span class="ok">✓</span>ソースで確認</span></div>
  <div class="root"><b>予約注文は明細を前の注文からコピーする</b><span class="ev q">実機では未確認</span></div>
</div>
```

## 画面の見本

画面で何が変わるか。本物らしい窓に、変わる所（`.chg`、黄に黒の縁）と番号（`.pin`）を付け、右に番号ごとの説明。欄は話に要るものだけ（3〜6 個）。

```html
<div class="shot">
  <div class="win">
    <div class="wt">梱包の明細入力</div>
    <div class="wb">
      <div class="fr"><span class="fd">注文番号<span>501-1</span></span><span class="fd chg">出荷日<span>12/10</span></span><span class="pin">1</span></div>
      <table class="dw"><thead><tr><th>品</th><th>宛名</th><th>数量</th></tr></thead>
        <tbody><tr><td>1</td><td>本店</td><td>30</td></tr><tr class="sel"><td>2</td><td class="chg">支店</td><td>30</td></tr></tbody></table>
      <div class="ob"><span class="pin">2</span><span class="btn chg">確定</span><span class="btn">閉じる</span></div>
    </div>
  </div>
  <div class="pins">
    <div><span class="pin">1</span>出荷日が空だと、確定できない</div>
    <div><span class="pin">2</span>確定すると、CSV を送り直す</div>
  </div>
</div>
```

窓は暗い見た目でも明るいまま（本物の画面に合わせる）。ボタン・メッセージは `parts.md` の「画面の部品」も使える。

## 帳票のシート

Excel の帳票のどこが変わるか。1 行目は列の文字、ブロックを `grid-area: 行の始め / 列の始め / 行の終わり / 列の終わり` で置く（行は 2 から）。`.on`＝話の中心、`.chg`＝変わる、`.add`＝足す。

```html
<div class="sheet" style="--cols:8;--rows:7" role="img" aria-label="納品書の右上の宛名の欄が変わり、左下に備考を足す">
  <i>A</i><i>B</i><i>C</i><i>D</i><i>E</i><i>F</i><i>G</i><i>H</i>
  <b class="blk" style="grid-area:2/1/4/5">商品・注文番号</b>
  <b class="blk chg" style="grid-area:2/5/4/9">宛名 <span class="pin">1</span></b>
  <b class="blk on" style="grid-area:4/1/7/9">明細の表</b>
  <b class="blk add" style="grid-area:7/1/9/5">備考（足す）</b>
  <b class="blk" style="grid-area:7/5/9/9">押印</b>
</div>
<div class="stab"><span class="on">納品書</span><span>ピッキングリスト</span></div>
```

帳票の呼び方は案件の資料にそろえる（正本の場所を .zukai/settings.md の「言葉」に書いておく）。

## 状態の移り変わり

状態を横に並べ、間に進む操作（`.go`）、下に戻る道（`.bk`）。スマホでは縦になる。`.bk` は `--a`＝左の状態、`--b`＝右の状態＋1、重なる 2 本目は `--r:2`、進む向きなら `.fw`。

```html
<div class="stm" style="--n:4" role="img" aria-label="未確定から確定、CSV 作成済み、送信済みへ進む。［確定を戻す］で未確定に戻る">
  <div class="sx">未確定<span class="go"><span class="btn">確定</span></span></div>
  <div class="sx c">確定<span class="go"><span class="btn">CSV 作成</span></span></div>
  <div class="sx">CSV 作成済み<span class="go">10 分ごと</span></div>
  <div class="sx on">送信済み</div>
  <div class="bk" style="--a:1;--b:3"><span><span class="btn">確定を戻す</span>で戻る</span></div>
  <div class="bk" style="--a:1;--b:5;--r:2"><span>予約注文すると最初から</span></div>
</div>
```

状態は 5 つまで。フラグの値なら、状態の名前に値を添える（「0 新規」）。

## 分かれ道

条件で行き先が分かれるとき。`?` の札から はい／いいえ。**2 段まで**（それより深いなら判定の表に）。

```html
<div class="dec" role="img" aria-label="確定済みで予約注文でなければすぐ送る。予約注文なら明細の確定まで待つ。未確定なら送らない">
  <div class="q">注文は確定済み？</div>
  <div class="br">
    <div class="yes"><span class="lb">はい</span>
      <div class="q">予約注文？</div>
      <div class="br">
        <div class="yes"><span class="lb">はい</span><div class="end">明細の確定まで待つ</div></div>
        <div class="nay"><span class="lb">いいえ</span><div class="end go">すぐ送る</div></div>
      </div>
    </div>
    <div class="nay"><span class="lb">いいえ</span><div class="end bad">送らない</div></div>
  </div>
</div>
```

## 判定の表・テストの表

場合 × 条件 → 結果。テストなら 行＝テスト、いちばん右＝結果。見てほしい行は `tr.on`、見てほしいマスは `td.hit`。スマホでは横に動かせる（`.scroll`）。

```html
<div class="scroll"><table class="mx">
  <thead><tr><th>テスト</th><th>確定</th><th>予約注文</th><th>明細を確定</th><th class="rcol">CSV</th><th>結果</th></tr></thead>
  <tbody>
    <tr><th>T1 新しい注文</th><td><span class="ok">✓</span></td><td class="na">−</td><td class="na">−</td><td class="rcol">送る</td><td><span class="ok">✓</span></td></tr>
    <tr class="on"><th>T2 予約注文</th><td><span class="ok">✓</span></td><td><span class="ok">✓</span></td><td class="na">−</td><td class="rcol hit">送らない</td><td><span class="tag">まだ</span></td></tr>
    <tr><th>T3 予約注文のあと明細</th><td><span class="ok">✓</span></td><td><span class="ok">✓</span></td><td><span class="ok">✓</span></td><td class="rcol">送る</td><td><span class="ng">✕</span></td></tr>
  </tbody>
</table></div>
```

案の比べの点数は `<span class="dots"><i class="f"></i><i class="f"></i><i></i></span>`（塗りの数）。

## 表のつながり・表の変更

表のカードに列を並べ、結ぶ列の札でつなぐ。列の追加・変更・削除もこのカードで（`.cl.add` `.cl.chg` `.cl.del`、無い列は `.cl.nx`）。

```html
<div class="er" role="img" aria-label="注文の表には商品名が無いので、商品コードで商品のビューと結ぶ。注文の表に予約注文フラグを足し、備考を 400 字にする">
  <div class="tb"><div class="th"><svg class="ic"><use href="#tbl"/></svg>注文の表<small>orders</small></div>
    <div class="cl k"><svg class="ic"><use href="#key"/></svg>注文番号</div>
    <div class="cl on">商品コード</div>
    <div class="cl nx">商品名（この表には無い）</div>
    <div class="cl add"><span class="op a">追加</span>予約注文フラグ<code>CHAR(1)</code></div>
    <div class="cl chg"><span class="op c">変更</span>備考<span class="delta"><s>100</s><i>→</i><b>400 字</b></span></div>
    <div class="cl del"><span class="op d">削除</span>旧コード</div>
  </div>
  <div class="jn"><b><svg class="ic"><use href="#key"/></svg>商品コード</b><i></i>で結ぶ</div>
  <div class="tb v"><div class="th"><svg class="ic"><use href="#vw"/></svg>商品のビュー<small>v_products</small></div>
    <div class="cl k"><svg class="ic"><use href="#key"/></svg>商品コード</div>
    <div class="cl on">商品名</div>
  </div>
</div>
```

`.tb.v`＝ビュー（点線）、`.tb.m`＝相手の表。列は話に要るものだけ（3〜7 行）。列の名前・型は実際の DDL で確かめてから書く。

## データの出どころ

画面の欄が、どの表のどの列から、何を通って出てくるか。1 行が 1 つの欄。スマホでは縦の鎖になる。

```html
<div class="trace" role="img" aria-label="画面の出荷日は注文の表から出る。商品名は表に無く、ビューから出るので、画面の一覧に足す">
  <div class="tr hd"><span><svg class="ic"><use href="#tbl"/></svg>表</span><span><svg class="ic"><use href="#vw"/></svg>ビュー</span><span><svg class="ic"><use href="#dw"/></svg>一覧の部品</span><span><svg class="ic"><use href="#win"/></svg>画面の欄</span></div>
  <div class="tr">
    <div class="tc"><span><svg class="ic"><use href="#tbl"/></svg>注文の表</span><code>ship_date</code></div>
    <div class="tc"><span><svg class="ic"><use href="#vw"/></svg>注文のビュー</span><code>ship_date</code></div>
    <div class="tc"><span><svg class="ic"><use href="#dw"/></svg>order_grid</span><code>ship_date</code></div>
    <div class="tc on"><span><svg class="ic"><use href="#win"/></svg>出荷日</span></div>
  </div>
  <div class="tr">
    <div class="tc nx"><span>表には無い</span></div>
    <div class="tc"><span><svg class="ic"><use href="#vw"/></svg>注文のビュー</span><code>product_name</code></div>
    <div class="tc chg"><span><svg class="ic"><use href="#dw"/></svg>order_grid</span><code>product_name を足す</code></div>
    <div class="tc"><span><svg class="ic"><use href="#win"/></svg>商品名</span></div>
  </div>
</div>
```

段の数が 4 でないときは `.trace` に `style="--n:3"`。

## 行の変化

データを足す・変える・消すとき、どの行のどの値がどうなるか。件数が多いなら代表の 3〜5 行と、全部の件数（`.cnt`）。

```html
<div class="scroll"><table class="dt">
  <thead><tr><th>注文番号</th><th>予約注文フラグ</th><th>出荷日</th><th></th></tr></thead>
  <tbody>
    <tr><td>501</td><td><span class="delta"><s>0</s><i>→</i><b>1</b></span></td><td>12/10</td><td><span class="op c">変更</span></td></tr>
    <tr class="ins"><td>502</td><td>0</td><td>12/12</td><td><span class="op a">追加</span></td></tr>
    <tr class="del"><td>377</td><td>0</td><td>—</td><td><span class="op d">削除</span></td></tr>
  </tbody>
</table></div>
```

## SQL を絵で

SQL を見せずに、何をするかを見せる。どの表から → 絞る → 並べる → 結果、と件数。SQL そのものは md か `.more` に。

```html
<div class="qry" role="img" aria-label="注文の表と商品のビューを結び、12 月の予約注文に絞って出荷日の順に並べると 86 件">
  <div class="qs"><svg viewBox="0 0 30 30" style="color:var(--ink)"><use href="#tbl"/></svg><b>どの表から</b><span class="nd">注文の表</span><span class="nd">商品のビュー</span><span class="note">商品コードで結ぶ</span><span class="cnt">1,240<small>件</small></span></div>
  <span class="ar">→</span>
  <div class="qs"><svg viewBox="0 0 40 40"><use href="#funnel"/></svg><b>絞る</b><span class="cond">出荷日が 12 月</span><span class="cond">予約注文だけ</span><span class="cnt">86<small>件</small></span></div>
  <span class="ar">→</span>
  <div class="qs"><svg viewBox="0 0 40 40"><use href="#sort"/></svg><b>並べる</b><span class="cond">出荷日の早い順</span></div>
  <span class="ar">→</span>
  <div class="qs fin"><svg viewBox="0 0 52 66"><use href="#paper"/></svg><b>結果</b><span>注文番号・商品名・出荷日</span><span class="cnt">86<small>件</small></span></div>
</div>
```

## 本番の変更の手順

DB を変えるときは 1 文ずつ、見込みの件数と結果を見てから次へ（DB で SQL を流すのはユーザー）。戻し方を先に書く。

```html
<ol class="run">
  <li><span class="no">1</span><div><b>今の値を控える</b><span class="note">読むだけ。結果を保存</span></div><span class="ex">見込み<b>12 件</b></span><span class="ok">✓</span></li>
  <li class="now"><span class="no">2</span><div><b>予約注文フラグを 1 にする</b><span class="note">1 文だけ流して件数を見る</span></div><span class="ex">見込み<b>12 件</b></span><span class="ck"></span></li>
  <li><span class="no">3</span><div><b>確かめる</b><span class="note">1 と同じ SQL で見比べる</span></div><span class="ex">見込み<b>12 件</b></span><span class="ck"></span></li>
</ol>
<div class="undo"><span class="hz">!</span><b>戻し方</b>1 で控えた値に戻す SQL を、2 を流す前に用意する</div>
```

## 案件の進み具合

段の帯。済み（`.dn`）・いま（`.now`）・待ち（`.wait`、誰かの返事や作業を待っている）・これから。誰の番かは `.turn`。

```html
<ol class="stage">
  <li class="dn"><b>調べる</b>12/4〜12/8</li>
  <li class="dn"><b>先方に聞く</b>答え 13 件</li>
  <li class="wait"><b>最新を取り込む</b><span class="turn">あなたの番</span></li>
  <li><b>直す</b>計画の了承のあと</li>
  <li><b>テスト</b>T1〜T13</li>
</ol>
```

## いつ・どの順に

起きたこと・決まったことの順番。PC では横、スマホでは縦。

```html
<ol class="time">
  <li class="dn"><span class="d">12/4</span><b>依頼を受けた</b></li>
  <li class="dn"><span class="d">12/8</span><b>予約注文の依頼が増えた</b></li>
  <li class="now"><span class="d">12/9</span><b>今日</b>最新の取り込み待ち</li>
  <li><span class="d">12 月中</span><b>直す・テスト</b></li>
  <li><span class="d">1 月</span><b>本番へ</b></li>
</ol>
```

## 予定の帯

作業ごとの期間。`--n`＝列（日）の数、`--t`＝今日の列、帯は `--s`＝始まり・`--e`＝終わり＋1。`.now` いま・`.plan` 予定・`.wait` 待ち・`.ms` 節目。

```html
<div class="gantt" style="--n:10;--t:3" role="img" aria-label="調べるのは済み。今日は 最新の取り込み待ち。直すのは 11〜15 日、テストは 16〜18 日、19 日が節目">
  <div class="gr gh"><span class="gl">12 月</span><div class="gt"><span>8</span><span>9</span><span class="td">10</span><span>11</span><span>12</span><span>15</span><span>16</span><span>17</span><span>18</span><span>19</span></div></div>
  <div class="gr"><span class="gl">調べる</span><div class="gt"><i style="--s:1;--e:3"></i></div></div>
  <div class="gr"><span class="gl">最新の取り込み</span><div class="gt"><i class="wait" style="--s:3;--e:4"></i></div></div>
  <div class="gr"><span class="gl">直す</span><div class="gt"><i class="plan" style="--s:4;--e:7"></i></div></div>
  <div class="gr"><span class="gl">テスト</span><div class="gt"><i class="plan" style="--s:7;--e:10"></i><i class="ms" style="--s:10"></i></div></div>
</div>
```

## 決めてほしいこと

質問 1 つに選択肢のカード。勧める方に太枠と札、選ぶとどうなるかを 1 行。答えが出たら `.choose.ansd` と選ばれた方に `.got`（ほかは薄くなる）。

```html
<div class="choose">
  <div class="qh"><span class="qn">Q1</span>予約注文のとき、CSV はいつ送りますか？</div>
  <div class="opts">
    <div class="opt pick"><span class="tag">勧める</span><b>A 明細の確定まで待つ</b><span class="then"><span class="ok">✓</span>前の明細は届かない</span></div>
    <div class="opt"><b>B 今のまま確定で送る</b><span class="then"><span class="hz">!</span>前の明細が一度届く</span></div>
  </div>
</div>
```

## 2 つの物差しで置く

何から手を付けるか。縦＝効き目、横＝手間（物差しは中身に合わせて替える）。勧める枠に `.pick`。

```html
<div class="quad" role="img" aria-label="効き目が大きく手間の小さい予約注文の確定を先にやる">
  <div class="ya"><span>大</span><span class="t">効き目</span><span>小</span></div>
  <div class="qd pick"><b>先にやる</b><span class="nd">予約注文の確定</span></div>
  <div class="qd"><b>計画してやる</b><span class="nd">取消の CSV</span></div>
  <div class="qd"><b>ついでに</b><span class="nd">ログの文言</span></div>
  <div class="qd"><b>やらない</b><span class="nd off">画面の作り直し</span></div>
  <div class="xa"><span>手間 小</span><span>大</span></div>
</div>
```

## 用語の対応

画面の言葉と、中の名前（関数・列）の対応。本文では画面の言葉だけを使い、中の名前はここにまとめる。

```html
<dl class="gloss">
  <div><dt>出荷日</dt><dd><code class="p">ship_date</code><span class="note">注文の表の列</span></dd></div>
  <div><dt>CSV 作成</dt><dd><code class="p">on_make_csv</code><span class="note">注文入力のボタン</span></dd></div>
</dl>
```

## 開くと出る細かいこと

根拠の行番号・SQL・長い一覧など、見たい人だけが開くもの。**結論や決めてほしいことは入れない**（閉じたままでも話が通じるように）。

```html
<details class="more"><summary>根拠（ソースの行）</summary><div>
  <span><code class="p">order_form.js</code> 1204〜1230 行: 確定のたびに CSV を作る</span>
  <span><code class="p">make_csv.js</code> 88 行: 梱包の明細の表を読む</span>
</div></details>
```

## 変更点を一つに絞った流れ

同じ注文が届いたとき、二重に登録しない仕組み。黄色の枠が変更点。

各段は絵、見出し、短い補足。`.focus` は 2〜3 段向け。`.anim` で矢印を左から順番に再生。並行処理には付けない。戻りが交じるときはシーケンス図を使う。

```html
<div class="pipe focus anim" role="img" aria-label="確定時に受付番号を照合し、初回だけ保存する">
  <div class="pn c"><svg viewBox="0 0 30 30"><use href="#win"/></svg><b>注文を確定</b><span class="note">同じ注文を再送</span></div>
  <div class="pa"><b>受付番号</b><i></i><span>送信時</span></div>
  <div class="pn tgt"><svg viewBox="0 0 32 32"><use href="#branch"/></svg><b>重複を判定</b><span class="note">登録済みなら終了</span></div>
  <div class="pa"><b>初回のみ</b><i></i><span>新規登録</span></div>
  <div class="pn m"><svg viewBox="0 0 64 70"><use href="#db"/></svg><b>注文を保存</b><span class="note">受付番号ごとに 1 件</span></div>
</div>
```
