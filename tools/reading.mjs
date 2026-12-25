/** 手順どおりに model が読む量（bytes と字数）を、分ける前の commit と今とで数える。
 *  node tools/reading.mjs [比べる commit]（無ければ 0.9.0 の版） */
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { root, read } from '../skills/zukai/scripts/common.mjs'
import path from 'node:path'
import { template } from '../skills/zukai/scripts/page.mjs'

const rev = process.argv[2] || '1066a21'
const show = (at, f) => execFileSync('git', ['show', `${at}:skills/zukai/${f}`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
const has = at => { try { return Boolean(show(at, 'SKILL.md')) } catch { return false } }
// 比べる元の commit が無い所（浅い複製・写し）では、ここに記録した数を使う。指定した commit が無い時は止める
const recorded = {'S1本文':[73861,42358],'S1丸ごと':[183469,146909],'S1説明':[62060,31938],'S2本文':[100064,61662],'S2丸ごと':[209672,166213],'S2説明':[88263,51242],'S3本文':[56535,30353],'S3丸ごと':[166143,134904],'S3説明':[44734,19933],'型':[13524,6060],'前のカード':[55950,29955],'後の報告':[53514,28589]}
const kept = !process.argv[2] && !(has('1066a21') && has('f16b039'))
if (process.argv[2] && !has(rev)) throw Error('比べる commit がありません: ' + rev)
const count = (key, texts) => kept ? recorded[key] : size(texts())
const old = f => show(rev, f)
const now = f => read(path.join(root, f))
const size = texts => [texts.reduce((n, t) => n + Buffer.byteLength(t), 0), texts.reduce((n, t) => n + [...t].length, 0)]
const ref = names => names.map(n => `references/${n}.md`)

// 頁のうち読む所。前: 丸ごと、または <header から後ろ（本文の例）だけ
const oldBase = kept ? '' : old('assets/base.html')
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
  const id = name.slice(0, 2), docs = () => before.map(old), a = size([...after.map(now), ...slices])
  for (const [label, extra] of [['本文の例だけ', body], ['base.html 丸ごと', whole]]) {
    const b = count(id + (extra === body ? '本文' : '丸ごと'), () => [...docs(), ...extra])
    console.log(`| ${name} | ${label} | ${fmt(b)} | ${fmt(a)} | ${pct(b, a)} |`)
  }
  const d = count(id + '説明', docs), e = size(after.map(now))
  console.log(`| ${name} | （説明の file だけ） | ${fmt(d)} | ${fmt(e)} | ${pct(d, e)} |`)
}
console.log('\n設定やプリセットがあるときは、後ろに style.md が足される: ' + fmt(size([now('references/style.md')])))
console.log('型を使うときは recipes の索引 + 1 件: 前 ' + fmt(count('型', () => [old('references/recipes.md')])) +
  ' → 後 ' + fmt(size([now('references/recipes.md'), now('references/recipes/source-fix.md')])))

// 作業の前のカードと後の報告。前 = starter を足す前の版（f16b039）の作成の道、後 = work.md の道。点検は画面に出る行も数える
const was = f => show('f16b039', f)
const make = [...common, ...ref(['parts', 'page', 'check'])]
const works = [
  ['前のカード', [...make, ...ref(['recipes', 'recipes/before-start', 'parts/mirror', 'parts/two', 'parts/call', 'parts/marks'])], 'feature-before'],
  ['後の報告', [...make, ...ref(['report', 'parts/mirror', 'parts/checks', 'parts/chl', 'parts/steps', 'parts/marks'])], 'feature-after']]
console.log('\n| 作業の場面 | 前 | 後 | 減り（bytes） |\n|---|---|---|---|')
for (const [name, before, starter] of works) {
  const b = count(name, () => [...before.map(was), ...fresh])
  const a = size([...['SKILL.md', 'references/work.md', `assets/starters/${starter}.html`].map(now), `docs/zukai/図解_題.html 問題 0 件　見直し 0 件`])
  console.log(`| ${name} | ${fmt(b)} | ${fmt(a)} | ${pct(b, a)} |`)
}
if (kept) console.log('\n（「前」の数は記録した値。比べる元の commit がここに無い）')
const starters = fs.readdirSync(path.join(root, 'assets/starters')).map(f => size([now('assets/starters/' + f)])[0])
console.log(`\nstarter ${starters.length} 個: ${Math.min(...starters)}〜${Math.max(...starters)} B`)
