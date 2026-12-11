# zukai — 文字が少なく、一目でわかる図解の説明ページ

> A Claude Code plugin that turns explanations (code changes, data flows, DB changes, comparisons, specs, reports, how-tos, question lists) into one airy HTML page made of diagrams, illustrations and short labels instead of paragraphs. The skill text is in Japanese.

長い文章の代わりに、図・イラスト・表・シーケンス図・動きで見せる 1 枚の HTML を、Claude が作ります。

![部品の見本帳から: 2 つのシステムの間をファイルが一周する図](docs/images/gallery-1.png)

- **文字を少なく**: 見出しは結論の一文。段落は書かず、図の中の短いラベルで見せる
- **詰めない**: 入りきらないときは字を小さくせず、区切りを分ける
- **流れから入る**: ソースの話は「今の流れ → ここを直す → 中身」の順
- **ものを絵で描く**: PC・DB と列・関数・紙・フォルダの絵で、データがどこからどこへ渡るかを見せる
- **比べ方を選ぶ**: 時間が軸なら時間の向き、項目が軸なら縦、形がまるごと違うなら左右

部品は約 50 種類あります（一周の図、シーケンス図、対照表、時系列の比べ、画面と帳票の見本、ソースの差分、影響の広がり、表のつながり、状態の移り変わり、予定の帯、決めてほしいこと など）。ページの型は 13 種類です（ソースの直し方、機能の追加、データの流れ、DB の変更、比べて決める、要望書、仕様書、報告書、手順書、質問書、不具合の原因、案件の状況、図だけ）。

![部品の見本帳から: 手順の流れ、今と直したあとの比べ、シーケンス図](docs/images/gallery-2.png)

全部の部品は、入れたあとに `/zukai:parts` で 1 枚のページに並べて見られます。

## 入れ方

### Claude Code

```
/plugin marketplace add feit-curacao/zukai-skills
/plugin install zukai@zukai
```

更新は `/plugin` の画面か `claude plugin update zukai@zukai` で行います。

手元のフォルダで試すときは `claude --plugin-dir <このフォルダ>` で起動します。

### Codex など、ほかの道具

`skills/zukai/` のフォルダを `~/.agents/skills/` か、案件の `.agents/skills/` に写します。スラッシュコマンドは使えないので、「図解して」「仕様書を図解のページで」のように頼みます。

## 使い方

| コマンド | すること |
|---|---|
| `/zukai:make 〈プリセット・何用・題材・誰向け〉` | ページを作る。言葉はどれか 1 つでも、無くてもよい（例: `/zukai:make 報告書`、`/zukai:make 〈プリセット名〉 報告書`）。プリセットを書かなければ、作り始める前に選べる。題材を書かなければ、その会話で今やっている作業を図にする。誰向けは「自分用」か「〇〇向け」「〇〇に見せる」のように自由に書ける。前に作ったページの続きなら、同じページを直して出し直す |
| `/zukai:setup` | 案件に合わせる（呼び名・用語・似せる画面・止める言葉・置き場所・出し方・案件の色）。しなければ既定で作る |
| `/zukai:preset 〈名前〉` | 読む人ごとの見せ方を保存する（読む人・トーン・色・ロゴと社名・足す絵・渡し方）。名前も分け方も自由（例: 自分用・チーム向け・お客様向け）。「〇〇をもとに」「名前を変える」「消す」もできる。名前を付けなければ一覧。名前が今あるものとぴったり合わなければ、直すか新しく作るかを聞く |
| `/zukai:check 〈ページ.html〉` | 点検と撮影。文字の量・タグ・止める言葉と、PC・スマホ・暗い見た目での崩れを確かめて直す |
| `/zukai:parts 〈プリセット〉` | 部品と絵の見本帳を、案件とプリセットの色・ロゴで 1 枚に並べる |
| `/zukai:icon 〈どんな絵か〉` | 絵（SVG）を描いて棚に保存する・直す。保存した絵は次から使われる。標準の絵を置き換えることもできる |
| `/zukai:help` | 使い方と、今の設定・プリセットの一覧 |

コマンドを使わなくても、「図解して」「資料にして」「比べて」などと頼めば同じスキルで作ります。

## 案件に合わせる・読む人に合わせる

決まりは 2 段です。

- **分かりやすさの決まり**（文字・余白・比べ方・色の意味）は、どの案件・どの読む人でも同じです
- **見た目と言葉**は、2 つのファイルを重ねて決めます

