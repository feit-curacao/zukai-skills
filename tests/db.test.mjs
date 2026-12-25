import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { base, read, root } from '../skills/zukai/scripts/common.mjs'
import { inspect } from '../skills/zukai/scripts/check_explainer.mjs'
import { fill } from '../skills/zukai/scripts/body.mjs'

const samples = name => [...read(path.join(root, 'references/parts', name + '.md')).matchAll(/```html\n([\s\S]*?)```/g)].map(m => m[1])
const lost = html => inspect(html).errors.filter(e => e.includes('ER 図'))
const erd = (ref, key = 'cl k') => `<div class="erd"><div><div class="tb"><div class="th">親<small>parents</small></div>
<div class="${key}">番号<code>id</code></div></div></div><div><div class="tb"><div class="th">子<small>children</small></div>
<div class="cl" data-to="${ref}">親<code>parent_id</code></div></div></div></div>`

test('ER 図の行き先は、同じ図の表の名前と列で照らし、無ければ知らせる', () => {
  assert.equal(lost(erd('parents')).length, 0)
  assert.equal(lost(erd('parents.id')).length, 0)
  assert.equal(lost(erd('parent')).length, 1)
  assert.equal(lost(erd('parents.code')).length, 1)
  assert.equal(lost(erd('parents', 'cl')).length, 1)
  // 別の図の表は行き先にならない
  assert.equal(lost(erd('parents') + erd('others')).length, 1)
})
test('ER 図と表の定義の見本は、座標も大きさも書かず、行き先がそろう', () => {
  for (const html of [...samples('erd'), ...samples('coldef')]) {
    assert.doesNotMatch(html, /\sstyle=|\d+px|<svg|<path|viewBox/)
    assert.equal(lost(html).length, 0)
  }
})
test('ER 図と表の定義の色は変数だけで作る', () => {
  const css = read(base).match(/<style>([\s\S]*?)<\/style>/)[1]
  const from = css.indexOf('/* ER 図: '), to = css.indexOf('@media screen and (max-width:640px)', from)
  assert.ok(from > 0 && to > from)
  assert.doesNotMatch(css.slice(from, to).replaceAll('#fff', ''), /#[0-9a-f]{3,8}\b/i)
})
test('db の starter は 5 KB までで、埋めると本文になり、点検の ✕ が無い', () => {
  for (const name of ['db-before', 'db-after']) {
    const file = path.join(root, 'assets/starters', name + '.html')
    assert.ok(fs.statSync(file).size <= 5120, name)
    const names = { '〈親の物理名〉': 'parents', '〈子の物理名〉': 'children' }
    const body = read(file).replace(/〈[^〈〉\n]*〉/g, m => names[m] || m.slice(1, -1))
    assert.match(body, /^<!-- 主役 -->\n[\s\S]*?<!-- \/主役 -->\n/, name)
    assert.deepEqual(inspect(fill(read(base), body)).errors.filter(e => !e.includes('未記入')), [], name)
  }
})
