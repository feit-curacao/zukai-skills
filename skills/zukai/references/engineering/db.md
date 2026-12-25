## DB移行と切り戻し

順番と戻せなくなる地点を表に出す。

```html
<article class="z-case">
  <b>DB移行案</b><h2>旧列の削除は照合後</h2>
  <div class="z-chain"><span>新列追加</span><i>→</i><span>転記</span><i>→</i><span>件数照合</span></div>
  <details class="more z-detail"><summary>不一致時の戻し方</summary><div>移行中は書き込みを停止。件数と各行の値が一致しなければ旧列を維持し、旧版に戻す。削除は別作業。</div></details>
</article>
```
