import path from 'node:path'
import assert from 'node:assert/strict'
import { read, base, root } from '../skills/zukai/scripts/common.mjs'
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
  const flow = read(path.join(root, 'references/parts-dev.md'))
    .split('```html\n').find(block => block.startsWith('<div class="pipe focus anim"')).split('```')[0]
  const page = read(base).split('<header')[0].replace(/〈[^〉]+〉/g, '例')
    .replace('<html lang="ja">', '<html lang="ja" data-motion="manual">') +
    '<header class="band"><div class="in"><h1>重複注文を防ぐ</h1>' + flow + '</div></header></body></html>'
  const flags = ['--window-size=1280,900', '--dump-dom']
  const normal = run(page, flags)
  assert.doesNotMatch(normal, /<details id="zukai-inspection"/)
  assert.match(normal, /class="playback"/)
  assert.match(run(page, flags, '#zukai-check'), /<summary>1280px　表示の要確認 0 件<\/summary>/)
  const broken = page.replace('</header>', '<a href="#missing">次の図</a></header>')
  assert.match(run(broken, flags, '#zukai-check'), /<li>画像・参照　参照先なし #missing<\/li>/)
  console.log('HTML 単体での点検 OK')
})

const searchTest = `<script>
  const search = document.querySelector('#find-part')
  const inspectSearch = (term, count) => {
    search.value = term
    search.dispatchEvent(new Event('input'))
    const cells = [...document.querySelectorAll('.icons > div')].filter(el => el.offsetWidth)
    if (cells.length !== count) throw Error(term + ' 絵の件数 ' + cells.length)
    return cells
  }
  try {
    if (!inspectSearch('ＡＰＩ', 1)[0].textContent.includes('#api')) throw Error('全角検索')
    inspectSearch('該当しない語句', 0)
    inspectSearch('', 48)
    document.body.dataset.search = 'ok'
  } catch (error) {
    document.body.dataset.search = error.message
  }
</script>`
const sampleTest = `<script>
  window.addEventListener('load', () => {
    try {
      for (const [i, radio] of [...document.querySelectorAll('.z-pick input')].entries()) {
        radio.click()
        const visible = [...document.querySelectorAll('.z-track')].filter(el => el.offsetWidth)
        if (visible.length !== [1,1,2][i] || !visible[0].textContent.includes(['手動登録','自動登録','手動登録'][i]))
          throw Error('時間の切替')
      }
      document.querySelector('summary').click()
      if (!document.querySelector('.diff').offsetWidth) throw Error('差分の展開')
      document.body.dataset.sample = 'ok'
    } catch (error) {
      document.body.dataset.sample = error.message
    }
  })
</script>`
withBrowser(null, ({ run }) => {
  const sample = read(path.join(root, '../../docs/examples/shipping.html'))
  const dump = (html, script) => run(html.replace('</body>', () => script + '</body>'), ['--dump-dom'])
  assert.equal(dump(gallery, searchTest).match(/<body data-search="([^"]+)"/)?.[1], 'ok')
  assert.equal(dump(sample, sampleTest).match(/<body data-sample="([^"]+)"/)?.[1], 'ok')
  console.log('見本帳の検索・完成例の時間切替と差分 OK')
})
