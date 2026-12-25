# zukai の開発

Claude Code と Codex で使う zukai（文字が少なく余白の広い図解の説明ページを作る）を作るリポジトリ。使い方は README.md、版ごとの変更は CHANGELOG.md。

## 中身

| 場所 | 中身 |
|---|---|
| `.claude-plugin/plugin.json` | 版（`version`）と説明 |
| `.claude-plugin/marketplace.json` | 入れるときの一覧（このフォルダ 1 つ） |
| `skills/zukai/` | 公開スキルはこれ一つ。`/zukai` から目的別に references/ を読む |
| `skills/zukai/SKILL.md` | 依頼の読み分けと各モードへの案内 |
| `skills/zukai/assets/help.html` | 目的別のヘルプ。入力先・コピー・JavaScript 無効時を確認 |
| `skills/zukai/assets/base.html` | ひな形。部品の CSS と絵（SVG の symbol）は全部ここにある |
| `skills/zukai/references/` | 作成 `make.md`、型 `recipes.md`、部品の地図 `parts.md` と 1 部品 1 file の `parts/`、頁の書き方 `page.md`・直し方 `edit.md`、短い回答 `engineering.md`、配色 `palettes/`、見た目と色の組 `style.md` |
| `tools/sample.mjs` | 標準のひな形と数値の部品から `docs/examples/shipping.html` を生成 |
| `docs/images/` | README の絵（見本帳を撮ったもの） |
| `skills/zukai/scripts/` | 点検 `check_explainer.mjs`、撮影と PDF `snap.mjs`、見本帳 `gallery.mjs`、絵の棚 `assets.mjs`、設定とプリセット `zsettings.mjs` |

## 決まり

- Claude・Codex などの生成 AI を著者・コミッター・共同著者に加えない。本人の Git 名義を使い、人の共同著者や依存更新 Bot は保持する。PR のマージ時にも確認する

- プリセットの名前・分け方・読む人を、プラグインが決めつけない（使う人が作るときに決める）
- 余白の物差しは 3 つだけ: `--gap-fig` 20px（見出しと図・図と図）、`--gap-note` 12px（図とその注）、`--gap-group` 32px（同じ組を続けて並べる間）
  - 同じ段なら間は同じ（入れ子の中も）
  - ページの中で `style=` の余白を足さない。どのページでも起きそうな崩れは、ページでなく base.html で直す
- 色は色の組の変数（`--c`・`--m`・`--y`・`--k` など）で書く。絵は `currentColor` か変数で描き、16 進の色を直に書かない（黄の `--y` だけはどの組でも同じ）
- エージェントがページで書いてよい CSS は 2 つだけ: 色の組の値と、そのページだけの幅・折り返しの直し（`#区切りの id .部品{…}`）
- 部品を足した・直したら、見本帳で全部の部品を確かめる（下の「確かめ方」）
- 言葉は日本語で短く。説明に段落を書かない

## 確かめ方

開発時の自動テストは Node.js 22 以上。基本の作成手順はファイルの読み書きで完結させる。部品・ひな形を変えた場合は一時フォルダで作った標準見本を確認し、`skills/zukai/assets/gallery.html` も更新する。個人設定を含めないよう必ず `--standard` を指定する。

```
node skills/zukai/scripts/gallery.mjs <一時フォルダ>/gallery.html --standard
node tools/sample.mjs <一時フォルダ>/shipping.html
node tools/review.mjs <一時フォルダ>/review.html
node tools/engineering.mjs <一時フォルダ>/engineering.html
node skills/zukai/scripts/check_explainer.mjs <ページ.html>
node skills/zukai/scripts/snap.mjs <ページ.html> --out <一時フォルダ>/snap --widths 1280,400
node skills/zukai/scripts/snap.mjs <ページ.html> --out <一時フォルダ>/snap --widths 1280 --dark
node --test tests/*.test.mjs
node skills/zukai/scripts/check_explainer.mjs skills/zukai/assets/help.html
claude plugin validate .
```

- snap.mjs の ✕（はみ出し・小さい文字・同じ段なのにそろわない間）は 0 にする。check_explainer.mjs の ✕ も 0
- ひな形や数値の部品を変えたら、生成した完成例を確認して `docs/examples/shipping.html` も更新。冒頭の表示が変われば `docs/images/shipping.png` を幅 1280px で撮り直す
- ひな形や開発例の変更時は `docs/examples/review.html` と `skills/zukai/assets/engineering.html` も再生成。注文例は `tools/order-demo.html` を 720×446px で開き、`?original`、通常時、オンの順で `docs/examples/order-images/` の original・off・on.png に撮影。オンで #1048 と #1046、オフで元の4件を確認。撮影環境と日付を合わせる
- 撮った絵は Read で目でも見る（PC・スマホ・暗い見た目）
- GitHub に送ると `.github/workflows/check.yml` が JSON・JavaScript・見本帳の点検を走らせる。Chrome で再生・停止・前後の操作を確かめ、見本帳を計測。各表示の先頭 2 枚を 3 日間保存する
- ページを 2 つ撮るときは `--out` を分ける（名前が同じになって上書きされることがある）

## 版を上げて入れ直す

1. `plugin.json` の `version` を上げる
2. コミットする（入れ直すとき、コミットの版が記録される）
3. 入れてある所ごとに、そのフォルダで `claude plugin update zukai@zukai --scope local`
4. 動いているセッションで `/reload-plugins`

このフォルダのまま試すときは `claude --plugin-dir .` で起動する（直したら `/reload-plugins`）。
