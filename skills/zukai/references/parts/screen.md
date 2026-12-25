## 画面の部品

「画面での動き」で説明するときに。古い業務アプリ（Windows の画面）に似せてある。似せる画面は案件の設定（.zukai/settings.md の「似せる画面」）で決める。

```html
<span class="btn">確定</span>                     <!-- ふつうのボタン -->
<span class="btn dis">CSV 作成</span>              <!-- 押せないボタン -->
<span class="btn cm">明細</span>                   <!-- 確定済みで水色のボタン -->
<span class="cbx"><i></i>ピッキングリスト・配送伝票</span>  <!-- 選べないチェック -->
<div class="mbox"><div class="mt">注文システム</div><div><span class="hz">!</span>〈メッセージの文言そのまま〉</div><div class="ob"><span class="btn">OK</span></div></div>
<div class="swrow"><span class="lb">元の注文</span><span class="btn cm">明細</span><span class="btn cm">送り先</span></div>
<span class="fl">フラグ <i>0 新規</i>初回だけ、あとは <i>1 変更</i></span>
```

画面ごとの「変わること」をカードで並べる:

```html
<div class="four">
  <div class="oc"><b>注文入力</b><span class="btn dis">CSV 作成</span><span class="note">出荷の明細を確定し直すまで押せない</span></div>
  <div class="oc"><b>納品書印刷</b><span class="cbx"><i></i>ピッキングリスト</span><span class="note">梱包の明細を確定し直すまで選べない</span></div>
</div>
```
