## テスト結果と保留

失敗・未実施を分ける。ケースIDから証跡へ移れるようにする。

```html
<article class="z-case">
  <b>テスト・公開保留</b><h2>0件の表示で失敗</h2>
  <table class="z-facts"><tbody><tr><th>T01　通常</th><td>合格</td></tr><tr><th>T02　0件</th><td class="bad">失敗</td></tr><tr><th>T03　復帰</th><td>未実施</td></tr></tbody></table>
  <details class="more z-detail"><summary>期待と実際</summary><div>T02 は空の一覧を期待。実際は直前の行が残る。修正後に T02 と T03 を再確認する。</div></details>
</article>
```
