import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { agentIdentity } from './authors.mjs'
import { root, base, read, catalog } from '../skills/zukai/scripts/common.mjs'
import { inspect } from '../skills/zukai/scripts/check_explainer.mjs'

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(tmpdir(), 'zukai-test-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const home = path.join(dir, 'home')
  const cwd = path.join(dir, 'project')
  const local = path.join(cwd, '.zukai')
  const personal = path.join(home, '.zukai')
  for (const folder of [local, personal]) fs.mkdirSync(folder, { recursive: true })
  function write(file, data) {
    const f = path.resolve(cwd, file)
    fs.mkdirSync(path.dirname(f), { recursive: true })
    fs.writeFileSync(f, data)
    return f
  }
  function tool(name, args, status = 0) {
    const res = spawnSync(process.execPath, [path.join(root, 'scripts', name + '.mjs'), ...args],
      { cwd, encoding: 'utf8', env: { ...process.env, HOME: home, USERPROFILE: home } })
    assert.equal(res.status, status, res.stderr + res.stdout.slice(-500))
    return res.stdout + res.stderr
  }
  return { cwd, local, personal, write, tool, output: file => read(path.join(cwd, file)) }
}

test('人・一般の Bot と生成 AI の名義を区別する', () => {
  for (const email of ['noreply@anthropic.com', 'noreply@openai.com', '12+codex[bot]@users.noreply.github.com'])
    assert.ok(agentIdentity('A <' + email + '>'))
  assert.ok(!agentIdentity('Claude <person@example.org>'))
  assert.ok(!agentIdentity('dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>'))
  assert.equal(JSON.parse(read(path.join(root, '../../.claude/settings.json'))).attribution.commit, '')
})
test('入口は一つ。案内先と同梱 HTML が揃い、外部スクリプト不要', () => {
  const skill = read(path.join(root, 'SKILL.md'))
  assert.deepEqual(fs.readdirSync(path.dirname(path.resolve(root))).filter(d =>
    fs.existsSync(path.join(root, '..', d, 'SKILL.md'))), ['zukai'])
  assert.equal(skill.match(/\$ARGUMENTS/g)?.length, 1)
  assert.doesNotMatch(skill, /user-invocable: false/)
  for (const [, file] of skill.matchAll(/\((references\/[^)]+)\)/g)) assert.ok(read(path.join(root, file)))
  for (const file of [base, path.join(root, 'assets/gallery.html')]) {
    assert.doesNotMatch(read(file), /<script\b[^>]*src=|<link\b[^>]*stylesheet|@import|require\(/i)
    for (const [, code] of read(file).matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(code)
  }
})
test('設定なしでも個人と案件の同名候補と近い名前を区別', t => {
  const { local, personal, write, tool } = fixture(t)
  for (const dir of [personal, local]) write(path.join(dir, 'presets/海.md'), '## 読む人\n指定なし\n')
  assert.match(tool('zsettings', ['find', '海', '--exact'], 1), /候補が 2/)
  assert.match(tool('zsettings', ['find', '海辺', '--exact'], 1), /近い名前/)
  assert.ok(tool('zsettings', ['list', '--dir', 'sub']).includes(local))
  write('child/.git', 'gitdir: example')
  assert.ok(!tool('zsettings', ['list', '--dir', 'child']).includes(local))
})
test('棚の追加・型のエスケープ。標準見本には個人・案件データを混ぜない', t => {
  const { local, personal, write, tool, output } = fixture(t)
  for (const dir of [personal, local]) write(path.join(dir, 'patterns/変更.md'), '# 変更\n<例>\n')
  const svg = write('.zukai/icons/van.svg', '<svg viewBox="0 0 32 32"><title>車</title></svg>')
  assert.match(tool('zsettings', ['patterns']), /案件/)
  tool('assets', ['preview', svg, 'preview.html'])
  assert.match(output('preview.html'), /#van/)
  tool('gallery', ['out.html'])
  assert.match(output('out.html'), /id="van"/)
  assert.match(output('out.html'), /&lt;例&gt;/)
  tool('check_explainer', ['out.html'])
  write('.zukai/settings.md', '社名・部署: 非公開')
  tool('gallery', ['std.html', '--standard'])
  assert.ok(output('std.html') === read(path.join(root, 'assets/gallery.html')), '標準見本を更新してください')
  assert.match(output('std.html'), /72 種類の図/)
  assert.match(output('std.html'), /48 種類の絵/)
})
test('案件の設定 → プリセット。禁止語を合算し同名出力を保護', t => {
  const { write, tool, output } = fixture(t)
  write('.zukai/settings.md', '動き: 静止\n社名・部署: A\n止める言葉: 禁止甲\n')
  const preset = write('海.md', '動き: 手動\r\n社名・部署: B & C\r\n止める言葉: 禁止乙\r\n```css\r\n:root{--c:#111}\r\n```')
  for (const name of ['page', 'gallery']) {
    tool(name, [name + '.html', '--settings', preset])
    const html = output(name + '.html')
    for (const expected of ['data-motion="manual"', '--c:#111', 'B &amp; C']) assert.ok(html.includes(expected))
    assert.ok(!html.includes('〈社名'))
    tool(name, [name + '.html'], 2)
  }
  tool('page', ['other.html'])
  assert.match(output('other.html'), /data-motion="off"/)
  write('bad.html', output('gallery.html') + '\n禁止甲\n禁止乙')
  assert.equal(tool('check_explainer', ['bad.html', '--settings', preset], 1).match(/止める言葉/g).length, 2)
})
test('画像は実データを埋め込み、判定と代替文を保持する', t => {
  const { tool, write } = fixture(t)
  const image = write('shot.png', Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64'))
  const args = ['evidence', image, '--case', 'T1', '--alt', 'A & B', '--expected', '1', '--actual', '<2>', '--status', '未確認']
  const snippet = tool('assets', args)
  for (const expected of ['data:image/png;base64,', '&lt;2&gt;', 'A &amp; B', '未確認']) assert.ok(snippet.includes(expected))
  assert.doesNotMatch(snippet, /合格/)
  assert.equal(inspect(snippet).errors.filter(e => e.includes('画像')).length, 0)
  tool('assets', args.slice(0, -2), 1)
  const opts = ['shot', image, '--alt', '画面 <A>', '--rect']
  assert.match(tool('assets', [...opts, '35,50,65,7.5']), /画面 &lt;A&gt;.*--h:7.5%/)
  for (const rect of ['abc,0,2,3', '0,,2,3', '92,5,9,7', '0,9,0,5'])
    tool('assets', [...opts, rect], 1)
  tool('assets', ['shot', image], 1)
  write(image, 'plain text')
  tool('assets', args, 1)
})
test('タグ・参照・画像・書きかけを検出する', () => {
  const html = '<img src="missing.png"/><img src="data:image/png;base64,!" alt="画像"><a title="a > b" href="#missing">〈例〉<b></a>'
  const { errors } = inspect(html)
  assert.equal(errors.filter(e => e.includes('画像')).length, 3)
  for (const word of ['参照先', '不一致', '未記入']) assert.ok(errors.some(e => e.includes(word)))
})
test('リンクで配置したスキルからも補助コマンドを実行できる', t => {
  const { cwd, output } = fixture(t)
  const link = path.join(cwd, 'linked skill')
  fs.symlinkSync(root, link, process.platform === 'win32' ? 'junction' : 'dir')
  const result = spawnSync(process.execPath, [path.join(link, 'scripts/gallery.mjs'), 'linked.html', '--standard'],
    { cwd, encoding: 'utf8', env: { ...process.env, PATH: '' } })
  assert.equal(result.status, 0, result.stderr)
  assert.ok(output('linked.html') === read(path.join(root, 'assets/gallery.html')))
})
test('測れなかったら成功扱いしない', { skip: process.platform === 'win32' }, t => {
  const { tool, write } = fixture(t)
  const fake = write('fake-chrome', '#!/bin/sh\nexit 1\n')
  fs.chmodSync(fake, 0o700)
  assert.match(tool('snap', [base, '--browser', fake, '--widths', '400', '--out', 'test'], 1), /測れなかった/)
})
test('画面なしのブラウザーに表示先を渡さない', { skip: process.platform === 'win32' }, t => {
  const { tool, write } = fixture(t)
  const fake = write('fake-chrome', '#!/bin/sh\necho "表示先[$DISPLAY$WAYLAND_DISPLAY]" >&2\nexit 1\n')
  fs.chmodSync(fake, 0o700)
  const before = { DISPLAY: process.env.DISPLAY, WAYLAND_DISPLAY: process.env.WAYLAND_DISPLAY }
  t.after(() => { for (const [k, v] of Object.entries(before)) v === undefined ? delete process.env[k] : process.env[k] = v })
  Object.assign(process.env, { DISPLAY: ':99', WAYLAND_DISPLAY: 'wayland-99' })
  assert.match(tool('snap', [base, '--browser', fake, '--widths', '400', '--out', 'test'], 1), /表示先\[\]/)
})

test('撮り直しは、前の撮影から変わった画像を知らせる', { skip: process.platform === 'win32' }, t => {
  const { tool, write, cwd } = fixture(t)
  // 代わりのブラウザー。高さ 2000px と答え、画像の中身には色のファイルと区切りの位置を書く
  const fake = write('fake-chrome', `#!${process.execPath}
const fs = require('node:fs'), url = require('node:url')
const page = fs.readFileSync(url.fileURLToPath(process.argv.at(-1)), 'utf8')
const width = Number(page.match(/<iframe width="(\\d+)"/)[1])
const shot = process.argv.find(a => a.startsWith('--screenshot='))
const offset = page.match(/margin-top:-(\\d+)px/)?.[1]
if (shot) fs.writeFileSync(shot.slice(13), [width, offset, offset === '0' ? 'top' : fs.readFileSync(${JSON.stringify(path.join(cwd, 'color'))}, 'utf8')].join())
else process.stdout.write('<pre id="__snap">' + JSON.stringify({ W: width, H: 2000, view: 1000, over: [], small: [], svgsmall: [], uneven: [], broken: [] }) + '</pre>')
`)
  fs.chmodSync(fake, 0o700)
  write('color', 'red')
  const snap = (...args) => tool('snap', ['page.html', '--browser', fake, ...args])
  write('page.html', '<html><head></head><body></body></html>')
  const plain = snap('--out', 'a', '--widths', '400,800')
  assert.ok(plain.endsWith('問題 0 件\n'))
  assert.match(snap('--out', 'b', '--widths', '400,800', '--since', 'a'), /変わった 0 枚・前と同じ 4 枚・無くなった 0 枚/)
  // --out と同じフォルダでも、撮る前の画像と比べる。撮っていない幅は「無くなった」にしない
  write('color', 'blue')
  const again = snap('--out', 'a', '--widths', '400', '--since', 'a')
  assert.match(again, /変わった 1 枚・前と同じ 1 枚・無くなった 0 枚/)
  assert.match(again, /変わった（見る）\n  a[\\/]page-400-2\.png\n前と同じ/)
  // 枚数が減ったら「無くなった」、前に無い画像は「変わった」。暗い見た目は明るい画像と混ぜない
  assert.match(snap('--out', 'c', '--widths', '400', '--max-tiles', '1', '--since', 'b'), /無くなった 1 枚[^]*無くなった\n  b[\\/]page-400-2\.png/)
  assert.match(snap('--out', 'd', '--widths', '400', '--dark', '--since', 'b'), /変わった 2 枚・前と同じ 0 枚・無くなった 0 枚[^]*page-400-dark-1\.png（新しい）/)
  assert.match(tool('snap', ['page.html', '--browser', fake, '--since', 'none'], 1), /前の撮影のフォルダがありません/)
})

test('両方の入力先で使うヘルプは配布ファイルだけで完結する', () => {
  const html = read(path.join(root, 'assets/help.html'))
  const guide = read(path.join(root, 'references/help.md'))
  const links = [...html.matchAll(/<a href="#([^"]+)"/g)].map(m => m[1])
  assert.equal(new Set(links).size, 8)
  assert.deepEqual(links, [...html.matchAll(/<section id="([^"]+)"/g)].map(m => m[1]))
  for (const id of links) assert.ok(guide.includes('| ' + id + ' |'))
  assert.deepEqual(inspect(html).errors, [])
  assert.doesNotMatch(html, /<(?:script|link|img|iframe)\b[^>]*(?:src|href)=|@import|fetch\(/i)
  assert.ok(html.includes('$zukai') && html.includes('/zukai'))
  assert.match(read(path.join(root, 'SKILL.md')), /references\/help.md/)
  for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(code)
})

test('出し方が未指定なら、渡したあとに一度だけ確認する', () => {
  const guide = read(path.join(root, 'references/runtime.md'))
  assert.match(guide, /一度だけ確認する。[^\n]*「Artifact にもしますか？」[^\n]*「プレビューでも開きますか？」/)
  assert.match(guide, /HTML は返事を待たずに渡す。[^\n]*作り直さない/)
  assert.match(read(path.join(root, 'references/make.md')), /出し方の確認/)
  assert.match(read(path.join(root, 'references/style-settings.md')), /ファイルのまま／プレビュー／Artifact／聞く/)
})

test('完成例は標準の部品と一致し、単体で開ける', async () => {
  const { sample } = await import('../tools/sample.mjs')
  const html = sample()
  assert.ok(html === read(path.join(root, '../../docs/examples/shipping.html')), '完成例を再生成してください')
  assert.deepEqual(inspect(html).errors, [])
  assert.match(html, /架空のサンプル/)
  assert.doesNotMatch(html, /<(?:script|link|img|iframe)\b[^>]*(?:src|href)=|@import|fetch\(/i)
  for (const cls of ['z-route', 'z-times', 'z-impact', 'z-results']) assert.ok(html.includes(cls))
})
test('追加の図を見本帳から探せる。標準アイコンの ID は一意', () => {
  const src = read(path.join(root, 'assets/gallery.html'))
  const ids = [...src.matchAll(/<symbol id="([^"]+)"/g)].map(m => m[1])
  // 前後の小さい絵（bf-）は、棚に並ぶ標準アイコンに数えない
  assert.equal(ids.filter(id => !id.startsWith('bf-')).length, 48)
  assert.equal(new Set(ids).size, ids.length)
  const data = catalog().filter(p => p.group === 'parts-data.md')
  assert.equal(data.length, 9)
  for (const { title } of data) assert.ok(src.includes('<h2>' + title + '</h2>'))
  assert.ok(src.includes('id="find-part"'))
})

test('配色は案件 → プリセット → 今回。配色以外の設定を保持', t => {
  const { tool, write, output } = fixture(t)
  write('.zukai/settings.md', '配色: 森と葡萄\n動き: 手動\n')
  const preset = write('theme.md', '配色: 青磁と琥珀\n')
  tool('page', ['one.html', '--settings', preset])
  assert.match(output('one.html'), /<b>青磁<\/b>/)
  tool('page', ['two.html', '--settings', preset, '--palette', 'iris'])
  assert.match(output('two.html'), /data-motion="manual"[\s\S]*<b>藤<\/b>/)
  assert.doesNotMatch(output('two.html'), /id="z-theme"/)
  tool('page', ['other.html', '--palette', 'unknown'], 1)
  tool('page', ['three.html'])
  assert.match(output('three.html'), /<b>緑<\/b>/)
})

test('6配色の明暗、白と濃色、文字と下地のコントラスト', async () => {
  const { palettes, palette } = await import('../skills/zukai/scripts/palettes.mjs')
  function lum(hex) {
    const [r, g, b] = hex.match(/../g).map(s => parseInt(s, 16) / 255)
      .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    return .2126 * r + .7152 * g + .0722 * b + .05
  }
  assert.equal(palettes.length, 6)
  for (const p of palettes) {
    assert.equal(palette(p.name), p)
    const values = Object.fromEntries([...p.css.matchAll(/--(\w+):([^;}]+)/g)]
      .map(([, key, val]) => [key, val.match(/[0-9a-f]{6}/g)]))
    function contrast(a, b) {
      const x = lum(a) / lum(b)
      assert.ok(Math.max(x, 1 / x) >= 4.5, [p.name, a, b].join(' '))
    }
    for (const k of ['c', 'm']) {
      contrast(values[k + '0'][0], 'ffffff')
      for (const index of [0, 1]) {
        contrast(values[k][index], values[k + 't'][index])
        contrast(values[k][index], index ? '0f1215' : 'ffffff')
        contrast(values[k][index], index ? '171b1f' : 'f5f7f8')
      }
    }
  }
})

test('開発の10例は図と結論を先に出す。詳細は字数から除外し、画像は自己完結', async () => {
  const { engineering } = await import('../tools/engineering.mjs')
  const { review } = await import('../tools/review.mjs')
  const page = engineering(), sample = review()
  assert.ok(page === read(path.join(root, 'assets/engineering.html')))
  assert.ok(sample === read(path.join(root, '../../docs/examples/review.html')))
  for (const html of [page, sample]) {
    const { errors, warnings } = inspect(html)
    assert.deepEqual([...errors, ...warnings], [])
    assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+href=|fetch\(|<img src="(?!data:)/)
  }
  const cases = inspect(page).sections.slice(1)
  assert.equal(cases.length, 10)
  for (const s of cases) assert.ok(s.graphic && s.visible > 10 && s.visible <= 80 && s.size > s.visible, s.title)
  assert.ok(inspect(page.replace('承認待ち', '字'.repeat(90))).warnings.some(w => w.includes('初期表示')))
  assert.equal(sample.match(/<img src="data:image\/png/g).length, 3)
  assert.match(sample, /T03　0件の場合は未実施/)
})
