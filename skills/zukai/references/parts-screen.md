# 画面と検証の部品

見本の .z-mock は説明用の略図。実際の資料では .z-shot 直下の略図を、確認済みの画像（img と代替文）に置き換える。画像がなければ「画像未提供」とし、略図を証跡にしない。写真とスクリーンショットは縦横比を保つ。縦長なら .z-shot に portrait を足す。

## スクリーンショットに追加位置を示す

番号を振り、枠の外に「何を・何のために」を一行。写真・画面に重ねる枠の座標は左、上、幅、高さの順で画像全体の百分率。複数なら番号と説明を対にする。

```html
<figure class="z-screen">
  <div class="z-shot">
    <div class="z-mock" role="img" aria-label="注文一覧の右上に空きがある略図"><b>注文一覧</b></div>
    <span class="z-pin" aria-hidden="true" style="--x:69%;--ypos:6%;--w:29%;--h:27%"><b>1</b></span>
  </div>
  <figcaption><b>1　追加案</b>　発送待ちを探せるよう、一覧の右上にスイッチを置く。</figcaption>
</figure>
```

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

## テスト計画を操作順に並べる

未実施のテストは条件・操作・期待結果まで。実施後も同じケース番号で照合する。

```html
<ol class="z-steps" aria-label="T03 テスト計画・未実施">
  <li><b>条件</b>全件が発送済み</li>
  <li><b>操作</b>「未発送のみ」をオン</li>
  <li><b>期待結果</b>0件と表示し、解除できる</li>
</ol>
```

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

## 調査結果と次の確認を分ける

判断の根拠に番号を付ける。未確認の範囲や仮説も明示する。原因が不明なら推測で埋めない。

```html
<div class="z-findings">
  <div><b>確認済み</b>T01・T02 で表示は4件 → 2件 → 4件。</div>
  <div><b>未確認</b>未発送が0件のときの表示。</div>
  <div><b>次の確認</b>T03 で0件から全件に戻せるか試す。</div>
</div>
```

## データの流れを一手ずつ追う

各矢印に渡すものと処理名を付ける。再生中は送る側と受ける側を囲み、今の経路を下に表示。静止時にも全手順が読める。逆向きなら pa に back を付ける。

```html
<div class="pipe focus anim z-route z-transfer">
  <div class="pn"><svg viewBox="0 0 30 30" aria-hidden="true"><use href="#tbl"/></svg><b>注文一覧</b><span class="note">全4件</span></div>
  <div class="pa"><b>注文4件</b><i></i><span>状態を確認</span></div>
  <div class="pn"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#zoom"/></svg><b>絞り込み</b><span class="note">発送済みを除く</span></div>
  <div class="pa"><b>未発送2件</b><i></i><span>画面に反映</span></div>
  <div class="pn"><svg viewBox="0 0 30 30" aria-hidden="true"><use href="#win"/></svg><b>表示結果</b><span class="note">#1048・#1046</span></div>
</div>
```
