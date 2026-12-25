## 予定の帯

作業ごとの期間。`--n`＝列（日）の数、`--t`＝今日の列、帯は `--s`＝始まり・`--e`＝終わり＋1。`.now` いま・`.plan` 予定・`.wait` 待ち・`.ms` 節目。

```html
<div class="gantt" style="--n:10;--t:3" role="img" aria-label="調べるのは済み。今日は 最新の取り込み待ち。直すのは 11〜15 日、テストは 16〜18 日、19 日が節目">
  <div class="gr gh"><span class="gl">12 月</span><div class="gt"><span>8</span><span>9</span><span class="td">10</span><span>11</span><span>12</span><span>15</span><span>16</span><span>17</span><span>18</span><span>19</span></div></div>
  <div class="gr"><span class="gl">調べる</span><div class="gt"><i style="--s:1;--e:3"></i></div></div>
  <div class="gr"><span class="gl">最新の取り込み</span><div class="gt"><i class="wait" style="--s:3;--e:4"></i></div></div>
  <div class="gr"><span class="gl">直す</span><div class="gt"><i class="plan" style="--s:4;--e:7"></i></div></div>
  <div class="gr"><span class="gl">テスト</span><div class="gt"><i class="plan" style="--s:7;--e:10"></i><i class="ms" style="--s:10"></i></div></div>
</div>
```
