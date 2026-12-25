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