| ファイル | 決めること | 作るコマンド |
|---|---|---|
| 案件の設定 `.zukai/settings.md` | 呼び名・用語・似せる画面・止める言葉・置き場所・出し方 | `/zukai:setup` |
| 見せ方のプリセット `~/.zukai/presets/〈名前〉.md` | 読む人・トーン・色・ロゴと社名・足す絵・渡し方 | `/zukai:preset 〈名前〉` |

たとえば「案件の設定」＋「お客様向け」というプリセットなら、その案件の言葉を使い、お客様向けのトーンと会社のロゴ・色で作ります。どう分けるか（読む人・会社・使い道）は使う人が決めます。案件の設定を git に入れると、同じ案件のほかの人も同じ見た目で作れます。プリセットは案件の `.zukai/presets/` に置いて分け合うこともできます。

色の組は 3 つから選べ、会社の色も指定できます: 印刷の 4 色（既定）、藍と朱、森と葡萄。

## 絵（アイコン）

絵は毎回描かずに、棚から使い回します。

| 棚 | 置き場所 |
|---|---|
| 標準 | プラグインに入っている 20 種類（画面つきの PC・PC・サーバー・DB・表・紙・フォルダ・歯車・人など） |
| 自分 | `~/.zukai/icons/`（どの案件でも使う絵） |
| 案件 | 案件の `.zukai/icons/`（その案件だけの絵。git に入れれば同じ案件の人も使える） |

ページに要る絵が棚に無ければ、Claude が描いて棚に保存し、次からはそれを使います。`/zukai:icon トラック` のように頼んで描いてもらうことも、標準の絵を同じ名前で置き換えることもできます。全部の絵は `/zukai:parts` のいちばん下で見られます。ロゴは SVG か PNG をプリセットに書けば、ページのヘッダーに入ります（ページは 1 枚の HTML で完結するよう、中に埋め込みます）。

## 要るもの

- Python 3（点検・撮影・見本帳の道具）
- Chrome・Edge・Chromium のどれか（撮影と PDF の道具 `snap.py`。`--pdf` で印刷の見た目の PDF を作る）。見つからないときは `--browser <パス>` か環境変数 `ZUKAI_BROWSER` で指定します。WSL では Windows の Edge も使えます
- ページを Artifact として出すには、claude.ai の Artifact の道具が要ります。無いときは HTML のファイルを渡します（ブラウザーで開けば読めます）
- フォントは Google Fonts（BIZ UDPGothic・Zen Kaku Gothic New）を読み込みます。つながらないときは、OS の日本語フォントで表示します

## フォルダ

```
.claude-plugin/        plugin.json・marketplace.json
skills/zukai/          本体（決まり・部品・ページの型・道具）
  SKILL.md
  assets/base.html     ひな形（CSS と絵が全部入っている）
  references/          parts.md・parts-dev.md（部品）、recipes.md（ページの型）、style.md（案件に合わせる）
  scripts/             check_explainer.py（点検）・snap.py（撮影）・gallery.py（見本帳）・assets.py（ロゴと絵）・zsettings.py（設定を読む）
skills/make|setup|preset|icon|check|parts|help/   スラッシュコマンド
```

## 不具合・要望

[Issues](https://github.com/feit-curacao/zukai-skills/issues) へ。安全にかかわること（秘密の情報が漏れる など）は、公開の Issue ではなく [SECURITY.md](SECURITY.md) の方法で知らせてください。直したいときは [CONTRIBUTING.md](CONTRIBUTING.md)。版ごとの変更は [CHANGELOG.md](CHANGELOG.md)。

## ライセンス

[MIT](LICENSE)。個人でも仕事でも、無料で使い、直し、配れます。配るときは LICENSE の文を残してください。保証はありません。

## English

zukai is a Claude Code plugin that makes one-page visual explainers (HTML) with few words and generous whitespace. The skill text, the page rules and the generated pages are in Japanese.

```
/plugin marketplace add feit-curacao/zukai-skills
/plugin install zukai@zukai
```

Then run `/zukai:make` (optionally with what the page is for, e.g. `/zukai:make 報告書`), or just ask Claude to “図解して”. `/zukai:help` lists the commands. Requires Python 3; screenshots and PDF need Chrome, Edge or Chromium. Licensed under [MIT](LICENSE).
