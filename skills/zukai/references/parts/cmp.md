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
- 表の上に結論の 1 行 `<p class="tb-say">`、注目の行の `<div class="cr">` に `tb-key` を足すと、その行が太く大きくなる（[判定の表](mx.md)）
