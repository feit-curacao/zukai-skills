## 機能変更を画面で比べる

左右の縮尺とデータをそろえる。未実装のモックは「提案」、実装を撮影した場合は「変更後」と表記。スマホでは上から順に読む。

```html
<div class="z-pair">
  <figure><figcaption><b>変更前</b>全件から目で探す</figcaption>
    <div class="z-shot"><div class="z-mock" role="img" aria-label="絞り込みのない略図"><b>注文一覧</b></div></div>
  </figure>
  <figure><figcaption><b>変更後</b>「未発送のみ」を追加</figcaption>
    <div class="z-shot"><div class="z-mock" role="img" aria-label="右上にスイッチがある略図"><b>注文一覧</b><span>未発送のみ</span></div></div>
  </figure>
</div>
```
