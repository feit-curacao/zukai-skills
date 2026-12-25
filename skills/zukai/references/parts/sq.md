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
