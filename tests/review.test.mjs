import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { base, read, root } from '../skills/zukai/scripts/common.mjs'
import { build, start } from '../skills/zukai/scripts/work.mjs'
import { inspect } from '../skills/zukai/scripts/check_explainer.mjs'

const work = path.join(root, 'scripts/work.mjs')
const repo = path.join(root, '../..')
const starter = name => read(path.join(root, 'assets/starters', name + '.html'))
const temp = t => {
  const dir = fs.mkdtempSync(path.join(tmpdir(), 'zukai-review-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  return dir
}
const run = (dir, ...args) => spawnSync(process.execPath, [work, ...args], { cwd: dir, encoding: 'utf8' })
const filled = text => text.replace(/〈[^〉\n]*〉/g, '架空の値')
const make = (name, body = filled(start(name))) => build(body, path.join(tmpdir(), name + '.html'), { standard: true })
const figure = text => text.split('<!-- 主役 -->')[1].split('<!-- /主役 -->')[0]
const quiet = t => t.mock.method(console, 'log', () => {})

test('B1 後の報告の starter は、確かめていない事を言い切らない', t => {
  for (const kind of ['feature', 'bug', 'refactor', 'perf', 'db']) {
    const text = starter(kind + '-after')
    for (const line of text.split('\n').filter(l => l.includes('class="ok"') && !l.includes('<!--')))
      for (const [, bold] of line.matchAll(/<b>(.*?)<\/b>/g)) assert.match(bold, /^〈.*〉$/, kind + ' ' + bold)
    const note = text.match(/<!-- 合わなければ[\s\S]*?-->/)?.[0] ?? ''
    assert.match(note, /✕[\s\S]*確かめていなければ[\s\S]*hz/, kind)
    assert.doesNotMatch(note, /〈/)
  }
  assert.match(starter('bug-after'), /原因はまだ分かっていない/)
  assert.doesNotMatch(starter('bug-after'), /<h2>原因は〈何〉だった<\/h2>/)
  const card = path.join(temp(t), 'card.html')
  fs.writeFileSync(card, start('refactor-before'))
  quiet(t)
  for (const text of [start('refactor-after'), start('refactor-after', card)]) assert.doesNotMatch(text, /外から見た動きは同じ/)
})

test('B1 ✓ の行に、確かめていないと言う言葉が在れば ✕', () => {
  const bad = html => inspect(html).errors.filter(e => e.includes('✓'))
  for (const word of ['まだ調べていない', 'まだ決めていない', '確かめていない', '未確認']) {
    assert.equal(bad(`<div class="checks"><div class="chk"><span class="ok">✓</span><span>${word}</span></div></div>`).length, 1, word)
    assert.equal(bad(`<table><tr><td><span class="ok">✓</span> ${word}</td></tr></table>`).length, 1, word)
    // 表の別の列は ✕ にせず △
    const split = inspect(`<table><tr><td>Chrome は <span class="ok">✓</span></td><td>Safari は${word}</td></tr></table>`)
    assert.equal(split.errors.filter(e => e.includes('✓')).length, 0, word)
    assert.equal(split.warnings.filter(e => e.includes('✓')).length, 1, word)
    assert.equal(bad(`<div><span class="ev"><span class="ok">✓</span>${word}</span></div>`).length, 1, word)
    assert.equal(bad(`<div class="checks"><div class="chk"><span class="ok">✓</span><span>3 件とも出た</span></div><div class="warn"><span class="hz">!</span>${word}: 印刷</div></div>`).length, 0, word)
  }
})

test('B2 速さの棒は大きい方を 100 にして 2 本とも書き、100% を超えると ✕', () => {
  for (const name of ['perf-before', 'perf-after']) {
    assert.equal(starter(name).match(/width:〈大きい方を 100/g)?.length, 2, name)
    assert.doesNotMatch(starter(name), /width:100%/, name)
  }
  const bar = w => `<div class="hb"><span>今</span><div class="tr"><div class="f" style="width:${w}%"></div></div><em>18 秒</em></div>`
  const over = html => inspect(html).errors.filter(e => e.includes('100%'))
  assert.equal(over(bar(180)).length, 1)
  assert.equal(over(bar(100.5)).length, 1)
  assert.equal(over(bar(100)).length, 0)
  assert.equal(over('<div style="width:180%"></div>').length, 0)
})

test('B3 手で直した頁・別の本文・別の種類・古い目印の頁は、上書きしない', t => {
  const dir = temp(t), out = path.join(dir, 'out.html')
  const body = (name, file) => fs.writeFileSync(path.join(dir, file), filled(start(name)))
  body('feature-before', 'a.body.html'); body('feature-before', 'b.body.html'); body('feature-after', 'c.body.html')
  const page = file => run(dir, 'page', file, 'out.html')
  assert.equal(page('a.body.html').status, 0)
  assert.ok(!read(out).includes(dir), '絶対 path を残さない')
  // 本文を直して作り直すのは通る
  fs.appendFileSync(path.join(dir, 'a.body.html'), '<!-- 直した -->\n')
  assert.equal(page('a.body.html').status, 0)
  const stops = (file, reason) => {
    const before = read(out), done = page(file)
    assert.notEqual(done.status, 0, String(reason))
    assert.match(done.stderr, reason)
    assert.equal(read(out), before)
  }
  stops('b.body.html', /別の本文/)
  stops('c.body.html', /種類/)
  fs.writeFileSync(out, read(out).replace('架空の値', '手で直した'))
  stops('a.body.html', /手で直し/)
  fs.writeFileSync(out, '<p>x</p>\n<!-- zukai:work -->\n')
  stops('a.body.html', /前に作った/)
})

test('B4 2 行に書いた題・前提は消えず、頭の知らない行は止める', () => {
  const body = '<!-- 頭 feature-before\n題: 一行目の題\n二行目の題\n前提: 一行目の前提\n  二行目の前提\n-->\n' + filled(start('feature-before')).replace(/^<!-- 頭 [\s\S]*?-->\n/, '')
  const page = make('feature-before', body)
  for (const word of ['二行目の題', '二行目の前提']) assert.match(page, new RegExp(word))
  assert.throws(() => make('feature-before', body.replace('題: 一行目の題', '担当の人\n題: 一行目の題')), /頭の行/)
})

test('S1 S2 ER 図は schema つき・空白入りの表名でも、行き先を見つける', () => {
  const erd = (table, to) => `<div class="erd"><div><div class="tb"><div class="th">親<small>${table}</small></div><div class="cl k">番号<code>id</code></div></div></div>
<div><div class="tb"><div class="th">子<small>children</small></div><div class="cl" data-to="${to}">親<code>parent_id</code></div></div></div></div>`
  const lost = (table, to) => inspect(erd(table, to)).errors.filter(e => e.includes('ER 図')).length
  assert.equal(lost('dbo.orders', 'dbo.orders'), 0)
  assert.equal(lost('dbo.orders', 'dbo.orders.id'), 0)
  assert.equal(lost('order items', 'order items'), 0)
  assert.equal(lost('order items', 'order items.id'), 0)
  assert.equal(lost('dbo.orders', 'dbo.others'), 1)
  assert.match(read(path.join(root, 'references/parts/erd.md')), /dbo\.orders/)
})

test('S3 ER 図の長い表名・列名は折り返す', () => {
  const rule = read(base).match(/^\.erd \.th,[^{]*\{[^}]*\}/m)?.[0] ?? ''
  for (const word of ['.erd .th small', '.erd .cl', 'min-width:0', 'overflow-wrap:anywhere']) assert.ok(rule.includes(word), word)
})

test('S4 --from は種類を照合し、印の消える種類と目標の値は持ち越さない', t => {
  const dir = temp(t)
  const card = (name, change = x => x) => { const file = path.join(dir, name + '.html'); fs.writeFileSync(file, change(start(name))); return file }
  const said = quiet(t)
  assert.throws(() => start('feature-after', card('bug-before')), /種類[\s\S]*--from を外し/)
  assert.throws(() => start('plan-after', card('handoff-before')), /--from を外し/)
  const plain = path.join(dir, 'plain.html')
  fs.writeFileSync(plain, '<p>頭の無い本文</p>\n')
  assert.throws(() => start('feature-after', plain), /--from を外し/)
  for (const [kind, mark] of [['compare', /class="tag c">勧め/], ['plan', /class="now"/], ['handoff', /class="wait"/]]) {
    said.mock.resetCalls()
    assert.match(figure(start(kind + '-after', card(kind + '-before'))), mark, kind)
    assert.match(said.mock.calls.map(c => c.arguments.join(' ')).join('\n'), /前の図を使いません/, kind)
  }
  const perf = card('perf-before', text => filled(text.replace('目標（見立て）', 'ねらい').replace(/width:〈[^〉]*〉/g, 'width:37').replace(/<em>〈数〉<\/em>/g, '<em>9 秒</em>')))
  const shown = figure(start('perf-after', perf))
  assert.doesNotMatch(shown, /width:37|ねらい/)
  assert.equal(shown.match(/width:〈/g).length, 2)
  assert.equal(shown.match(/9 秒/g).length, 1, '前の実測だけ残る')
})

test('S5 S7 S8 work.md は、迷った時の選び方・本文の書き方・file の置き場を持つ', () => {
  const text = read(path.join(root, 'references/work.md'))
  for (const word of [/迷った/, /&lt;/, /&amp;/, /_前\.body\.html/, /直しは本文で/]) assert.match(text, word)
  assert.ok(Buffer.byteLength(text) <= 3.5 * 1024)
})

test('S6 SKILL.md は前後のカード・報告と短い答えを分ける', () => {
  const text = read(path.join(root, 'SKILL.md'))
  const description = text.match(/^description: (.*)$/m)[1]
  for (const word of ['始める前のカード', '作業の報告', 'ER 図']) assert.ok(description.includes(word), word)
  assert.match(text, /\| 前後のカード・報告でない短い答え/)
})

test('S8 在る file への new は、日本語で断る', t => {
  const dir = temp(t)
  assert.equal(run(dir, 'new', 'bug-before', 'a.body.html').status, 0)
  const again = run(dir, 'new', 'bug-before', 'a.body.html')
  assert.equal(again.status, 2)
  assert.match(again.stderr, /既に在ります/)
  assert.doesNotMatch(again.stderr, /EEXIST/)
})

test('S9 検索の説明と PICTURE は、種類と前後で言い分ける', () => {
  const pick = (name, pattern) => make(name).match(pattern)[1]
  const names = ['feature', 'bug', 'refactor', 'perf', 'db', 'investigate', 'compare', 'parity', 'plan', 'handoff', 'ship', 'review'].flatMap(k => [k + '-before', k + '-after'])
  for (const pattern of [/の図解。架空の値 ([^"]*)"/, /PICTURE ([^\n]*)/])
    assert.equal(new Set(names.map(n => pick(n, pattern))).size, names.length, String(pattern))
})

test('足し: 確認の題は出してよいか、erd.md は主キーが外部キーの形、mirror.md は済んだ空きの言い方', () => {
  assert.match(start('review-after'), /題: 〈出してよいか[^〉]*〉/)
  assert.match(read(path.join(root, 'references/parts/erd.md')), /主キーがそのまま外部キー[^\n]*1 対 1/)
  assert.match(read(path.join(root, 'references/parts/mirror.md')), /無かった[\s\S]*なくした|なくした[\s\S]*無かった/)
})

test('足し: 読む量の数は、比べる元の commit が無くても出る', () => {
  const script = path.join(repo, 'tools/reading.mjs')
  const none = { ...process.env, GIT_DIR: path.join(tmpdir(), 'zukai-no-git') }
  const done = spawnSync(process.execPath, [script], { env: none, encoding: 'utf8' })
  assert.equal(done.status, 0, done.stderr)
  assert.match(done.stdout, /前のカード \| [\d,]+ B/)
  assert.notEqual(spawnSync(process.execPath, [script, 'deadbeef'], { env: none, encoding: 'utf8' }).status, 0)
})
