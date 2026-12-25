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
