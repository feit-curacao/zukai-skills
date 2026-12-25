import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import { base, read, root } from '../skills/zukai/scripts/common.mjs'
import { inspect } from '../skills/zukai/scripts/check_explainer.mjs'

const list = [...read(path.join(root, 'references/parts/mirror.md')).matchAll(/```html\n([\s\S]*?)```/g)].map(m => m[1])
const css = read(base).match(/<style>([\s\S]*?)<\/style>/)[1]
const from = css.indexOf('/* 左右でそろう対比: ')
const block = css.slice(from, css.indexOf('\n}\n', css.indexOf('@container', from)))

test('左右でそろう対比の見本は、段と印だけで、座標も大きさも書かない', () => {
  assert.equal(list.length, 4)
  for (const html of list) {
    assert.doesNotMatch(html, /\sstyle=|\d+px|<path|viewBox|class="mr-(?!t")/)
    assert.match(html, /role="group" aria-label="[^"]{20,}"/)
    assert.match(html, /<li class="(add|del)">|<ins>/)
  }
  for (const part of ['<ol>', '<ul>', 'mirror scr', 'class="add"', 'class="del"', '<del>', 'class="else"']) assert.ok(list.join('').includes(part), part)
})
test('左右でそろう対比の色は変数だけ、字は 14px 以上、元の並びは読み上げに残る', () => {
  assert.ok(from > 0)
  assert.deepEqual([...block.matchAll(/#[0-9a-f]{3,8}\b/gi)].map(m => m[0]).filter(v => v !== '#fff'), [])
  for (const [, size] of block.matchAll(/font(?:-size)?:(?:\d+ )?(\d+)px/g)) assert.ok(Number(size) >= 14, size)
  const gone = block.match(/^\.mirror\.mr-on>:is\(ol,ul,\.mr-t\)\{([^}]*)\}/m)[1]
  assert.match(gone, /clip-path:inset\(50%\)/)
  assert.doesNotMatch(gone, /display:none|visibility:hidden/)
  // script なしでも、足す・消すが言葉で分かる
  assert.match(block, /content:"＋ 追加"/)
  assert.match(block, /li\.del::before\{[^}]*content:"− 削除"/)
})
test('変わる所の印が 1 つも無い対比は、点検が知らせる', () => {
  const warns = html => inspect(`<section><h2>題</h2>${html}</section>`).warnings.filter(w => w.includes('変わる所の印')).length
  for (const html of list) assert.equal(warns(html), 0)
  assert.equal(warns('<div class="mirror"><ol><li><b>申請</b></li></ol></div>'), 1)
  // 外に在る印は数えない
  assert.equal(warns('<div class="mirror"><ol><li><b>申請</b></li></ol></div><p><ins>足す</ins></p>'), 1)
})
test('比べ方の案内と、始める前のカードから、左右でそろう対比へ辿れる', () => {
  for (const file of ['compare.md', 'recipes/before-start.md']) assert.match(read(path.join(root, 'references', file)), /左右でそろう対比 `\.mirror`/)
})
