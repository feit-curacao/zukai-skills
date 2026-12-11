---
name: icon
description: 図解で使う絵（SVG のアイコン）を描いて棚に保存する・直す・一覧で見る（/zukai:icon どんな絵か）。保存した絵は次から図解のページで使われる。標準の絵を、自分や案件に合う絵に置き換えることもできる。
argument-hint: "[どんな絵か・どの絵をどう直すか（省くと一覧）]　例: トラック ／ pc をノート PC に ／ 仕分け機（この案件だけ）"
disable-model-invocation: true
---

# /zukai:icon — 絵を描いて棚に保存する

頼まれたこと: $ARGUMENTS

絵の棚と描き方は `${CLAUDE_PLUGIN_ROOT}/skills/zukai/references/style.md` の「絵（アイコン）」。先に読む。

1. **今ある絵を見る**: `python3 "${CLAUDE_PLUGIN_ROOT}/skills/zukai/scripts/assets.py" list`（名前・何の絵か・どの棚か）
   - 引数が無ければ、一覧を短く見せ、「新しく描く・直す・消す」のどれかを聞いて止まる
   - 同じ物の絵がもうあれば、それを見せて「これを使うか・直すか」を聞く
2. **置く棚を決める**（迷ったら聞く）
   - どの案件でも使う物（トラック・メール・スマホ など） → 自分の棚 `~/.zukai/icons/`
   - この案件だけの物（その会社の機械・製品・画面・帳票） → 案件の棚 `.zukai/icons/`（git に入れれば同じ案件の人も使える）
   - 標準の絵を自分好みに替える → 標準と同じ名前で、自分か案件の棚に置く（標準そのものは直さない）
3. **描く**: style.md の「描き方」のとおりに SVG を書き、棚に `<名前>.svg` で置く。名前は英数字と `-`（例 `truck`・`sorting-machine`）。`<title>` に何の絵か（日本語）を書く
4. **確かめる**:
   ```bash
   python3 "${CLAUDE_PLUGIN_ROOT}/skills/zukai/scripts/assets.py" preview <棚>/<名前>.svg <一時フォルダ>/絵_<名前>.html
   python3 "${CLAUDE_PLUGIN_ROOT}/skills/zukai/scripts/snap.py" <一時フォルダ>/絵_<名前>.html --out <一時フォルダ>/snap --widths 1280 --max-tiles 1
   python3 "${CLAUDE_PLUGIN_ROOT}/skills/zukai/scripts/snap.py" <一時フォルダ>/絵_<名前>.html --out <一時フォルダ>/snap --widths 1280 --max-tiles 1 --dark
   ```
   撮れた PNG を見て、24px でも何の絵かわかるか・色が変わるか・線の太さと角の丸さがほかの絵とそろうか・暗い見た目で消えないかを確かめ、だめなら直してもう一度撮る
5. **見せる**: Artifact を出す道具が使えるなら確かめ用のページを出して URL を渡す。使えなければ PNG のパスを渡す。「もっとこう」と言われたら同じファイルを直す（名前は変えない）
6. チャットには、置いた棚と名前、「次から図解のページで使われる」ことを数行で。全部の絵は `/zukai:parts` のいちばん下で見られる

消すときは、中身を見せて、消してよいか確かめてから消す。人に渡すページには絵が埋め込まれるので、ロゴ・商標の絵は使ってよいものだけを置く。
