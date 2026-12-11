# 安全にかかわる問題の知らせ方

秘密の情報が漏れる・意図しないコマンドが動く、など安全にかかわる問題は、公開の Issue に書かないでください。

- 知らせる所: このリポジトリの **Security** タブ → **Report a vulnerability**（作った人だけが読めます）
- 直すのは、いちばん新しい版です

## このプラグインがすること

- 手元で Python の道具（`skills/zukai/scripts/`）を動かす。Python の標準ライブラリだけを使う
- 撮影と PDF のとき、手元の Chrome・Edge・Chromium を画面なしで開く（ふだんとは別のプロファイル）
- 作ったページは、表示するときに Google Fonts を読み込む
- ページを外に出すのは、Claude の Artifact の道具が使えて、Claude がそれを使ったときだけ。プラグインが自分で外に送るものはありません

---

Please report security issues privately via **Security → Report a vulnerability**, not in public issues.
