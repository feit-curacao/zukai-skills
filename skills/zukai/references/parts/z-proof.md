## 写真とテスト証跡を組にする

ケースごとに環境、日時、操作、期待、実際、判定と画像を対応させる。写真なら機種・向き、同じ画面の連続操作なら撮影順も添える。

```html
<figure class="z-proof">
  <figcaption>
    <strong>T01　絞り込み</strong>
    <span class="note">略図による記入例</span>
    <dl><dt>操作</dt><dd>4件の一覧でオン</dd>
      <dt>期待</dt><dd>未発送の2件だけ</dd>
      <dt>実際</dt><dd>#1048 と #1046 の2件</dd></dl>
    <b>判定　合格（例）</b>
  </figcaption>
  <div class="z-shot"><div class="z-mock" role="img" aria-label="未発送の2件を示す略図"><b>注文一覧　2件</b><span>未発送のみ</span></div></div>
</figure>
```
