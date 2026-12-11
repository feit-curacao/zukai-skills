---
name: check
description: 図解のページを点検して撮る（/zukai:check ページ.html）。文字の量・タグ・止める言葉と、PC・スマホ・暗い見た目での崩れを確かめて直す。
argument-hint: "[ページの HTML]（省くと、いちばん新しいページ）"
disable-model-invocation: true
---

# /zukai:check — 点検と撮影

対象: $ARGUMENTS

1. 対象が書かれていなければ、`.zukai/settings.md` の置き場所（既定 `docs/zukai/`）でいちばん新しい `*.html` を使う。見つからなければ聞いて止まる
2. 文字とタグ:
   ```bash
   python3 "${CLAUDE_PLUGIN_ROOT}/skills/zukai/scripts/check_explainer.py" <ページ.html>
   ```
   最初に出る「目次」（区切りの見出し）を読み、見出しだけで話が通じるか確かめる
3. 見た目（Chrome か Edge が要る）:
   ```bash
   python3 "${CLAUDE_PLUGIN_ROOT}/skills/zukai/scripts/snap.py" <ページ.html> --out <一時フォルダ>/snap
   python3 "${CLAUDE_PLUGIN_ROOT}/skills/zukai/scripts/snap.py" <ページ.html> --out <一時フォルダ>/snap --dark --widths 1280
   ```
   撮れた PNG を全部見て、重なり・切れ・詰まりすぎ・読めない色を探す
4. 直すところは 1 回にまとめて直し、もう一度 2 と 3 を通す（✕ が 0 件になるまで）。決まりは `${CLAUDE_PLUGIN_ROOT}/skills/zukai/SKILL.md`
5. 前に出したページなら、同じところに出し直す
6. チャットには、見つけた数・直したこと・残したこと（理由）だけを数行で
