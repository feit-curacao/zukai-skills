/** 手順どおりに model が読む量（bytes と字数）を、分ける前の commit と今とで数える。
 *  node tools/reading.mjs [比べる commit]（無ければ 0.9.0 の版） */
import { execFileSync } from 'node:child_process'
import { root, read } from '../skills/zukai/scripts/common.mjs'
import path from 'node:path'
import { template } from '../skills/zukai/scripts/page.mjs'

const rev = process.argv[2] || '1066a21'
const old = f => execFileSync('git', ['show', `${rev}:skills/zukai/${f}`], { cwd: root, encoding: 'utf8' })
const now = f => read(path.join(root, f))
const size = texts => [texts.reduce((n, t) => n + Buffer.byteLength(t), 0), texts.reduce((n, t) => n + [...t].length, 0)]
const ref = names => names.map(n => `references/${n}.md`)

// 頁のうち読む所。前: 丸ごと、または <header から後ろ（本文の例）だけ
const oldBase = old('assets/base.html')
const whole = [oldBase], body = [oldBase.slice(oldBase.indexOf('<header'))]
// 今: 頭の 16 行と、題のまわり（grep -B12 -A12 '<h1>'）
const page = template('sample.html', { standard: true }).source.split('\n')
const around = (re, before, after) => {
  const i = page.findIndex(l => re.test(l))
  if (i < 0) throw Error('見つからない ' + re)
  return page.slice(Math.max(0, i - before), i + after + 1).join('\n').replace(/(data:image\/[a-z.+-]+;base64,)[A-Za-z0-9+/=]+/g, '$1…')
}
const fresh = [page.slice(0, 16).join('\n'), around(/<h1>/, 12, 12)]
// 直し: 区切りの一覧（grep -nE '<section|<h2>'）と、直す 1 か所の前後 8 行
const edit = [page.map((l, i) => /<section|<h2>/.test(l) ? `${i + 1}:${l.slice(0, 160)}` : '').filter(Boolean).join('\n'),
  around(/class="steps"/, 8, 8)]

const basic = ['seq', 'two', 'cau', 'steps']
const dev = ['cmp', 'pipe', 'diff', 'ring', 'mx', 'choose', 'z-results']
const common = ['SKILL.md', ...ref(['runtime', 'make'])]
const scenes = [
  ['S1 基本の部品 4 つの頁を作る', [...common, ...ref(['style', 'parts', 'check'])],
    [...common, ...ref(['parts', 'compare', ...basic.map(n => 'parts/' + n), 'parts/marks', 'page', 'check'])], fresh],
  ['S2 開発の部品 6 + 数値 1 の頁を作る', [...common, ...ref(['style', 'parts-dev', 'parts-data', 'check'])],
    [...common, ...ref(['parts', 'compare', 'make-system', ...dev.map(n => 'parts/' + n), 'parts/common', 'page', 'check'])], fresh],
  ['S3 出来た頁の本文を 1 か所直す', [...common, ...ref(['style', 'check'])],
    ['SKILL.md', ...ref(['runtime', 'edit', 'check'])], edit]]

const fmt = ([b, c]) => `${b.toLocaleString('en')} B / ${c.toLocaleString('en')} 字`
const pct = (a, b) => `-${Math.round((1 - b[0] / a[0]) * 100)}%`
console.log('| 場面 | 頁の読み方（前） | 前 | 後 | 減り（bytes） |\n|---|---|---|---|---|')
for (const [name, before, after, slices] of scenes) {
  const docs = before.map(old), a = size([...after.map(now), ...slices])
  for (const [label, extra] of [['本文の例だけ', body], ['base.html 丸ごと', whole]]) {
    const b = size([...docs, ...extra])
    console.log(`| ${name} | ${label} | ${fmt(b)} | ${fmt(a)} | ${pct(b, a)} |`)
  }
  const d = size(docs), e = size(after.map(now))
  console.log(`| ${name} | （説明の file だけ） | ${fmt(d)} | ${fmt(e)} | ${pct(d, e)} |`)
}
console.log('\n設定やプリセットがあるときは、後ろに style.md が足される: ' + fmt(size([now('references/style.md')])))
console.log('型を使うときは recipes の索引 + 1 件: 前 ' + fmt(size([old('references/recipes.md')])) +
  ' → 後 ' + fmt(size([now('references/recipes.md'), now('references/recipes/source-fix.md')])))
