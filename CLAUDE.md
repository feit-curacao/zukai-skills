# zukai の開発

Claude Code のプラグイン zukai（文字が少なく余白の広い図解の説明ページを作る）を作るリポジトリ。使い方は README.md、版ごとの変更は CHANGELOG.md。

## 中身

| 場所 | 中身 |
|---|---|
| `.claude-plugin/plugin.json` | 版（`version`）と説明 |
| `.claude-plugin/marketplace.json` | 入れるときの一覧（このフォルダ 1 つ） |
| `skills/zukai/` | 公開スキルはこれ一つ。`/zukai` から目的別に references/ を読む |
| `skills/zukai/SKILL.md` | 依頼の読み分けと各モードへの案内 |
| `skills/zukai/assets/base.html` | ひな形。部品の CSS と絵（SVG の symbol）は全部ここにある |
| `skills/zukai/references/` | 作成 `make.md`、型 `recipes.md`、部品 `parts.md`・`parts-dev.md`、見た目と色の組 `style.md` |
| `docs/images/` | README の絵（見本帳を撮ったもの） |
| `skills/zukai/scripts/` | 点検 `check_explainer.py`、撮影と PDF `snap.py`、見本帳 `gallery.py`、絵の棚 `assets.py`、設定とプリセット `zsettings.py` |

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

```
python3 skills/zukai/scripts/gallery.py <一時フォルダ>/gallery.html
python3 skills/zukai/scripts/check_explainer.py <ページ.html>
python3 skills/zukai/scripts/snap.py <ページ.html> --out <一時フォルダ>/snap --widths 1280,400
python3 skills/zukai/scripts/snap.py <ページ.html> --out <一時フォルダ>/snap --widths 1280 --dark
python3 -m unittest discover -s tests
claude plugin validate .
```

- snap.py の ✕（はみ出し・小さい文字・同じ段なのにそろわない間）は 0 にする。check_explainer.py の ✕ も 0
- 撮った絵は Read で目でも見る（PC・スマホ・暗い見た目）
- GitHub に送ると `.github/workflows/check.yml` が JSON・Python・見本帳の点検を走らせる。Chrome で再生・停止・前後の操作を確かめ、見本帳を計測。各表示の先頭 2 枚を 3 日間保存する
- ページを 2 つ撮るときは `--out` を分ける（名前が同じになって上書きされることがある）

## 版を上げて入れ直す

1. `plugin.json` の `version` を上げる
2. コミットする（入れ直すとき、コミットの版が記録される）
3. 入れてある所ごとに、そのフォルダで `claude plugin update zukai@zukai --scope local`
4. 動いているセッションで `/reload-plugins`

このフォルダのまま試すときは `claude --plugin-dir .` で起動する（直したら `/reload-plugins`）。
