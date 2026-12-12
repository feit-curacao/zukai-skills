import assert from 'node:assert/strict'
import { read, base } from '../skills/zukai/scripts/common.mjs'
import { withBrowser } from '../skills/zukai/scripts/snap.mjs'

const check = `
<script>
window.addEventListener("load", () => {
  const diagrams = document.querySelectorAll(".pipe.anim, .sq.anim, figure.loop");
  const mode = document.documentElement.dataset.motion;
  function assert(ok, message) {
    if (!ok) throw Error(message);
  }
  try {
    assert(diagrams.length >= 3, "見本が足りない");
    for (const diagram of diagrams) {
      const bar = diagram.nextElementSibling;
      if (mode === "off") {
        assert(!bar?.classList.contains("playback"), "静止時に操作がある");
        continue;
      }
      const [toggle, back, next] = bar.querySelectorAll("button");
      assert(!diagram.classList.contains("running"), "手動で自動再生された");
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        assert(toggle.hidden, "動きの軽減時に再生ボタンがある");
      } else {
        toggle.click();
        assert(diagram.classList.contains("running"), "再生できない");
        toggle.click();
        assert(!diagram.classList.contains("running"), "停止できない");
      }
      if (!diagram.matches(".loop")) {
        const first = diagram.querySelector(".current");
        next.click();
        assert(first && !first.classList.contains("current"), "進まない");
        back.click();
        assert(first.classList.contains("current"), "戻らない");
      }
    }
    document.body.dataset.test = "ok";
  } catch (e) {
    document.body.dataset.test = e.message;
  }
});
</script>
`
const gallery = read(process.argv[2])
withBrowser(null, ({ run }) => {
  for (const [mode, flags] of [['manual', []], ['manual', ['--force-prefers-reduced-motion']], ['off', []]]) {
    const src = gallery.replace('data-motion="auto"', `data-motion="${mode}"`).replace('</body>', check + '</body>')
    const dom = run(src, [...flags, '--dump-dom'])
    assert.equal(dom.match(/<body data-test="([^"]*)"/)?.[1], 'ok')
    console.log(mode, flags, 'OK')
  }
  // 配布する HTML のみ。ブラウザーから scripts/ も元のファイルも参照できない。
  const page = read(base).split('<header')[0].replace(/〈[^〉]+〉/g, '例') +
    '<header><h1>入力を確認する</h1></header></body></html>'
  const flags = ['--window-size=1280,900', '--dump-dom']
  assert.doesNotMatch(run(page, flags), /<details id="zukai-inspection"/)
  assert.match(run(page, flags, '#zukai-check'), /<summary>1280px　表示の要確認 0 件<\/summary>/)
  const broken = page.replace('</header>', '<a href="#missing">次の図</a></header>')
  assert.match(run(broken, flags, '#zukai-check'), /<li>画像・参照　参照先なし #missing<\/li>/)
  console.log('HTML 単体での点検 OK')
})
