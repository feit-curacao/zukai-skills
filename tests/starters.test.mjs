import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { read, root } from '../skills/zukai/scripts/common.mjs'
import { build, kinds, leads, start } from '../skills/zukai/scripts/work.mjs'
import { inspect } from '../skills/zukai/scripts/check_explainer.mjs'

const dir = path.join(root, 'assets/starters')
const table = kinds()
const listed = table.flatMap(k => [k.before, k.after])
const there = name => fs.existsSync(path.join(dir, name + '.html'))
const bytes = file => Buffer.byteLength(read(path.join(root, file)))
const fillIn = text => text.replace(/〈[^〉\n]*〉/g, '架空の値')

test('表は 12 種類 × 前後で、starter の file と一致する', () => {
  assert.equal(table.length, 12)
  assert.equal(new Set(listed).size, 24)
  assert.deepEqual(listed.filter(name => !there(name)), [], '表に在るのに file が無い')
  assert.deepEqual(fs.readdirSync(dir).map(f => f.replace(/\.html$/, '')).filter(n => !listed.includes(n)), [], '表に無い file')
})

// 前のカードと後の報告が持つ欄。言い方の幅は許す。種類・題は頁を組む command が書く
const fields = {
  before: { そのままの物: /そのまま|変えない/, 確かめ方: /確かめ/, 触る所: /触る|触れる/, 触らない所: /触らない|触れない/,
    許可する操作: /許可/, 止まる所: /止まる|止める/, はい: /はい/, 番号の問い: /Q1/ },
  after: { 確かめた事: /確かめ|根拠/, 確かめていない事: /確かめていない|未確認|分からない/, 触った所: /触っ|触る|読んだ|見た/, 残りと次: /残り|次/ }
}

for (const name of listed.filter(there)) test(`starter ${name}: 大きさ・欄・頁になる`, () => {
  assert.ok(bytes(`assets/starters/${name}.html`) <= 5 * 1024, '5 KB まで')
  const body = start(name)
  for (const [label, pattern] of Object.entries(fields[name.split('-')[1]])) assert.match(body, pattern, label + 'の欄')
  assert.match(body, /〈/)
  const page = build(fillIn(body), path.join(tmpdir(), name + '.html'), { standard: true })
  assert.deepEqual(inspect(page).errors, [])
  // 埋め忘れは点検で落ちる
  assert.ok(inspect(build(body, path.join(tmpdir(), name + '.html'), { standard: true })).errors.some(e => e.includes('未記入')))
  assert.ok(!page.includes('class="bar"'), '色の凡例は置かない')
})

test('前のカードの図が、後の報告に「今まで → 今」で戻る', t => {
  const tmp = fs.mkdtempSync(path.join(tmpdir(), 'zukai-work-'))
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }))
  for (const kind of ['feature', 'bug', 'refactor', 'perf']) {
    const card = path.join(tmp, kind + '.html')
    fs.writeFileSync(card, start(kind + '-before').replace(/〈[^〉\n]*〉/g, '前の図の字'))
    const report = start(kind + '-after', card)
    const figure = report.split('<!-- 主役 -->')[1].split('<!-- /主役 -->')[0]
    assert.match(figure, /前の図の字/, kind)
    assert.match(figure, kind === 'perf' ? />今まで</ : /data-was="今まで" data-now="今"/, kind)
    // 図を直すまで未記入が残る。速さは目標の数を結果として持ち越さない
    assert.match(figure, /〈図の値と文/, kind)
    if (kind === 'perf') assert.match(figure, /<em>〈実測〉<\/em>/)
  }
})

test('題の下の一言は全種類の前後に在り、「始める」「終わった後」とぶつからない', () => {
  assert.deepEqual(Object.keys(leads).sort(), table.map(k => k.before.replace(/-before$/, '')).sort())
  for (const [kind, pair] of Object.entries(leads)) {
    assert.equal(new Set(pair).size, 2, kind)
    const page = build(fillIn(start(kind + '-after')), path.join(tmpdir(), kind + '.html'), { standard: true })
    assert.ok(page.includes(`<p class="lead">${pair[1]}</p>`), kind)
  }
})

test('--from の知らせは、前の図を使わない種類と、前の本文の目印の無い時で分ける', t => {
  const tmp = fs.mkdtempSync(path.join(tmpdir(), 'zukai-from-'))
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }))
  const plain = path.join(tmp, 'plain.html')
  const bare = kind => { fs.writeFileSync(plain, `<!-- 頭 ${kind}-before\n題: x\n-->\n<p>図の目印の無い本文</p>\n`); return plain }
  const said = t.mock.method(console, 'log', () => {})
  const say = (name, from) => { said.mock.resetCalls(); start(name, from); return said.mock.calls.map(c => c.arguments.join(' ')).join('\n') }
  for (const kind of ['investigate', 'review']) {
    const text = say(kind + '-after', bare(kind))
    assert.match(text, /前の図を使いません/, kind)
    assert.doesNotMatch(text, /△|手で写/, kind)
  }
  assert.match(say('feature-after', bare('feature')), /△ .*手で写して/)
})

test('読む量は SKILL + work.md + starter + 点検の出力で 15 KB まで', () => {
  assert.ok(bytes('references/work.md') <= 3.5 * 1024, 'work.md は 3.5 KB まで')
  const largest = Math.max(...listed.filter(there).map(n => bytes(`assets/starters/${n}.html`)))
  assert.ok(bytes('SKILL.md') + bytes('references/work.md') + largest + 500 <= 15 * 1024)
})
