## 中身を見る

段や箱の中身を、「中身を見る」のボタンに載せている間・押した後・Tab で来ている間だけ出す。JavaScript は使わない。印刷では中身も出る。

```html
<div class="three kinds">
  <div class="panel"><b>検品</b>
    <div class="peek open" role="group" aria-label="検品で見る所"><b>検品で見る所</b><div class="pk-in"><ul><li>品番と数</li><li>箱のへこみ</li><li>使用期限</li></ul></div></div></div>
  <div class="panel"><b>梱包</b>
    <div class="peek" tabindex="0" role="group" aria-label="梱包の中身"><b>中身を見る</b><div class="pk-in"><ul><li>緩衝材を入れる</li><li>送り状を貼る</li></ul></div></div></div>
  <div class="panel"><b>出荷</b>
    <div class="peek" tabindex="0" role="group" aria-label="出荷の中身"><b>中身を見る</b><div class="pk-in"><ul><li>配送会社へ渡す</li><li>追跡番号を送る</li></ul></div></div></div>
</div>
```

流れの図の段の中に置く。出る場所は図の幅に合わせて決まる。

```html
<div class="relay" role="group" aria-label="申請を課長が確かめ、申請者が発注する。書き漏れは申請へ戻る">
  <ul class="rl-rows"><li class="rl-who m"><svg><use href="#person"/></svg>申請者</li><li class="rl-who c"><svg><use href="#person"/></svg>課長</li></ul>
  <ol class="rl-steps">
    <li class="rl-st m" id="pk-ask"><svg><use href="#checklist"/></svg><small class="rl-by">申請者</small><b>申請書</b>
      <div class="peek" tabindex="0" role="group" aria-label="申請書の中身"><b>中身を見る</b><div class="pk-in"><ul><li>品名と数</li><li>届け先</li><li>使う予算</li></ul></div></div></li>
    <li class="rl-st c hu"><svg><use href="#person"/></svg><small class="rl-by">課長</small><b>確認</b><span class="rl-back" data-to="pk-ask">書き漏れ<small>申請書へ戻る</small></span></li>
    <li class="rl-st m hu"><svg><use href="#person"/></svg><small class="rl-by">申請者</small><b>発注</b></li>
  </ol>
</div>
```

| 書き方 | 出方 |
|---|---|
| `.peek` と `tabindex="0"` | 閉じている。載せる・押す・Tab で出る。幅 760px 以下では画面の下に出る |
| `.peek.open`（`tabindex` なし） | 初めから出ている。ボタンの字は中身の名前にする |
| `.peek.left` | 左へ広げる。画面の右寄りの箱で使う（流れの図の中では要らない） |

- いちばん見てほしい 1 つは `.open`。閉じたままでも話が通じるように、結論・危険・してほしい事は中に入れない
- 中身は 2〜6 行、1 行 15 字まで。`aria-label` に「何の中身か」を書く
- リンク・ボタン・`summary` の中と、`.scroll`・`.stage`・`.win` の中には置かない（切れる・押し先が重なる）
- 広い幅では、箱はボタンの下に出る。画面の一番下に在る時は、少し送ると読める
- 使わない場面: 見なくてもよい注意は `.hint`、長い根拠やソースは `.more`、手順の細部は `.phase` の中の `.more`
