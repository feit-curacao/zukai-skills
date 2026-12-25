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
