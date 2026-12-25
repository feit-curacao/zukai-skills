# 安全にかかわる問題の知らせ方

秘密の情報が漏れる・意図しないコマンドが動く、など安全にかかわる問題は、公開の Issue に書かないでください。

- 知らせる所: このリポジトリの **Security** タブ → **Report a vulnerability**（作った人だけが読めます）
- 直すのは、いちばん新しい版です

## このプラグインがすること

- 通常はローカルファイルを読み書きする。任意の自動化には Node.js の標準機能だけを使う
- 撮影と PDF のとき、手元の Chrome・Edge・Chromium を画面なしで開く（ふだんとは別のプロファイル）
- 同梱のひな形は外部フォントや CDN を読み込まない。追加の設定・SVG・HTML は信頼できるものだけを使う
- 外部への共有や Artifact への出力は、依頼があった場合か、確認に「はい」と答えた場合に限る

---

Please report security issues privately via **Security → Report a vulnerability**, not in public issues.
