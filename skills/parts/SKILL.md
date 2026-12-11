---
name: parts
description: 図解の部品の見本帳を見る（/zukai:parts）。全部の部品を 1 枚のページに並べ、案件の色で描く。部品を選ぶとき、色の組を試すときに。
argument-hint: "[プリセットの名前・部品の名前で絞る（どちらも省略可）]"
disable-model-invocation: true
---

# /zukai:parts — 部品の見本帳

絞り込み: $ARGUMENTS

1. 見本帳を作る（案件の `.zukai/settings.md` と、名前を書かれたプリセットがあれば、それを重ねた色・ロゴ・絵で描く。いちばん下に、入っている絵の一覧が出る）:
   ```bash
   python3 "${CLAUDE_PLUGIN_ROOT}/skills/zukai/scripts/gallery.py" <一時フォルダ>/図解の部品見本.html --settings .zukai/settings.md --settings <プリセット.md>
   ```
   無いものの `--settings` は外す
2. Artifact を出す道具が使えるなら出す（前に出した見本帳が `.zukai/pages.md` にあれば同じところに出し直す）。使えなければ HTML のパスを伝える（ブラウザーで開ける）
3. 絞り込みの言葉があれば、`${CLAUDE_PLUGIN_ROOT}/skills/zukai/references/parts.md`・`parts-dev.md` から合う部品を探し、名前と「どんなときに使うか」を 1 行ずつ添える
4. チャットは数行と URL かパスだけ
