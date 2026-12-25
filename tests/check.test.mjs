import test from 'node:test'
import assert from 'node:assert/strict'
import { inspect } from '../skills/zukai/scripts/check_explainer.mjs'

const warns = (html, word) => inspect(html).warnings.filter(w => w.includes(word))
const table = '<table class="mx"><tr><th>項目</th><td>値</td></tr></table>'
const sec = (body, title = '結論') => `<section><h2>${title}</h2>${body}</section>`
const runs = html => warns(html, '表だけの区切り')
const peaks = html => warns(html, '山場')

test('表だけの区切りが続くと、続きの組ごとに 1 件知らせる', () => {
  const found = runs(`<p>前</p>\n${sec(table, '一つ目')}\n${sec(table)}\n${sec(table)}`)
  assert.deepEqual(found, ['2 行　表だけの区切りが 3 つ続く（「一つ目」から）　1 つは絵にするか、結論を大きく見せる'])
  const flow = sec('<div class="flow"></div>')
  assert.equal(runs(sec(table) + sec(table) + flow + sec(table) + sec(table)).length, 2)
})
test('結論の 1 行を足した表は、続いても知らせない', () => {
  const said = sec(`<p class="tb-say">1 つだけ違う</p><div class="scroll">${table}</div>`)
  assert.deepEqual([runs(said + said).length, runs(sec(table) + sec(table)).length], [0, 1])
})
test('空の .tb-say は、結論の 1 行に数えない', () => {
  const hint = '<span class="hint" tabindex="0"><i>?</i><span>注意</span></span>'
  for (const [say, want] of [['', 1], [' \n ', 1], ['&nbsp;', 1], ['<b></b>', 1], [hint, 1], ['<b>1 つだけ違う</b>', 0]]) {
    const said = sec(`<p class="tb-say">${say}</p>${table}`)
    assert.equal(runs(said + said).length, want, say)
  }
})
test('前後の小さい絵の .key と、流れの図の .far は、1 つの図に 2 つ在ると知らせる', () => {
  const li = key => `<li${key ? ' class="key"' : ''}><b>場面</b><p>文</p></li>`, bfs = (...keys) => `<ul class="bfs">${keys.map(li).join('')}</ul>`
  const st = (id, far) => `<li class="rl-st" id="${id}"><b>段</b>${far ? '<span class="rl-back far" data-to="a">違う<small>戻る</small></span>' : ''}</li>`
  const relay = (...fars) => `<div class="relay"><ol class="rl-steps">${st('a')}${fars.map((far, i) => st('b' + i, far)).join('')}</ol></div>`
  const keys = html => warns(sec(html), '（.key）'), fars = html => warns(sec(html), '（.far）')
  assert.deepEqual([bfs(0, 0), bfs(1, 0, 0), bfs(1, 0) + bfs(0, 1)].map(html => keys(html).length), [0, 0, 0])
  assert.match(keys(bfs(1, 0, 1)).join(), /が 2 つ/)
  assert.deepEqual([relay(0, 0), relay(1, 0), relay(1, 0) + relay(0, 1)].map(html => fars(html).length), [0, 0, 0])
  assert.match(fars(relay(1, 1)).join(), /が 2 つ/)
})
test('.scroll で包んだ表、表の中の小さい絵と札と「?」は、表だけのまま', () => {
  const inner = '<div class="scroll"><table><tr><td><svg><use href="#i"/></svg><img alt="印" src="data:image/svg+xml;base64,PHN2Zy8+"><span class="tag flow">札</span>' +
    '<span class="hint" tabindex="0"><i>?</i><span>注意</span></span></td></tr></table></div><svg aria-hidden="true"></svg>'
  assert.equal(runs(sec(inner) + sec(inner)).length, 1)
})
test('ほかの図が在る区切り、畳んだ表、表と絵の交互は知らせない', () => {
  assert.equal(runs(sec(table) + sec('<div class="flow"></div>') + sec(table)).length, 0)
  for (const other of ['<div class="flow"></div>', '<svg aria-label="絵"></svg>', '<img alt="絵">', '<div class="relay"></div>', '<div class="z-less"></div>'])
    assert.equal(runs(sec(table + other) + sec(table)).length, 0, other)
  for (const fold of [`<details><summary>表</summary>${table}</details>`, `<span class="peek"><i>中身を見る</i><span>${table}</span></span>`])
    assert.equal(runs(sec(fold) + sec(fold)).length, 0, fold)
})
test('区切りが 8 つ以上で山場が無いと知らせる', () => {
  const band = '<section class="band"><h2>結論</h2><div class="flow"></div></section>'
  const eight = band.repeat(8)
  assert.deepEqual(peaks(eight), ['区切りが 8 在るのに、山場（.peak）が無い　いちばん見せたい 1 つを全幅の面に'])
  const seven = band.repeat(7)
  assert.equal(peaks(eight.replaceAll(' class="band"', '')).length, 0)
  assert.equal(peaks(seven).length, 0)
  assert.equal(peaks(`<header></header><div class="z-case"></div><section class="band z-case"></section>${seven}`).length, 0)
  assert.equal(peaks(`${eight}<section class="band peak"><h2>山</h2></section>`).length, 0)
})
test('relay と z-less は図に数える', () => {
  for (const cls of ['relay', 'z-less'])
    assert.equal(warns(sec(`<div class="${cls}"><ol><li class="rl-set"><ol><li>段</li></ol></li></ol></div>`), '図が無い').length, 0, cls)
})
test('.peek の中身は、開くまで読まない', () => {
  const peek = `<span class="peek" tabindex="0"><i>中身を見る</i><span>${'字'.repeat(100)}</span></span>`
  const r = inspect(`<section><h2>結論${peek}</h2><p>${'字'.repeat(80)}${peek}</p></section>`)
  assert.equal(r.warnings.filter(w => w.includes('長い') || w.includes('「?」')).length, 0)
  assert.equal(r.sections[0].title, '結論')
  assert.equal(r.sections[0].visible, 82)
})
test('初めから出ている .peek.open は、ふつうの字として数える', () => {
  const open = n => inspect(`<section><h2>結論</h2><div class="peek open"><b>中身</b><div class="pk-in"><ul><li>${'字'.repeat(n)}</li></ul></div></div></section>`)
  assert.equal(open(100).warnings.filter(w => w.includes('長い文')).length, 1)
  assert.equal(open(400).warnings.filter(w => w.includes('文字が多い')).length, 1)
})
test('流れの図のつながりの相手が無いと知らせる', () => {
  const lost = to => inspect(`<div class="relay"><ol><li id="a">申請</li><li><span class="rl-back if"${to}>書き漏れ<small>申請へ戻る</small></span></li></ol></div>`).errors.filter(e => e.includes('参照先が無い')).length
  assert.deepEqual([lost(' data-to="a"'), lost(' data-to="aa"'), lost('')], [0, 1, 1])
})
test('流れの図の、必ず引けないつながりと、行の無い段を知らせる', () => {
  const st = (id, cls, more = '') => `<li class="rl-st ${cls}" id="${id}"><b>段</b>${more}</li>`
  const mark = to => `<span class="rl-back" data-to="${to}">落ちる<small>戻る</small></span>`
  const map = (...steps) => `<div class="relay"><ul class="rl-rows"><li class="rl-who m"><svg><use href="#person"/></svg>客</li><li class="rl-who c"><svg><use href="#pc"/></svg>窓口</li></ul><ol class="rl-steps">${steps.join('')}</ol></div>`
  const errors = html => inspect('<svg><symbol id="person"></symbol><symbol id="pc"></symbol></svg>' + html).errors.filter(e => e.includes('流れの図')).map(e => e.replace(/^\d+ 行　流れの図の/, ''))
  const box = `<li class="rl-set c" id="s"><b>1 件ごとに</b><ol>${st('k', 'c')}${st('l', 'c', mark('k'))}</ol></li>`
  assert.deepEqual(errors(map(st('a', 'm'), st('b', 'c', mark('a')), box, st('e', 'm', mark('k')))), [])
  assert.deepEqual(errors(map(st('a', 'm')) + map(st('b', 'c', mark('a')))), ['線を引けない #a（別の図か、図の外）'])
  assert.deepEqual(errors(map(st('a', 'm', mark('a')))), ['線を引けない #a（自分自身）'])
  assert.deepEqual(errors(map(box.replace('data-to="k"', 'data-to="s"'))), ['線を引けない #s（囲みと、その中の段）'])
  assert.deepEqual(errors(map(st('a', 'm'), `<li>${mark('a')}</li>`)), ['線を引けない #a（段の外に書いた印）'])
  assert.deepEqual(errors(map(st('a', 'm'), st('b', ''))), ['段の行が無い　色 なし の .rl-who を足す'])
})
test('行の絵が同じ流れの図で、担当の名前が無い段を知らせる', () => {
  const map = (icon, by) => `<div class="relay"><ul class="rl-rows"><li class="rl-who m"><svg><use href="#person"/></svg>申請者</li><li class="rl-who c"><svg><use href="#${icon}"/></svg>課長</li></ul><ol class="rl-steps"><li class="rl-st m">${by}<b>申請</b></li><li class="rl-st c"><b>承認</b></li></ol></div>`
  const name = '<small class="rl-by">申請者</small>'
  assert.deepEqual([map('person', ''), map('person', name), map('pc', '')].map(html => warns(html, '担当の名前').map(w => w.match(/(\d) 個/)[1])), [['2'], ['1'], []])
})
