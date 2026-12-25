import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import { base, read, root } from '../skills/zukai/scripts/common.mjs'

const part = name => read(path.join(root, 'references/parts', name + '.md'))
const samples = name => [...part(name).matchAll(/```html\n([\s\S]*?)```/g)].map(m => m[1])
const css = read(base).match(/<style>([\s\S]*?)<\/style>/)[1]
const from = css.indexOf('/* 減った数: ')

test('減った数の見本は、前後の数と言葉だけで、大きさを書かない', () => {
  const list = samples('z-less')
  assert.ok(list.length)
  for (const html of list) {
    const [, before, after] = html.match(/style="--from:(\d+);--to:(\d+)"/)
    assert.equal(html.match(/\sstyle=/g).length, 1)
    assert.doesNotMatch(html, /\d+px|<svg|<path/)
    // 絵の厚みに使う数と、見せる数は同じ
    assert.match(html, new RegExp(`class="zl-n">約?<b>${before}</b>`))
    assert.match(html, new RegExp(`</span><b>${after}</b><small>.+</small></p>`))
    assert.match(html, /<figcaption>.+<\/figcaption>/)
    assert.equal(html.match(/role="img" aria-label="[^"]{10,}"/g).length, 2)
  }
})
test('減った数の色は変数だけで作る', () => {
  const to = css.indexOf('/* 山場の区切り: ')
  assert.ok(from > 0 && to > from)
  assert.doesNotMatch(css.slice(from, to), /#[0-9a-f]{3,8}\b/i)
})
test('山場は band に peak を足すだけ。1 頁に 1〜2 か所までと案内し、色は変数だけで作る', () => {
  const [html] = samples('peak')
  assert.match(html, /^<section class="band peak"/)
  assert.doesNotMatch(html, /\sstyle=/)
  assert.match(part('peak'), /1 頁に 1〜2 か所まで/)
  assert.match(part('z-less'), /class="band peak"/)
  const at = css.indexOf('/* 山場の区切り: ')
  assert.ok(at > 0)
  assert.doesNotMatch(css.slice(at).split('\n\n')[0], /#[0-9a-f]{3,8}\b/i)
})
test('減った数は AI が扱う量だけと案内し、注は拾い読みで読める大きさと濃さ', () => {
  assert.match(part('z-less'), /AI が扱う量の時だけ使う。人が読む量・件数は棒（`parts\/hb\.md`）へ/)
  for (const html of samples('z-less')) assert.match(html, /<figcaption>[^<]*AI が読む/)
  const [, size] = css.match(/^\.z-less>\.note\{font-size:(\d+)px;color:var\(--ink\)\}/m) ?? assert.fail('注の字')
  assert.ok(Number(size) >= 18)
})
