# 数値と検証の部品

数値は説明用の架空例。単位・期間・分母を確認してから置き換える。割合の CSS 変数と表示値、図の代替文も同時に変える。独立した資料では不要な図を省く。

## 時間短縮をひと目で伝える

変更前 → 変更後を同じ単位で。絵は何がどこへ届くかを示す。題材が違えば右の SVG を差し替える。

```html
<figure class="z-impact">
  <figcaption>
    <b>出荷確定からメール送信まで</b>
    <div class="z-amount" aria-label="30分から2分に短縮">
      <span>30<small>分</small></span>
      <svg aria-hidden="true" viewBox="0 0 48 48"><path d="M5 24h36M27 10l14 14-14 14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <strong>2<small>分</small></strong>
    </div>
    <mark>待ち時間を28分短縮</mark>
  </figcaption>
  <svg class="z-art" viewBox="0 0 480 208" role="img" aria-label="出荷をきっかけに購入者へメールを送信する">
    <circle cx="102" cy="107" r="94" fill="var(--bg)" opacity=".6"/>
    <circle cx="390" cy="103" r="88" fill="var(--bg)" opacity=".6"/>
    <g fill="none" stroke="var(--c)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M18 172h181m135 16h117" opacity=".38"/>
      <path d="M159 88C201 8 309 7 356 70" stroke-dasharray="5 10"/>
      <path d="m340 67 19 6-3-19"/>
      <path d="M49 81h99v73H49z" fill="var(--c)"/>
      <path d="M148 101h33l22 27v26h-55z" fill="var(--bg)"/>
      <path d="M163 103v25h38M21 101h15M10 118h26m-16 17h16"/>
      <circle cx="76" cy="157" r="15" fill="var(--bg)"/><circle cx="176" cy="157" r="15" fill="var(--bg)"/>
      <path d="M72 157h8m92 0h8" stroke-width="7"/>
      <rect x="365" y="27" width="83" height="151" rx="15" fill="var(--bg)" stroke-width="5"/>
      <path d="M397 39h19m-17 127h15"/>
    </g>
    <svg x="75" y="93" width="48" height="48" viewBox="0 0 30 30" color="var(--bg)" aria-hidden="true"><use href="#parcel"/></svg>
    <g transform="translate(220 16) rotate(-10 38 27)" fill="var(--y)" stroke="var(--k)" stroke-width="3.5" stroke-linejoin="round">
      <rect x="0" y="0" width="78" height="54" rx="7"/><path d="m3 4 36 29L75 4M3 51l25-25m47 25L50 26" fill="none"/>
    </g>
    <rect x="328" y="82" width="134" height="48" rx="10" fill="var(--m)"/>
    <svg x="339" y="91" width="30" height="30" viewBox="0 0 30 30" color="var(--bg)" aria-hidden="true"><use href="#bell"/></svg>
    <path d="M379 101h66m-66 11h43" stroke="var(--bg)" stroke-width="5" stroke-linecap="round"/>
  </svg>
</figure>
```

## 出来事をきっかけに動く通知

何を受け取って何を渡すか、矢印を一つずつ追う。開始と終了の時刻を明記する。到着を測れない場合は送信までと書く。

```html
<div class="pipe focus anim z-route" role="img" aria-label="出荷確定と同時に通知を登録し、2分後にメールを送信">
  <div class="pn"><svg viewBox="0 0 30 30" aria-hidden="true"><use href="#truck"/></svg><b>出荷を確定</b><span class="note">10:00</span></div>
  <div class="pa"><b>出荷番号</b><i></i><span>確定時</span></div>
  <div class="pn"><svg viewBox="0 0 30 30" aria-hidden="true"><use href="#bell"/></svg><b>通知を登録</b><span class="note">10:00</span></div>
  <div class="pa"><b>追跡リンク</b><i></i><span>送信処理</span></div>
  <div class="pn"><svg viewBox="0 0 30 30" aria-hidden="true"><use href="#mail"/></svg><b>メールを送信</b><span class="note">10:02</span></div>
</div>
```

## 待ち時間と処理時間の切り替え

総時間を共通の目盛りで比較。斜線が待ち時間、実線が処理時間。複数配置ではラジオの name を組ごとに変える。

