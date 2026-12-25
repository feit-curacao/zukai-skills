import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { base, catalog, entries, read, root } from '../skills/zukai/scripts/common.mjs'
import { symbols } from '../skills/zukai/scripts/assets.mjs'
import { fill } from '../skills/zukai/scripts/body.mjs'
import { inspect } from '../skills/zukai/scripts/check_explainer.mjs'

const ref = f => path.join(root, 'references', f)
const files = dir => fs.readdirSync(ref(dir)).map(f => f.replace(/\.md$/, '')).sort()

test('部品の地図・部品の file・base.html の class が一致する', () => {
  const parts = catalog()
  assert.equal(parts.length, 72)
  assert.deepEqual(parts.map(p => p.slug).sort(), files('parts'))
  const css = read(base).match(/<style>([\s\S]*?)<\/style>/)[1]
  for (const { slug, title, text, classes } of parts) {
    assert.ok(text.startsWith('## ' + title + '\n'), slug + ' の見出し')
    assert.ok(classes.length, slug + ' の class')
    const used = new Set([...text.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/)))
    for (const cls of classes.join('').split('.').filter(Boolean)) {
      assert.match(css, new RegExp('\\.' + cls + '(?![\\w-])'), slug + ' .' + cls + ' が base.html に無い')
      // 一周の図の見本は base.html の中にある
      assert.ok(used.has(cls) || text.includes('.' + cls), slug + ' .' + cls + ' が部品の file に無い')
    }
  }
})
test('型と短い回答の索引は file と一致する', () => {
  for (const [name, count] of [['recipes', 23], ['engineering', 10]]) {
    const list = entries(name)
    assert.equal(list.length, count)
    assert.deepEqual(list.map(e => e.slug).sort(), files(name))
    for (const e of list) assert.ok(e.text.startsWith('## ' + e.title + '\n'), e.slug)
  }
})
test('手順の中の案内先がすべてある', () => {
  for (const file of fs.readdirSync(path.join(root, 'references'), { recursive: true })) {
    if (!file.endsWith('.md')) continue
    for (const [, to] of read(ref(file)).matchAll(/\]\(([^)#]+\.md)\)/g))
      assert.ok(fs.existsSync(path.resolve(path.dirname(ref(file)), to)), file + ' → ' + to)
  }
})
test('手順の中の `…md` と書いた案内先がすべてある', () => {
  // 利用者の側の file 名と、分ける前の古い名前を説明している行
  const skip = ['runtime.md settings.md', 'parts.md parts-dev.md', 'parts.md parts-data.md', 'parts.md parts-screen.md', 'parts/marks.md parts-dev.md']
  for (const file of fs.readdirSync(path.join(root, 'references'), { recursive: true })) {
    if (!file.endsWith('.md')) continue
    for (const [, to] of read(ref(file)).matchAll(/`([\w-]+(?:\/[\w-]+)*\.md)`/g)) {
      if (skip.includes(file.replaceAll('\\', '/') + ' ' + to)) continue
      assert.ok([ref(to), path.join(root, to)].some(f => fs.existsSync(f)), file + ' → ' + to)
    }
  }
})
test('骨組みの説明にある絵の名前は base.html にある', () => {
  const ids = new Set(symbols(read(base)).map(s => s.id))
  const line = read(ref('page.md')).match(/^- 絵は.*$/m)[0]
  const named = [...line.split('標準:')[1].split('ほかの絵')[0].matchAll(/`([a-z]+)`/g)]
  assert.ok(named.length >= 24)
  for (const [, id] of named) assert.ok(ids.has(id), id)
})
test('本文の置き換えは例を消し、ロゴと色名を残す。二度目は断る', () => {
  const page = read(base).replace(/    <!-- 見せ方のプリセット.*?\n    <div class="brand">.*?<\/div>/, '<div class="brand"><span class="org">社名A</span></div>')
  const skeleton = read(ref('page.md')).match(/```html\n([\s\S]*?)```/)[1].replace(/〈[^〈〉]*〉/g, '文')
  const out = fill(page, skeleton)
  assert.ok(out.includes('社名A') && out.includes('class="bar"'))
  assert.ok(!out.includes('class="loop"') && !out.slice(out.indexOf('<header')).includes('〈相手の画面〉'))
  assert.equal(out.match(/<\/header>/g).length, 1)
  assert.ok(out.indexOf('</header>') < out.indexOf('<nav'))
  assert.throws(() => fill(out, skeleton), /もう書いて/)
  assert.throws(() => fill(page.replace('〈区切り 1〉', '手で直した'), skeleton), /もう書いて/)
  assert.throws(() => fill(page, '<div></div>'), /行頭/)
  const kept = fill(page, '<!-- 一周の図を残す -->\n' + skeleton.slice(skeleton.indexOf('<nav')))
  assert.ok(kept.includes('<figure class="loop">'))
  const spaced = fill(page, '<!-- 一周の図を残す --> \n' + skeleton.slice(skeleton.indexOf('<nav')))
  assert.equal(spaced.match(/<figure class="loop">/g)?.length, 1)
  assert.ok(!spaced.includes('<!-- 一周の図を残す -->'))
  const tight = fill(page, '<!--一周の図を残す-->' + skeleton.slice(skeleton.indexOf('<nav')).replace(/^/, '\n'))
  assert.equal(tight.match(/<figure class="loop">/g)?.length, 1)
  assert.ok(!tight.includes('一周の図を残す-->'))
  // 目印が図の場所に無いと図は残らないので、成功にしない
  assert.throws(() => fill(page, skeleton.replace('</footer>', '<!-- 一周の図を残す -->\n</footer>')), /一周の図が残りません/)
})
test('body.mjs はひな形の base.html には書かない', t => {
  // 本物を壊さないように、写しの skill で走らせる
  const dir = fs.mkdtempSync(path.join(tmpdir(), 'zukai-body-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  for (const f of ['scripts/body.mjs', 'scripts/common.mjs', 'assets/base.html'])
    fs.cpSync(path.join(root, f), path.join(dir, f))
  fs.writeFileSync(path.join(dir, 'body.html'), '<nav class="nav"></nav>\n')
  const res = spawnSync(process.execPath, [path.join(dir, 'scripts/body.mjs'), 'assets/base.html', 'body.html'], { cwd: dir, encoding: 'utf8' })
  assert.equal(res.status, 1, res.stderr + res.stdout)
  assert.match(res.stderr, /base\.html には書きません/)
  assert.equal(read(path.join(dir, 'assets/base.html')), read(base))
})
test('body.mjs は ~ の頁を読んだ場所に書く', t => {
  const home = fs.mkdtempSync(path.join(tmpdir(), 'zukai-home-'))
  t.after(() => fs.rmSync(home, { recursive: true, force: true }))
  fs.copyFileSync(base, path.join(home, 'page.html'))
  fs.writeFileSync(path.join(home, 'body.html'), '<nav class="nav"></nav>\n')
  const res = spawnSync(process.execPath, [path.join(root, 'scripts/body.mjs'), '~/page.html', 'body.html'],
    { cwd: home, encoding: 'utf8', env: { ...process.env, HOME: home, USERPROFILE: home } })
  assert.equal(res.status, 0, res.stderr)
  assert.ok(read(path.join(home, 'page.html')).includes('<nav class="nav"></nav>'))
})
test('今どこの手順は状態と畳む中身を持ち、印刷では開く', () => {
  const part = read(ref('parts/phase.md'))
  for (const s of ['class="dn"', 'class="now"', 'class="wait"', '<details class="more">']) assert.ok(part.includes(s), s)
  const css = read(base)
  for (const word of ['✓ 済み', 'いまここ', '返事待ち']) assert.ok(css.includes(`content:"${word}"`), word)
  assert.match(css, /\.phase>li>\.more::details-content\{content-visibility:visible/)
})
test('呼びかけの 3 種は色のほかに記号と言葉が違う', () => {
  const kinds = [...read(ref('parts/call.md')).matchAll(/<div class="call (\w+)">.*?<i aria-hidden="true">(.*?)<\/i><b>(.*?)<\/b><span>(.*?)<\/span>/g)]
  assert.deepEqual(kinds.map(k => k[1]), ['q', 'nx', 'go'])
  for (const i of [2, 3, 4]) assert.equal(new Set(kinds.map(k => k[i])).size, 3)
})
test('長い文の点検は、中に畳んだ分を数えない', () => {
  const long = '字'.repeat(100)
  const warns = html => inspect(html).warnings.filter(w => w.includes('長い文')).length
  assert.equal(warns(`<li>短い<details><summary>中身</summary><div>${long}</div></details></li>`), 0)
  assert.equal(warns(`<li>短い<details open><summary>中身</summary><div>${long}</div></details></li>`), 1)
  assert.equal(warns(`<details><summary>中身</summary><p>${long}</p></details>`), 1)
})

test('今の段の枠と帯、呼びかけ 3 種それぞれの形が CSS に在る', () => {
  const css = read(base)
  for (const rule of [
    /^\.phase>li\.now\{border:3px solid var\(--ink\);box-shadow:inset 8px 0 var\(--y\)/m,
    /^\.phase>li\.now::after\{content:"いまここ"/m,
    /^\.phase>li\.now\.wait::after\{content:"いまここ・返事待ち"\}/m,
    /^\.call\.q\{border:4px solid var\(--ink\);border-radius:26px 26px 26px 0/m,
    /^\.call\.q \.kind i\{border-radius:50%/m,
    /^\.call\.nx \.kind\{[^}]*clip-path:polygon/m,
    /^\.call\.nx \.kind i\{border:0;font-size:44px\}/m,
    /^\.call\.go\{border:2px solid var\(--ink\);border-radius:0\}/m,
    /^\.call\.go \.kind\{background:var\(--ink\);color:var\(--bg\)\}/m
  ]) assert.match(css, rule)
})
test('今どこの手順の指定は、畳んだ中の箇条書きに効かない', () => {
  const css = read(base)
  assert.doesNotMatch(css, /\.phase(?![\w-])[^{},]* (li|\.no)(?![\w-])/)
  assert.match(read(ref('parts/phase.md')), /<details class="more">.*<ul><li>/)
})
test('長い文の点検は、畳んだ中の p・li を中だけで数える', () => {
  const long = '字'.repeat(100), short = '字'.repeat(50)
  const warns = html => inspect(html).warnings.filter(w => w.includes('長い文')).length
  const fold = body => `<details><summary>開くと 1 つ</summary>${body}</details>`
  assert.equal(warns(`<li>短い${fold(`<p>${long}</p>`)}</li>`), 1)
  assert.equal(warns(`<li>短い${fold(`<ul><li>${long}</li></ul>`)}</li>`), 1)
  assert.equal(warns(`<li>${short}${fold(`<p>${short}</p>`)}</li>`), 0)
  assert.equal(warns(`<li>${long}${fold(`<p>短い</p>`)}</li>`), 1)
  assert.equal(warns(`<li>短い${fold(`<ul><li>短い${fold(`<p>${long}</p>`)}</li></ul>`)}</li>`), 1)
})

test('「?」の小さい説明は読み上げに残り、印刷では出ず、外側の文に数えない', () => {
  const css = read(base)
  assert.match(css, /@media print\{\.hint\{display:none\}\}/)
  const closed = css.match(/^\.hint>span\{([^}]*)\}/m)[1]
  assert.doesNotMatch(closed, /display:none|visibility:hidden/)
  for (const s of ['tabindex="0"', '<i aria-hidden="true">?</i>']) assert.ok(read(ref('parts/hint.md')).includes(s), s)
  const page = n => inspect(`<section><h2>結論<span class="hint" tabindex="0"><i aria-hidden="true">?</i><span>${'字'.repeat(n)}</span></span></h2></section>`)
  assert.equal(page(80).sections[0].title, '結論')
  assert.equal(page(80).warnings.filter(w => w.includes('「?」')).length, 0)
  assert.equal(page(81).warnings.filter(w => w.includes('「?」')).length, 1)
  assert.equal(inspect(`<p>${'字'.repeat(80)}<span class="hint"><i>?</i><span>${'字'.repeat(60)}</span></span></p>`).warnings.length, 0)
})
test('前 → 後と種類の違う列に太い枠を付けない。片側だけなら点検で知らせる', () => {
  const blocks = [...read(ref('parts/two.md')).matchAll(/```html\n([\s\S]*?)```/g)].map(m => m[1])
  for (const shape of ['two ba', 'three kinds']) assert.ok(!blocks.find(b => b.includes(shape)).includes('pick'), shape)
  assert.doesNotMatch(read(base).split('<body>')[1], /class="panel pick"/)
  const warns = (a, b, cls = 'two') => inspect(`<div class="${cls}"><div class="panel">${a}</div><div class="panel pick">${b}</div></div>`)
    .warnings.filter(w => w.includes('.pick')).length
  assert.equal(warns('<b>今</b>', '<b>案の後（同じ置き場に 3 つ）</b>'), 1)
  assert.equal(warns('<b>今: 古い形</b>', '<b>案の後: 新しい形</b>'), 1)
  assert.equal(warns('<b>変えない</b>', '<b>作る</b>', 'three kinds'), 1)
  assert.equal(warns('<b>案 B</b>', '<b>案 A</b>'), 0)
  assert.equal(warns('<b>今のまま使う</b>', '<b>案 A</b>'), 0)
  assert.equal(warns('<b>今回は見送る</b>', '<b>案 A</b>'), 0)
  // 選択肢の比べでは鳴らさない。「〜の形」の前後は拾う
  assert.equal(warns('<b>今（変えない）</b>', '<b>案 A（勧める）</b>'), 0)
  assert.equal(warns('<span class="tag">勧める</span><b>案 B</b>', '<b>今</b>'), 0)
  assert.equal(warns('<b>変更前の形</b>', '<b>変更後の形</b>'), 1)
  assert.equal(warns('<b>今の形</b>', '<b>案の形</b>'), 1)
  assert.equal(warns('<b>これまで</b>', '<b>案の形</b>'), 1)
  assert.equal(warns('<b>今のやり方を続ける</b>', '<b>外に頼む</b>'), 0)
  assert.equal(warns('<b>今の形のまま使う</b>', '<b>作り直す</b>'), 0)
  assert.equal(warns('<b>今</b>', '<b>A 案</b>'), 0)
  // 前 → 後と種類の列は、.pick を置くだけで知らせる（太い枠は描かれない）
  for (const cls of ['two ba', 'three kinds']) {
    const inside = inspect(`<div class="${cls}"><div class="panel pick"><b>案 A</b></div><div class="panel pick"><b>案 B</b></div></div>`).warnings
    assert.equal(inside.filter(w => w.includes('.pick を置かない')).length, 1, cls)
    assert.ok(!inside.some(w => w.includes('太い枠')), cls)
  }
})
test('前 → 後の細い枠と、太い枠の中の札の塗りはすぐ下だけ', () => {
  const css = read(base)
  assert.match(css, /^\.ba>\.panel,\.kinds>\.panel\{border:1\.5px solid var\(--wire\)\}$/m)
  assert.match(css, /^\.pick>\.tag\{background:var\(--c0\);color:#fff;/m)
  assert.doesNotMatch(css, /^\.pick \.tag\b/m)
})
test('「?」を置けない場所の中に在ると知らせる', () => {
  const hint = '<span class="hint" tabindex="0"><i>?</i><span>注意</span></span>'
  const count = html => inspect(html).warnings.filter(w => w.includes('置けない場所')).length
  for (const cls of ['stage', 'paper', 'call', 'tb', 'win', 'fnc', 'diff', 'mbox'])
    assert.equal(count(`<div class="${cls}"><p>文${hint}</p></div>`), 1, cls)
  for (const tag of ['summary', 'a', 'button']) assert.equal(count(`<${tag}>文${hint}</${tag}>`), 1, tag)
  assert.equal(count(`<div class="panel"><p>文${hint}</p></div>`), 0)
  for (const cls of ['.stage', '.paper', '.call', '.tb', '.win', '.fnc', '.diff', '.mbox'])
    assert.ok(read(ref('parts/hint.md')).includes(cls), cls)
})
test('目印の class は黄の塗りでない。黄の塗りの箱が並ぶと知らせる', () => {
  const css = read(base).match(/<style>([\s\S]*?)<\/style>/)[1]
  const rule = sel => css.split('\n').find(l => l.startsWith(sel + '{')) ?? assert.fail(sel)
  for (const sel of ['.nd.y', '.tag.y', '.sq .ac.y', '.zone.y', '.mv-pl.y', '.mv-it.is-new', '.stamp', '.qry .qs.fin'])
    assert.match(rule(sel), /background:var\(--yt\)/, sel)
  assert.match(rule('.nd.on'), /background:var\(--y\)/)
  const loud = n => inspect(`<section><h2>結論</h2>${'<span class="nd on">名前</span>'.repeat(n)}</section>`).warnings.filter(w => w.includes('黄の塗り')).length
  assert.deepEqual([loud(4), loud(5)], [0, 1])
})

test('前後の小さい絵は、8 つの名前が揃い、色を直に書かず、見本に座標も大きさも無い', () => {
  const page = read(base), doc = read(ref('parts/bfs.md'))
  const art = new Map(Array.from(page.matchAll(/<symbol id="(bf-[a-z]+)"[\s\S]*?<\/symbol>/g), m => [m[1], m[0]]))
  for (const name of ['narrow', 'compare', 'counter', 'try', 'gather', 'split', 'notify', 'hand']) {
    assert.ok(art.has('bf-' + name), name + ' が base.html に無い')
    assert.ok(doc.includes('| `bf-' + name + '` |'), name + ' が表に無い')
  }
  for (const [id, svg] of art) assert.doesNotMatch(svg, /#[0-9a-fA-F]{3,8}\b|rgb|hsl|="(white|black|red|blue|gr[ae]y)"/, id)
  // 中で使う小さい部品の名前も、すべて在る
  for (const [id, svg] of art) for (const [, to] of svg.matchAll(/href="#([^"]+)"/g)) assert.ok(art.has(to), id + ' → ' + to)
  for (const [, html] of doc.matchAll(/```html\n([\s\S]*?)```/g)) assert.doesNotMatch(html, /\s(x|y|width|height|viewBox|style|d)=/)
  assert.ok(!symbols(page).some(s => s.id.startsWith('bf-')), '絵の一覧に出さない')
})

test('比べ方の案内から、表にする前に使う絵と、表に足す 2 つへ辿れる', () => {
  const row = read(ref('compare.md')).split('\n').find(line => line.startsWith('| 表に書きたくなった |'))
  assert.ok(row, '案内の行が無い')
  for (const cls of ['.bfs', '.z-less', '.hb', '.relay'])
    assert.ok(catalog().some(p => p.classes.includes(cls) && row.includes('`' + cls + '`')), cls)
  const mx = read(ref('parts/mx.md'))
  for (const mark of ['tb-say', 'tb-key']) assert.ok(row.includes(mark) && mx.includes(mark), mark)
})
