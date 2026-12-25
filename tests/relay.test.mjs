import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import { base, read, root } from '../skills/zukai/scripts/common.mjs'
import { inspect } from '../skills/zukai/scripts/check_explainer.mjs'

const part = name => read(path.join(root, 'references/parts', name + '.md'))
const samples = name => [...part(name).matchAll(/```html\n([\s\S]*?)```/g)].map(m => m[1])
const page = read(base)
const css = page.match(/<style>([\s\S]*?)<\/style>/)[1]
// 1 つの部品の CSS: 部品の注の行から、次の部品の注の行まで
const block = name => {
  const from = css.indexOf(`/* ${name}: `), ends = ['段の中身: ', '印刷（報告書'].map(next => css.indexOf('\n/* ' + next, from)).filter(at => at > 0)
  assert.ok(from > 0, name)
  return css.slice(from, Math.min(...ends))
}
const relay = block('流れの図')

test('流れの図の見本は、中身とつながりだけで、座標も大きさも書かない', () => {
  const list = samples('relay')
  assert.ok(list.length >= 2)
  for (const html of list) {
    assert.doesNotMatch(html, /\sstyle=|\d+px|<path|viewBox|\s(x|y|d|width|height)=/)
    assert.match(html, /<ol class="rl-steps">/)
    assert.match(html, /role="group" aria-label="[^"]{20,}"/)
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
    for (const [, to, text] of html.matchAll(/data-to="([^"]+)">(.*?)<\/span>/g)) {
      assert.ok(ids.includes(to), to)
      assert.match(text, /<small>.+<\/small>$/, '行き先の言葉')
    }
    // どの段にも担当の名前
    assert.equal(html.match(/class="rl-by"/g).length, html.match(/<li class="rl-st/g).length)
    assert.deepEqual(inspect(`<section><h2>題</h2>${html}</section>`).errors.filter(e => /^\d+ 行/.test(e) && !e.includes('#')), [])
  }
  assert.ok(list.some(html => html.includes('rl-back')), '戻る道の例')
  assert.ok(list.some(html => html.match(/rl-st c with/g)?.length === 2), '1 つが 3 つに分かれる例')
})
test('流れの図は、script なしの元の形が縦の並び。横に置く指定は script の印と広い画面の中だけ', () => {
  const at = relay.indexOf('@media screen and (min-width:761px){')
  assert.ok(at > 0)
  const plain = relay.slice(0, at), wide = relay.slice(at, relay.indexOf('\n}', at))
  assert.doesNotMatch(plain, /rl-on|rl-drawn/)
  assert.match(plain, /\.rl-steps\{display:flex;flex-direction:column/)
  assert.match(plain, /\.rl-lines\{display:none\}/)
  assert.doesNotMatch(plain, /small\{[^}]*display:none/)
  for (const line of wide.split('\n').slice(1)) assert.match(line, /\.rl-on\b/, line)
  // 担当の名前と行き先の言葉は、画面から消えても読み上げに残る
  const gone = wide.split('\n').find(line => line.includes('.rl-drawn small')) ?? assert.fail('行き先の言葉')
  assert.match(gone, /\.rl-by/)
  assert.match(gone, /clip-path:inset\(50%\)/)
  assert.doesNotMatch(gone, /display:none|visibility:hidden/)
})
test('流れの図の色は変数だけ、字は 14px 以上、黄は使わない', () => {
  assert.deepEqual([...relay.matchAll(/#[0-9a-f]{3,8}\b/gi)].map(m => m[0]).filter(v => v !== '#fff'), [])
  assert.doesNotMatch(relay, /var\(--(y|yt|yl|paper)\)/)
  for (const [, size] of relay.matchAll(/font(?:-size)?:(?:\d+ )?(\d+)px/g)) assert.ok(Number(size) >= 14, size)
})

test('中身を見るは JavaScript なし。閉じていても読み上げに残り、印刷では出る', () => {
  const peek = block('段の中身')
  const closed = peek.match(/^\.peek:not\(\.open\)>\.pk-in\{([^}]*)\}/m)[1]
  assert.doesNotMatch(closed, /display:none|visibility:hidden/)
  assert.match(peek, /^\.peek:not\(\.open\):is\(:hover,:focus,:focus-within\)>\.pk-in\{/m)
  assert.match(peek, /^@media print\{.*\.peek:not\(\.open\)>\.pk-in\{position:static/m)
  assert.doesNotMatch(peek, /var\(--(y|yt|yl|paper)\)/)
  const all = samples('peek').join('')
  for (const [tag] of all.matchAll(/<div class="peek[^>]*>/g)) {
    assert.match(tag, /role="group" aria-label="[^"]+"/)
    assert.equal(tag.includes('tabindex="0"'), !tag.includes('peek open'), tag)
  }
  assert.ok(all.includes('peek open') && all.includes('class="relay"'))
  assert.equal(all.match(/<b>中身を見る<\/b>/g).length, 3)
})

test('比べ方の案内から、流れ・人の出番・減った数の部品へ辿れる', () => {
  const guide = read(path.join(root, 'references/compare.md')).split('\n')
  for (const [word, ...classes] of [['流れ・ループが変わった', '.relay'], ['人の出番が減った', '.relay'], ['数が減った', '.z-less', '.peak']]) {
    const row = guide.find(line => line.startsWith('| ' + word)) ?? assert.fail(word)
    for (const cls of classes) assert.ok(row.includes('`' + cls + '`'), word + ' ' + cls)
  }
})
