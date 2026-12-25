## テスト結果と未確認の範囲

ケースごとに期待値・観測結果・状態を併記。未確認を合格数に含めない。画像がある場合は report.md に従う。

```html
<div class="z-results">
  <div><svg aria-hidden="true"><use href="#mail"/></svg><b>通常の出荷</b><span class="note">期待 1通 ／ 実際 1通</span><strong>✓ 合格</strong></div>
  <div><svg aria-hidden="true"><use href="#sync"/></svg><b>同じ出荷を再登録</b><span class="note">期待 追加なし ／ 実際 追加なし</span><strong>✓ 合格</strong></div>
  <div class="z-open"><svg aria-hidden="true"><use href="#phone"/></svg><b>端末での受信</b><span class="note">期待 1通 ／ 実機の記録なし</span><strong>未確認</strong></div>
</div>
```
