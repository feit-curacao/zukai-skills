# 開発の問いから選ぶ短い回答

依頼に一致する見出しの例だけ使う。例の数値、判定、コード、ファイル名は架空。根拠がない場合は「未確認」とする。各例は独立。通常は1件だけを主役にし、資料内では見出しの階層を合わせる。図で答えが出たら要約文を重ねない。

- 初期表示は短い結論と図か表を1つ。1件80字以内が目安（空白を除き、ラベル・ボタン込み）。差し戻し条件、失敗、未確認、承認の要否は隠さない。
- 根拠は `details.more.z-detail > summary + div`。要素はこの順で1つずつ。スクリプトが使えればモーダル、無効時は開閉欄。コードとログはエスケープし、機密は詳細からも除く。図中のラベルと判断を読者の言葉に変える。
- 画面の追加位置・操作写真・連続したデータの受け渡しは [画面と検証](parts-screen.md)。複数のシステムが往復するならシーケンス図。複数の問いがある時だけ該当する型をつなぐ。

## 調べた結果、この実装でいいか

現象 → 提案 → 判断。代替案や失うものを出す。承認前に実装済みと書かない。

```html
<article class="z-case">
  <b>実装の承認待ち</b><h2>検索に300msの待ち時間を入れる？</h2>
  <div class="z-change"><div>現状<strong>5回</strong></div><span>→</span><div>提案<strong>1回</strong></div></div>
  <details class="more z-detail"><summary>試算の条件</summary><div>5文字を100ms間隔で入力。最後の入力から300ms後に検索する案。途中で手を止めると複数回送信される。未実装。</div></details>
</article>
```

## 今どう動くか

処理の起点と終点を示す。調査した範囲を明記し、実機とコードの確認を分ける。

```html
<article class="z-case">
  <b>現行仕様・実送信は未確認</b><h2>通知は保存後に別処理で送る</h2>
  <div class="z-chain"><span>注文保存</span><i>→</i><span>キュー</span><i>→</i><span>送信</span></div>
  <details class="more z-detail"><summary>呼び出し元</summary><div>OrderController の保存後に NotifyOrder を登録。コード上の呼び出しまで確認。</div></details>
</article>
```

## バグの再現と影響

再現操作、期待と実際、影響範囲。推測の原因と確認済みの直接原因を混ぜない。

```html
<article class="z-case">
  <b>不具合・原因未確定</b><h2>保存を連打すると注文が重複</h2>
  <div class="z-change bad"><div>期待<strong>1件</strong></div><span>≠</span><div>実際<strong>2件</strong></div></div>
  <details class="more z-detail"><summary>再現手順</summary><div>検証環境で新規注文を作成し、保存を2回押す。別の注文番号が2つ発行された。単押しでは1件。</div></details>
</article>
```

## コードの変更と理由

変えた行だけを見せる。長い差分、対象ファイル、境界条件は詳細へ。

```html
<article class="z-case">
  <b>コード差分・テスト未実施</b><h2>10件目も上限に含める</h2>
  <figure class="diff"><div class="code"><div class="del">return $count &lt; 10;</div><div class="add">return $count &lt;= 10;</div></div></figure>
  <details class="more z-detail"><summary>対象と境界値</summary><div>Limit.php の withinLimit。変更点は10件の判定のみ。9件と10件は許可、11件は拒否が期待値。</div></details>
</article>
```

## APIの互換性

旧・新の値と利用側への影響を同じ行で読む。

```html
<article class="z-case">
  <b>API変更案・実機未確認</b><h2>旧アプリは従来どおり全件</h2>
  <table class="z-facts"><thead><tr><th>指定</th><th>応答</th></tr></thead><tbody><tr><td>省略</td><td>全件</td></tr><tr><td>pending=1</td><td>未発送のみ</td></tr></tbody></table>
  <details class="more z-detail"><summary>判定の範囲</summary><div>GET /orders の絞り込み仕様に限った設計上の判定。レスポンス形式は維持する。</div></details>
</article>
```

## DB移行と切り戻し

順番と戻せなくなる地点を表に出す。

```html
<article class="z-case">
  <b>DB移行案</b><h2>旧列の削除は照合後</h2>
  <div class="z-chain"><span>新列追加</span><i>→</i><span>転記</span><i>→</i><span>件数照合</span></div>
  <details class="more z-detail"><summary>不一致時の戻し方</summary><div>移行中は書き込みを停止。件数と各行の値が一致しなければ旧列を維持し、旧版に戻す。削除は別作業。</div></details>
</article>
```

## 性能調査

共通のゼロ起点と同じ条件で実測を比較。割合に合わせて --value も変える。

```html
<article class="z-case">
  <b>性能・中央値</b><h2>一覧の応答時間が半分に</h2>
  <div class="z-bars"><div>前<i style="--value:100%"></i>840ms</div><div>後<i style="--value:50%"></i>420ms</div></div>
  <details class="more z-detail"><summary>測定条件</summary><div>同じ検証端末と1万件の注文データ。キャッシュを温め、変更前後で各20回。外部通信を除く。</div></details>
</article>
```

## テスト結果と保留

失敗・未実施を分ける。ケースIDから証跡へ移れるようにする。

```html
<article class="z-case">
  <b>テスト・公開保留</b><h2>0件の表示で失敗</h2>
  <table class="z-facts"><tbody><tr><th>T01　通常</th><td>合格</td></tr><tr><th>T02　0件</th><td class="bad">失敗</td></tr><tr><th>T03　復帰</th><td>未実施</td></tr></tbody></table>
  <details class="more z-detail"><summary>期待と実際</summary><div>T02 は空の一覧を期待。実際は直前の行が残る。修正後に T02 と T03 を再確認する。</div></details>
</article>
```

## リリース可否

進行と停止の境界を数値で書く。条件を満たしていない場合は実施済みにしない。

```html
<article class="z-case">
  <b>公開判断・段階配信中</b><h2>エラー率が基準超過、拡大を停止</h2>
  <div class="z-change bad"><div>上限<strong>1.0%</strong></div><span>＜</span><div>直近5分<strong>1.6%</strong></div></div>
  <details class="more z-detail"><summary>集計と対応</summary><div>試験配信の1,000リクエスト中16件。配信対象の拡大を停止済み。旧版への切り戻しは未実施。</div></details>
</article>
```

## 原因不明の調査と引き継ぎ

観測できた最後の地点と次に見るものを分ける。

```html
<article class="z-case">
  <b>調査中・原因不明</b><h2>メールは送信受付まで確認</h2>
  <div class="z-chain"><span>登録済み</span><i>→</i><span>受付済み</span><i>→</i><span class="bad">受信不明</span></div>
  <details class="more z-detail"><summary>次の調査</summary><div>同じメッセージIDで配信イベントを照合する。受付ログだけでは受信先への到達を判定できない。</div></details>
</article>
```
