## 変更点を一つに絞った流れ

同じ注文が届いたとき、二重に登録しない仕組み。黄色の枠が変更点。

各段は絵、見出し、短い補足。`.focus` は 2〜3 段向け。`.anim` で矢印を左から順番に再生。並行処理には付けない。戻りが交じるときはシーケンス図を使う。

```html
<div class="pipe focus anim" role="img" aria-label="確定時に受付番号を照合し、初回だけ保存する">
  <div class="pn c"><svg viewBox="0 0 30 30"><use href="#win"/></svg><b>注文を確定</b><span class="note">同じ注文を再送</span></div>
  <div class="pa"><b>受付番号</b><i></i><span>送信時</span></div>
  <div class="pn tgt"><svg viewBox="0 0 32 32"><use href="#branch"/></svg><b>重複を判定</b><span class="note">登録済みなら終了</span></div>
  <div class="pa"><b>初回のみ</b><i></i><span>新規登録</span></div>
  <div class="pn m"><svg viewBox="0 0 64 70"><use href="#db"/></svg><b>注文を保存</b><span class="note">受付番号ごとに 1 件</span></div>
</div>
```
