## コードの変更と理由

変えた行だけを見せる。長い差分、対象ファイル、境界条件は詳細へ。

```html
<article class="z-case">
  <b>コード差分・テスト未実施</b><h2>10件目も上限に含める</h2>
  <figure class="diff"><div class="code"><div class="del">return $count &lt; 10;</div><div class="add">return $count &lt;= 10;</div></div></figure>
  <details class="more z-detail"><summary>対象と境界値</summary><div>Limit.php の withinLimit。変更点は10件の判定のみ。9件と10件は許可、11件は拒否が期待値。</div></details>
</article>
```
