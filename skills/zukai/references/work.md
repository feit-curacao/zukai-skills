# 作業の前のカード・後の報告

ひな形を埋めて作る。この道では runtime.md・make.md・parts.md・recipes.md・page.md・check.md・部品の file を読まない。

| 種類 | 当てる作業 | 前 | 後 |
|---|---|---|---|
| 機能の追加・変更 | 画面・処理・設定 | feature-before | feature-after |
| 不具合 | 原因の追跡と直し | bug-before | bug-after |
| 整理 | 振る舞いを変えない・移行・削除 | refactor-before | refactor-after |
| 速さ・量 | 繰り返し改善も | perf-before | perf-after |
| DB の変更 | 列・表・データ移し | db-before | db-after |
| 調査 | 読むだけの調べ・記録の解析 | investigate-before | investigate-after |
| 案の比べ | 試作・評価の結果 | compare-before | compare-after |
| 見た目を保つ移し替え | 画面の移し替え | parity-before | parity-after |
| 段取りの長い計画 | 段と止まる所 | plan-before | plan-after |
| 途中の報告・引き継ぎ | 長い自動作業・中断 | handoff-before | handoff-after |
| 出す前の確認・出した報告 | PR・公開・配布 | ship-before | ship-after |
| 確認の結果 | 他の人の変更の確認 | review-before | review-after |

迷ったら: 文書・設定も、作る・変える=機能の追加・変更。消す・片付ける=整理。読むだけ=調査。評価=案の比べ（1 つなら基準を並べる）。
3 段以上で人の出番がある長い作業は、前=計画、途中と終わり=引き継ぎ。

## 作る

`scripts/` はこの skill の中。出力は `docs/zukai/図解_題_前.html`（後は `_後`。指定が在れば従う）、本文は隣の `図解_題_前.body.html`。

1. `node scripts/work.mjs new <名前> 本文`。後の報告で同じ種類の前の本文が在れば `--from 前の本文`（値と言い切りは結果に直す。種類が違う時は付けない）
2. `〈〉` を全部埋める。題・前提はそのまま書き、ほかの所の `<` `&` は `&lt;` `&amp;`。本文は残す
3. `node scripts/work.mjs page 本文 出力.html [--settings プリセット.md]`。✕ を 0 にする。この頁の直しは本文で（手で直すと作り直せない）
4. チャットは結論・残り・リンクだけ。表示できれば画面も 1 回見る

## 決まり

- 画面・処理・動きの言葉で書く。関数名やソースは、要る時だけ `details.more`
- 使わない塊は丸ごと消す（nav のリンクも）。欄は足さず図に入れる。CSS と余白は足さない
- 不明は「まだ調べていない」、未定は「まだ決めていない」。✓ は確かめた事だけ
- 前: 1 画面半まで。最後は「はい」か Q1… の一方
- 後: 失敗・飛ばした物・計画との違いを畳まない。人がする事は「次」の 1 つ目
- 秘密・個人名は書かない

## ある時だけ

- プリセット名の指定か `.zukai/` が在る: [見た目と設定](style.md)
- 主役の図が合わない: `parts/relay.md`・`parts/seq.md`・`parts/mirror.md` の 1 つだけ
- `node` が無い: [作成](make.md) の道で、`assets/starters/<名前>.html` を本文にする
