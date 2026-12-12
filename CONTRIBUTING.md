# 直したいとき

不具合・要望は [Issues](https://github.com/feit-curacao/zukai-skills/issues) へ。直したものを送るときは Pull Request で。

## 始め方

```
git clone https://github.com/feit-curacao/zukai-skills.git
cd zukai-skills
claude --plugin-dir .
```

このフォルダのプラグインがそのまま読み込まれます。直したら `/reload-plugins`。

## 決まりと確かめ方

[CLAUDE.md](CLAUDE.md) に書いてあります（Claude Code で開くと自動で読まれます）。とくに:

- 余白は 3 つの物差し（20・12・32px）だけ。色は色の組の変数で書く
- 言葉は日本語で短く。説明に段落を書かない
- 部品を足した・直したら、見本帳（`gallery.mjs`）と撮影（`snap.mjs`）で ✕ を 0 件にする
- 版を変えるときは `.claude-plugin/plugin.json` の `version` と `CHANGELOG.md` を合わせる

送ると、GitHub で同じ点検の一部（JSON・JavaScript・見本帳の点検）が自動で走ります。

---

Issues and pull requests are welcome. Run `claude --plugin-dir .` to try your changes; the rules and checks are in CLAUDE.md (Japanese).

## コミットの名義

人の共同著者や依存更新 Bot の記録は歓迎します。Claude Code・Codex などを使った場合、エージェントを著者や共同著者に加えないでください。マージ前に著者と `Co-Authored-By` を確認してください。共同著者の行を一律に削除する必要はありません。CI では新規コミットについて、既知の生成 AI のメールアドレスを検出します（`tests/authors.mjs`）。
