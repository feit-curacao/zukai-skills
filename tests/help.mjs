import assert from 'node:assert/strict'
import path from 'node:path'
import { read, root } from '../skills/zukai/scripts/common.mjs'
import { withBrowser } from '../skills/zukai/scripts/snap.mjs'

const help = read(path.join(root, 'assets/help.html'))
const check = `<script>
window.addEventListener('load', async () => {
  const query = css => document.querySelector(css)
  const verify = (ok, message) => { if (!ok) throw Error(message) }
  const click = el => new Promise(resolve => {
    window.addEventListener('hashchange', resolve, { once: true })
    el.click()
  })
  try {
    verify(query('section:not([hidden])').id === 'preset', 'プリセットを直接開けない')
    verify(query('#preset code').textContent === '$zukai', 'Codex の表記')
    await click(query('[data-app="claude"]'))
    verify(query('section:not([hidden])').id === 'preset', '切替で目的が変わった')
    verify(query('#preset code').textContent === '/zukai', 'Claude Code の表記')
    await click(query('nav a:last-child'))
    verify(query('#view p').textContent.includes('Artifact'), 'Artifact の案内')
    await click(query('[data-app="codex"]'))
    verify(query('#view p').textContent.includes('HTMLプレビュー'), 'プレビューの案内')
    let copied
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { copied = text } } })
    const button = query('#view button')
    await button.onclick()
    verify(copied === '$zukai 調査結果をブラウザーで開けるHTMLにして', 'コピー内容')
    navigator.clipboard.writeText = async () => { throw Error('denied') }
    await button.onclick()
    verify(window.getSelection().toString() === copied, '手動コピーの選択')
    for (const link of document.querySelectorAll('nav a')) {
      await click(link)
      const current = query('section:not([hidden])')
      verify(location.hash === '#codex/' + current.id, '目的を選べない')
      verify(current.getBoundingClientRect().width > 0, '見出しを表示できない')
      verify(document.documentElement.scrollWidth <= innerWidth, 'はみ出し ' + current.id)
    }
    document.body.dataset.helpTest = 'ok'
  } catch (error) {
    document.body.dataset.helpTest = error.message
  }
})
</script>`
withBrowser(null, ({ run }) => {
  const dom = run(help.replace('</body>', () => check + '</body>'), ['--dump-dom', '--window-size=560,980'], '#codex/preset')
  assert.equal(dom.match(/<body data-help-test="([^"]+)"/)?.[1], 'ok')
  const plain = run(help.replace(/<script>[\s\S]*?<\/script>/g, ''), ['--dump-dom'])
  assert.equal(plain.match(/<section id=/g)?.length, 8)
  assert.doesNotMatch(plain, /<section [^>]*hidden/)
  console.log('目的の切替・入力先・コピーと拒否時の代替・スクリプトなしの一覧 OK')
})
