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
