## 性能調査

共通のゼロ起点と同じ条件で実測を比較。割合に合わせて --value も変える。

```html
<article class="z-case">
  <b>性能・中央値</b><h2>一覧の応答時間が半分に</h2>
  <div class="z-bars"><div>前<i style="--value:100%"></i>840ms</div><div>後<i style="--value:50%"></i>420ms</div></div>
  <details class="more z-detail"><summary>測定条件</summary><div>同じ検証端末と1万件の注文データ。キャッシュを温め、変更前後で各20回。外部通信を除く。</div></details>
</article>
```