```html
<fieldset class="z-times">
  <legend>出荷を10:00に確定した場合</legend>
  <div class="z-pick">
    <label><input type="radio" name="elapsed" class="z-before">変更前</label>
    <label><input type="radio" name="elapsed" class="z-after">変更後</label>
    <label><input type="radio" name="elapsed" checked>両方</label>
  </div>
  <div class="z-track">
    <b>変更前　手動登録</b><strong>30分</strong>
    <div class="z-scale" aria-hidden="true"><i style="--size:93.333%"></i><i style="--size:6.667%"></i></div>
    <span>待ち28分 ＋ 処理2分</span><span>10:30 送信</span>
  </div>
  <div class="z-track">
    <b>変更後　自動登録</b><strong>2分</strong>
    <div class="z-scale" aria-hidden="true"><i style="--size:0%"></i><i style="--size:6.667%"></i></div>
    <span>待ち0分 ＋ 処理2分</span><span>10:02 送信</span>
  </div>
</fieldset>
```

## 全体の内訳を一本の帯で見る

同じ母集団の重複しない区分だけを並べる。合計は100%。色だけに頼らず凡例に件数と分母を書く。

```html
<figure class="z-portion">
  <div class="z-strip" aria-hidden="true"><i style="--size:70%"></i><i style="--size:20%"></i><i style="--size:10%"></i></div>
  <figcaption><b>配送 70件</b><b>決済 20件</b><b>その他 10件</b><span>問い合わせ全100件</span></figcaption>
</figure>
```

## 目標線と実績

棒は実績、縦線は目標。左端をゼロとし、上限に対する割合を --value と --goal に入れる。

```html
<figure class="z-goal">
  <figcaption><b>今月の完了率 85%</b><span>目標 90% まであと5ポイント</span></figcaption>
  <div class="z-meter" style="--value:85%;--goal:90%" aria-hidden="true"></div>
  <div class="note"><span>0%</span><span>100%</span></div>
</figure>
```

## 折れ線で推移を見る

等間隔の時点を左から並べ、各点の値を下に置く。縦軸は 0〜40 件、y = 160 − 件数 × 3.5。欠測を線でつながない。

```html
<figure class="z-trend">
  <svg viewBox="0 0 600 174" role="img" aria-label="問い合わせ件数は月曜32件から金曜12件へ減少">
    <path d="M60 20H540M60 90H540M60 160H540" stroke="var(--line)" stroke-width="2"/>
    <path d="M60 48 180 76 300 62 420 104 540 118V160H60Z" fill="var(--ct)"/>
    <g stroke="currentColor" stroke-width="5" fill="var(--bg)">
      <polyline points="60,48 180,76 300,62 420,104 540,118" fill="none"/>
      <circle cx="60" cy="48" r="7"/><circle cx="180" cy="76" r="7"/><circle cx="300" cy="62" r="7"/><circle cx="420" cy="104" r="7"/><circle cx="540" cy="118" r="7"/>
    </g>
  </svg>
  <figcaption><span>月<b>32件</b></span><span>火<b>24件</b></span><span>水<b>28件</b></span><span>木<b>16件</b></span><span>金<b>12件</b></span></figcaption>
</figure>
```

## 段階ごとの到達人数

同じ集団を追える場合に使う。最初の人数を100%とし、途中から分母を変えない。

```html
<div class="z-funnel" role="group" aria-label="商品を見た200人のうち30人が購入">
  <div><b>商品を閲覧</b><i style="--size:100%"></i><strong>200人</strong></div>
  <div><b>カートへ</b><i style="--size:45%"></i><strong>90人</strong></div>
  <div><b>購入手続き</b><i style="--size:25%"></i><strong>50人</strong></div>
  <div><b>購入完了</b><i style="--size:15%"></i><strong>30人</strong></div>
</div>
```

## テスト結果と未確認の範囲

ケースごとに期待値・観測結果・状態を併記。未確認を合格数に含めない。画像がある場合は report.md に従う。

```html
<div class="z-results">
  <div><svg aria-hidden="true"><use href="#mail"/></svg><b>通常の出荷</b><span class="note">期待 1通 ／ 実際 1通</span><strong>✓ 合格</strong></div>
  <div><svg aria-hidden="true"><use href="#sync"/></svg><b>同じ出荷を再登録</b><span class="note">期待 追加なし ／ 実際 追加なし</span><strong>✓ 合格</strong></div>
  <div class="z-open"><svg aria-hidden="true"><use href="#phone"/></svg><b>端末での受信</b><span class="note">期待 1通 ／ 実機の記録なし</span><strong>未確認</strong></div>
</div>
```
