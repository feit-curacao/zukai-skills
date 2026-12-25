## 種類が見える呼びかけ

頁の終わりなどに置く。`.q` 質問（答えがほしい）・`.nx` 次にやる事・`.go` これから実行する事。形・記号・言葉が種類ごとに決まっているので、`.kind` は写して変えない。小さい文（`.note`）は 3 種とも省いてよい。選択肢がある質問は `.choose`。

```html
<div class="call q"><p class="kind"><i aria-hidden="true">?</i><b>QUESTION</b><span>質問</span></p>
  <div class="say"><b>〈聞きたいことを 1 文〉</b><span class="note">〈答えるとどうなるか〉</span></div></div>
<div class="call nx"><p class="kind"><i aria-hidden="true">→</i><b>NEXT</b><span>次にやる事</span></p>
  <div class="say"><b>〈次にやることを 1 文〉</b><span class="note">〈いつ・何のあと〉</span></div></div>
<div class="call go"><p class="kind"><i aria-hidden="true">▶&#xFE0E;</i><b>GO</b><span>実行します</span></p>
  <div class="say"><b>〈これから実行することを 1 文〉</b><span class="note">〈止めるなら今〉</span></div></div>
```
