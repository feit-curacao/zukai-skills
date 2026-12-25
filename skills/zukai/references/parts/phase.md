## 今どこの手順

番号の手順を縦に並べる。済み `.dn`（灰）・いま `.now`（太い枠。並行なら 2 つ以上）・待ち `.wait`（誰かの返事待ち。誰かは `.turn`）・付けなければこれから。「済み」「いまここ」「返事待ち」の字は自動で出る。`.now` と `.wait` は併用でき、「いまここ・返事待ち」と出る。段の名前だけを横一列なら `.stage`。

```html
<ol class="phase">
  <li class="dn"><span class="no">1</span><b>調べる</b><span class="note">原因は 1 か所</span></li>
  <li class="now" aria-current="step"><span class="no">2</span><b>直す</b><span class="note">CSV を作る条件を変える</span>
    <details class="more"><summary>直す 2 か所</summary><div><span>確定のときの処理</span><span>明細の読み込み</span></div></details></li>
  <li class="now" aria-current="step"><span class="no">3</span><b>テストを書く</b><span class="note">直すのと並行</span>
    <details class="more"><summary>確かめる事 2 つ</summary><div><ul><li>確定した分が CSV に出る</li><li>取り消した分は出ない</li></ul></div></details></li>
  <li class="wait"><span class="no">4</span><b>先方に見せる</b><span class="turn">先方の番</span></li>
  <li><span class="no">5</span><b>本番へ</b></li>
</ol>
```

中身が少ない段は `details` を付けない。`summary` には開くと何が出るかを書く（例: 確かめた事 4 つ）。「中身」「詳細」とは書かない。畳んだ中身は印刷では開いて出る。結論と、決めてほしいことは畳まない。
