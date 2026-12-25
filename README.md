# zukai　ひとことで、図解に。

調査結果、処理の流れ、改修とテスト。長い説明を、短い見出しと図で追える **1 枚の HTML** にまとめます。Claude Code と Codex で使えます。**図解の作成に Python も Node.js も不要です。**

```text
/zukai 出荷通知の自動化を、短縮した時間・処理の流れ・テスト結果で報告書にして
```

## 開発の質問に、図で答える

![承認待ちの試算、現行仕様、バグの再現結果、コード差分。判断に必要な情報を表に出し、根拠は開いて読む](docs/images/engineering.png)

[開発の10例をダウンロード](https://github.com/feit-curacao/zukai-skills/raw/refs/heads/main/skills/zukai/assets/engineering.html)　／　[例の選び方](skills/zukai/references/engineering.md)

「この案で実装していい？」「今どう動く？」「バグの結果は？」のように、いつもの言葉で頼めます。詳細は「＋」で開きます。例の数値・コードは架空です。

## 画面の変更とテスト記録

```text
/zukai ここに追加するボタンを画像に囲みで示して。操作後の画面とテスト結果も添えて
```

![注文一覧の変更前と変更後。右上の追加位置を枠で強調](docs/images/review.png)

![4件の注文を絞り込み、未発送の2件を表示するアニメーション](docs/images/flow.gif)

<details>
<summary>テスト証跡の見本を見る</summary>

![ダーク表示。テスト番号、操作、期待、実際、判定と操作後の画面](docs/images/evidence.png)

[架空の注文画面](tools/order-demo.html)でスイッチを操作した記録です。未発送のみで2件、解除で4件、0件のケースは未実施です。

</details>

[画面変更とテスト記録をダウンロード](https://github.com/feit-curacao/zukai-skills/raw/refs/heads/main/docs/examples/review.html)　／　[画面・写真の部品](skills/zukai/references/parts.md)

## 作業の前のカードと後の報告

```text
/zukai この作業を始める前のカードにして
/zukai 終わったので、前のカードと同じ図で「今まで → 今」の報告にして
```

機能の追加・不具合・整理・調査・案の比べ・公開など 12 種類のひな形を埋めて作ります。

## DB の構造

```text
/zukai この DB の表のつながりを ER 図にして。列と型は migration で確かめて
```

足す・変える・消す表と列に札が付きます。狭い画面では、線の代わりに「どの表へつながるか」が字で出ます。

## 配色だけ切り替える

![6組の主色・副色。各組の上段がライト、下段がダーク](docs/images/palettes.png)

`/zukai 今回は青磁と琥珀で、データの流れを図にして`

[配色フォルダ](skills/zukai/palettes)の6組から選べます。見本帳の「配色」と「背景」で試せます。読み手・口調の設定はそのままです。

## 完成例　出荷通知を自動化

[![出荷確定からメール送信までを30分から2分に短縮した架空の改修報告。出荷、通知登録、送信の順に流れを追えます。](docs/images/shipping.png)](https://github.com/feit-curacao/zukai-skills/raw/refs/heads/main/docs/examples/shipping.html)

**[動く完成例をダウンロード](https://github.com/feit-curacao/zukai-skills/raw/refs/heads/main/docs/examples/shipping.html)**　／　[HTML ソース](docs/examples/shipping.html)

HTML をブラウザーで開いて「再生」「次へ」で通知を追い、「変更前」「変更後」で待ち時間を比較できます。「変更したコードを見る」で差分を開けます。数値・コード・検証結果はすべて架空の例です。

[図とアイコンの見本帳をダウンロード](https://github.com/feit-curacao/zukai-skills/raw/refs/heads/main/skills/zukai/assets/gallery.html)　／　[資料の組み立て方](skills/zukai/references/recipes.md)

- **図と部品 74 種類**　動く通知フロー、時間の内訳、折れ線、目標線、段階ごとの到達人数など
- **アイコン 48 種類**　「通知」「配送」「API」などの言葉でも検索できます
- **資料の型 23 種類**　改修報告、調査、定期レポート、作業指示など。読み手や会社は固定しません

## 迷ったら「ヘルプ」

| 入力先 | 使い方を見る | 今の作業を図にする |
|---|---|---|
| Claude Code | `/zukai ヘルプ` | `/zukai 今の作業を図解して` |
| Codex CLI・IDE | `$zukai ヘルプ` | `$zukai 今の作業を図解して` |

[図で見る使い方](skills/zukai/assets/help.html) をダウンロードしてブラウザーで開くと、8 つの目的から入力例を選べます。上部で入力先を選び、例をコピーしてチャットに貼り付けます。選択だけでは設定は変わりません。

## 入口は一つ

後ろは自由文ひとつ。何も書かなければ、直前の作業が題材になります。

| こうしたい | 入力例 |
|---|---|
| 仕組みをつかむ | `/zukai 注文が保存されるまでを動く図で` |
| 案を比較する | `/zukai さっきの調査を費用の棒グラフと比較表に` |
| 作業を頼む | `/zukai この改修の作業指示書を作って` |
| 見せ方を保存する | `/zukai 「海」を登録したい。紺色、短い敬語、動きは手動で` |
| 保存した見せ方を使う | `/zukai 「海」で今回の結果をまとめて` |
| 今回だけ変える | `/zukai 「海」で、今回はアニメーションなし` |
| 設定を変更する | `/zukai プリセット「海」の色を深緑に変更` |
| 自分の部品を増やす | `/zukai この図の型を「受付フロー」で保存` |
| 絵を増やす | `/zukai 冷蔵トラックのアイコンを登録` |
| 仕上がりを見る | `/zukai 「海」で部品の見本帳を見せて` |
| 点検する | `/zukai 今の資料をスマホと暗い画面で点検して` |

0.4 系の `make`、`preset`、`setup`、`icon`、`parts`、`check`、`help` はこの入口に統合しました。従来の設定とプリセットはそのまま使えます。

## 入れ方

### Claude Code

```text
/plugin marketplace add feit-curacao/zukai-skills
/plugin install zukai@zukai
```

更新は `claude plugin update zukai@zukai`、セッション内では `/reload-plugins`。短い名前がほかのコマンドと重なる場合は完全名 `/zukai:zukai` を使ってください。手元のフォルダで試す場合は `claude --plugin-dir .`。

### Codex

[skills/zukai](skills/zukai) フォルダを丸ごと `~/.agents/skills/` か案件の `.agents/skills/` にコピーし、`$zukai 今の変更を図解して` と依頼します。

## 作った資料を見る

共通の出力はブラウザーで開ける HTML 1 枚です。どちらでも「プレビューで見せて」と頼めます。出し方を決めていないときは、HTML を渡したあとに一度だけ確認します（Claude Code は「Artifact にもしますか？」、Codex は「プレビューでも開きますか？」）。同じ HTML をそのまま出すので、作り直しはありません。案件設定の「出し方」に書けば確認は出ません。

- **Claude Code**　[Artifacts](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them) を使える場合は「Artifact にして」と指定できます。
- **Codex**　対応するデスクトップ環境では [HTML プレビュー](https://learn.chatgpt.com/docs/artifacts-viewer?surface=app) を利用できます。CLI では保存した HTML をブラウザーで開きます。クラウドの画面では、ファイルを取得できる場合にダウンロードして開けます。

[Claude Code でのスキル名](https://code.claude.com/docs/en/skills) ／ [Codex でのスキルの置き場所と呼び出し方](https://developers.openai.com/codex/skills/)

## 目で追える資料にする

- **最初の画面に結論と大きな図を一つ**。順番はフロー、やり取りはシーケンス図、数値は同じ目盛りの棒グラフ。細かな根拠は別に残します。
- **再生・一時停止**。直線の流れとシーケンス図は「前へ」「次へ」で一段ずつ追えます。印刷では静止図になり、端末の動きの軽減設定にも従います。
- **改修報告**。変更箇所と理由、実際の差分、期待と実際を順に表示。確認したテスト画像を埋め込み、未確認の項目も区別します。[報告の型](skills/zukai/references/report.md)
- **共有前に確認**。埋め込んだ元画像や非表示の情報も相手に渡ります。マスキング済みの画像を使い、個人情報や機密が残っていないか確認してください。

![データの受け渡しを一周の図で表した例](docs/images/gallery-1.png)

![手順、変更前後、シーケンス図の見本](docs/images/gallery-2.png)

## 使いながら育てる

最初は設定不要。読む人の分類や社名は決めていません。**今回の指定 → プリセット → 案件設定 → 既定** の順で、指定のある項目だけを使います。禁止語は合算します。

| 保存するもの | 個人 | 案件 |
|---|---|---|
| 用語・呼び名・出力先 | — | `.zukai/settings.md` |
| 読者・口調・配色・ロゴ・優先する図・動き | `~/.zukai/presets/` | `.zukai/presets/` |
| SVG アイコン | `~/.zukai/icons/` | `.zukai/icons/` |
| よく使う図の型 | `~/.zukai/patterns/` | `.zukai/patterns/` |

`/zukai この案件の設定を変えたい`、`/zukai プリセットを一覧にして` でも操作できます。[設定例](skills/zukai/references/style-settings.md) ／ [図の型を追加する](skills/zukai/references/parts-mode.md)

## 必要なもの

| やりたいこと | 使うもの |
|---|---|
| 作成・プリセット・アイコン・図の型 | ファイルを読み書きできる Claude Code または Codex |
| 見本を見る・動かす・表示を点検する・手動で PDF に保存 | ブラウザー |
| 設定の自動反映・テスト画像の自動埋め込み・ソースの機械点検 | 任意で Node.js 22 以上（npm パッケージ不要） |
| 自動撮影・PDF の自動出力 | Node.js と Chrome・Edge・Chromium のいずれか |

[標準の見本帳](skills/zukai/assets/gallery.html) はダウンロードしてブラウザーで開けます。0.6 以降の資料は URL の末尾に `#zukai-check` を付けて再読み込みすると、小さい文字やはみ出し、画像とリンクの問題を右下で確認できます。通常の閲覧時や印刷時には表示されません。

補助コマンドを直接使っていた場合は [移行内容](CHANGELOG.md) を参照してください。自動撮影でブラウザーが見つからない場合は `ZUKAI_BROWSER` に実行ファイルのパスを設定できます。WSL では Windows の Edge も使えます。

[変更履歴](CHANGELOG.md) ／ [開発と点検](CLAUDE.md) ／ [貢献方法](CONTRIBUTING.md) ／ [不具合・要望](https://github.com/feit-curacao/zukai-skills/issues) ／ [非公開の報告](SECURITY.md) ／ [MIT](LICENSE)

## English

Turn research, code changes and test evidence into a self-contained visual HTML page. Use `/zukai` in Claude Code or `$zukai` in Codex with a single natural-language request. Instructions and examples are in Japanese.
