## 本番の変更の手順

DB を変えるときは 1 文ずつ、見込みの件数と結果を見てから次へ（DB で SQL を流すのはユーザー）。戻し方を先に書く。

```html
<ol class="run">
  <li><span class="no">1</span><div><b>今の値を控える</b><span class="note">読むだけ。結果を保存</span></div><span class="ex">見込み<b>12 件</b></span><span class="ok">✓</span></li>
  <li class="now"><span class="no">2</span><div><b>予約注文フラグを 1 にする</b><span class="note">1 文だけ流して件数を見る</span></div><span class="ex">見込み<b>12 件</b></span><span class="ck"></span></li>
  <li><span class="no">3</span><div><b>確かめる</b><span class="note">1 と同じ SQL で見比べる</span></div><span class="ex">見込み<b>12 件</b></span><span class="ck"></span></li>
</ol>
<div class="undo"><span class="hz">!</span><b>戻し方</b>1 で控えた値に戻す SQL を、2 を流す前に用意する</div>
```
