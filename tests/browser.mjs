import path from 'node:path'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import zlib from 'node:zlib'
import { tmpdir } from 'node:os'
import { execFileSync, spawnSync } from 'node:child_process'
import { read, base, root, escape, decode } from '../skills/zukai/scripts/common.mjs'
import { withBrowser } from '../skills/zukai/scripts/snap.mjs'

const check = `
<script>
window.addEventListener("load", () => {
  const diagrams = document.querySelectorAll(".pipe.anim, .sq.anim, figure.loop");
  const mode = document.documentElement.dataset.motion;
  function assert(ok, message) {
    if (!ok) throw Error(message);
  }
  try {
    assert(diagrams.length >= 3, "見本が足りない");
    for (const diagram of diagrams) {
      const bar = diagram.nextElementSibling;
      if (mode === "off") {
        assert(!bar?.classList.contains("playback"), "静止時に操作がある");
        continue;
      }
      const [toggle, back, next] = bar.querySelectorAll("button");
      assert(!diagram.classList.contains("running"), "手動で自動再生された");
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        assert(toggle.hidden, "動きの軽減時に再生ボタンがある");
      } else {
        toggle.click();
        assert(diagram.classList.contains("running"), "再生できない");
        toggle.click();
        assert(!diagram.classList.contains("running"), "停止できない");
      }
      if (!diagram.matches(".loop")) {
        const first = diagram.querySelector(".current");
        next.click();
        assert(first && !first.classList.contains("current"), "進まない");
        back.click();
        assert(first.classList.contains("current"), "戻らない");
      }
    }
    document.body.dataset.test = "ok";
  } catch (e) {
    document.body.dataset.test = e.message;
  }
});
</script>
`
const gallery = read(process.argv[2])
withBrowser(null, ({ run }) => {
  for (const [mode, flags] of [['manual', []], ['manual', ['--force-prefers-reduced-motion']], ['off', []]]) {
    const src = gallery.replace('data-motion="auto"', `data-motion="${mode}"`).replace('</body>', check + '</body>')
    const dom = run(src, [...flags, '--dump-dom'])
    assert.equal(dom.match(/<body data-test="([^"]*)"/)?.[1], 'ok')
    console.log(mode, flags, 'OK')
  }
  // 配布する HTML のみ。ブラウザーから scripts/ も元のファイルも参照できない。
  const flow = read(path.join(root, 'references/parts/pipe-focus.md'))
    .split('```html\n').find(block => block.startsWith('<div class="pipe focus anim"')).split('```')[0]
  const page = read(base).split('<header')[0].replace(/〈[^〉]+〉/g, '例')
    .replace('<html lang="ja">', '<html lang="ja" data-motion="manual">') +
    '<header class="band"><div class="in"><h1>重複注文を防ぐ</h1>' + flow + '</div></header></body></html>'
  const flags = ['--window-size=1280,900', '--dump-dom']
  const normal = run(page, flags)
  assert.doesNotMatch(normal, /<details id="zukai-inspection"/)
  assert.match(normal, /class="playback"/)
  assert.match(run(page, flags, '#zukai-check'), /<summary>1280px　表示の要確認 0 件<\/summary>/)
  const broken = page.replace('</header>', '<a href="#missing">次の図</a></header>')
  assert.match(run(broken, flags, '#zukai-check'), /<li>画像・参照　参照先なし #missing<\/li>/)
  console.log('HTML 単体での点検 OK')
})

const searchTest = `<script>
  const search = document.querySelector('#find-part')
  const inspectSearch = (term, count) => {
    search.value = term
    search.dispatchEvent(new Event('input'))
    const cells = [...document.querySelectorAll('.icons > div')].filter(el => el.offsetWidth)
    if (cells.length !== count) throw Error(term + ' 絵の件数 ' + cells.length)
    return cells
  }
  try {
    if (!inspectSearch('ＡＰＩ', 1)[0].textContent.includes('#api')) throw Error('全角検索')
    inspectSearch('該当しない語句', 0)
    inspectSearch('', 48)
    document.body.dataset.search = 'ok'
  } catch (error) {
    document.body.dataset.search = error.message
  }
</script>`
const sampleTest = `<script>
  window.addEventListener('load', () => {
    try {
      for (const [i, radio] of [...document.querySelectorAll('.z-pick input')].entries()) {
        radio.click()
        const visible = [...document.querySelectorAll('.z-track')].filter(el => el.offsetWidth)
        if (visible.length !== [1,1,2][i] || !visible[0].textContent.includes(['手動登録','自動登録','手動登録'][i]))
          throw Error('時間の切替')
      }
      document.querySelector('summary').click()
      if (!document.querySelector('.diff').offsetWidth) throw Error('差分の展開')
      document.body.dataset.sample = 'ok'
    } catch (error) {
      document.body.dataset.sample = error.message
    }
  })
</script>`
withBrowser(null, ({ run }) => {
  const sample = read(path.join(root, '../../docs/examples/shipping.html'))
  const dump = (html, script) => run(html.replace('</body>', () => script + '</body>'), ['--dump-dom'])
  assert.equal(dump(gallery, searchTest).match(/<body data-search="([^"]+)"/)?.[1], 'ok')
  assert.equal(dump(sample, sampleTest).match(/<body data-sample="([^"]+)"/)?.[1], 'ok')
  console.log('見本帳の検索・完成例の時間切替と差分 OK')
})

// 開発例と注文画面は外部通信なしで操作できること。
const scenarioCheck = `<script>
window.addEventListener('load', () => {
  const check = (ok, msg) => { if (!ok) throw Error(msg) }
  try {
    const pick = document.querySelector('#z-palette')
    if (pick) {
      for (const option of [...pick.options].slice(1)) {
        pick.value = option.value
        pick.dispatchEvent(new Event('change', { bubbles:true }))
        check(document.documentElement.dataset.palette === option.value, '配色')
      }
      const theme = document.querySelector('#z-theme')
      theme.value = 'dark'
      theme.dispatchEvent(new Event('change', { bubbles:true }))
      check(getComputedStyle(document.documentElement).colorScheme === 'dark', '背景')
    }
    const cards = document.querySelectorAll('.z-case')
    if (cards.length) {
      check(cards.length === 10, '開発例の数')
      for (const card of cards) {
        const summary = card.querySelector('summary')
        const text = card.querySelector('details>div').textContent
        check(!card.innerText.includes(text), '詳細が出ている')
        summary.click()
        const dialog = document.querySelector('dialog[open]')
        check(dialog && dialog.innerText.includes(text), 'モーダルの内容')
        dialog.querySelector('button').click()
        check(!dialog.open, '閉じない')
      }
    } else if (pick) {
      document.querySelector('.z-view').click()
      check(document.querySelector('dialog[open] img').naturalWidth === 720 ||
        document.querySelector('dialog[open] img').src === document.querySelector('.z-shot img').src, '画像')
      document.querySelector('dialog button').click()
      document.querySelector('.z-transfer+.playback button:last-of-type').click()
      check(document.querySelector('.playback output').textContent.includes('未発送2件'), '経路')
    } else {
      const orders = () => [...document.querySelectorAll('tbody tr:not([hidden])')].map(row => row.cells[0].textContent)
      const before = orders()
      document.querySelector('button').click()
      check(orders().join() === '#1048,#1046', 'オン')
      document.querySelector('button').click()
      check(before.length === 4 && orders().join() === before.join(), 'オフ')
    }
    document.body.dataset.demo = 'ok'
  } catch (e) {
    document.body.dataset.demo = e.message
  }
})
</script>`
withBrowser(null, ({ run }) => {
  for (const file of ['assets/engineering.html', '../../docs/examples/review.html', '../../tools/order-demo.html']) {
    const html = read(path.join(root, file)).replace('</body>', () => scenarioCheck + '</body>')
    assert.equal(run(html, ['--dump-dom']).match(/<body data-demo="([^"]+)"/)?.[1], 'ok', file)
  }
  console.log('開発例のモーダル、明暗、証跡の拡大、経路、注文の絞り込み OK')
})

// 「?」の説明は、来ている間だけ出て、狭い幅でも横に動く表の端のマスでも画面の中に収まる。
const mark = '<span class="hint" tabindex="0" role="note"><i aria-hidden="true">?</i><span>' + '注意の文。'.repeat(8) + '</span></span>'
const hintPage = read(base).split('<body>')[0] + `<body><div class="band"><h2>見出し${mark}</h2><p style="text-align:right">右の端${mark.replace('"hint"', '"hint left"')}</p>
<div class="scroll"><table class="mx"><tbody><tr><th>行</th><td>値${mark}</td></tr></tbody></table></div></div>`
const hintTest = `<script>window.addEventListener('load', () => {
  const bad = []
  for (const [i, el] of [...document.querySelectorAll('.hint')].entries()) {
    const box = el.lastElementChild
    if (box.offsetWidth > 1) bad.push(i + ' 閉じていない')
    el.focus({ preventScroll: true })
    const r = box.getBoundingClientRect()
    if (r.width < 100 || r.left < 0 || r.right > innerWidth) bad.push(i + ' 幅 ' + r.left + '..' + r.right)
    if (!box.contains(document.elementFromPoint(r.left + 20, r.bottom - 8))) bad.push(i + ' 切れている')
    el.blur()
  }
  parent.document.body.dataset.hint = bad.join('、') || 'ok'
})</script>`
withBrowser(null, ({ run }) => {
  for (const w of [1280, 400]) {
    const dom = run(`<!doctype html><body><iframe width="${w}" height="800" srcdoc="${escape(hintPage + hintTest)}"></iframe></body>`, ['--window-size=1400,900', '--dump-dom'])
    assert.equal(dom.match(/data-hint="([^"]+)"/)?.[1], 'ok', w + 'px')
  }
  console.log('「?」の説明の開閉と収まり OK')
})

// 横に動く表を右へ送った状態と、縦に積んだ列の「?」。開いても送り位置は変わらず、印も吹き出しも画面の中。
const tone = read(base).split('<body>')[0] + '<body><div class="band">'
const wideRow = '<div class="scroll"><table class="mx"><tbody><tr>' + '<td style="white-space:nowrap">長い値の列です</td>'.repeat(8) +
  `<td style="white-space:nowrap">右端${mark}</td></tr></tbody></table></div>`
const stacked = `<div class="two"><div class="panel">左</div><div class="panel">右${mark.replace('"hint"', '"hint left"')}</div></div>
<div class="choose ansd"><div class="opts"><div class="opt got">案 A</div><div class="opt">案 B${mark}</div></div></div></div>`
const farTest = `<script>window.addEventListener('load', () => {
  const bad = []
  const inside = r => r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight
  for (const [i, el] of [...document.querySelectorAll('.hint')].entries()) {
    const roll = el.closest('.scroll')
    if (roll) roll.scrollLeft = 9999
    const sent = roll?.scrollLeft
    if (roll && !sent) bad.push(i + ' 表が横に動かない')
    el.focus({ preventScroll: true })
    const box = el.lastElementChild.getBoundingClientRect(), dot = el.getBoundingClientRect()
    if (roll && roll.scrollLeft !== sent) bad.push(i + ' 送り位置 ' + sent + '→' + roll.scrollLeft)
    if (dot.left < 0 || dot.right > innerWidth) bad.push(i + ' 印 ' + dot.left)
    if (box.width < 100 || !inside(box)) bad.push(i + ' 吹き出し ' + box.left + '..' + box.right)
    const opt = el.closest('.opt')
    if (opt && getComputedStyle(opt).opacity !== '1') bad.push(i + ' 吹き出しが薄い')
    el.blur()
  }
  parent.document.body.dataset.far = bad.join('、') || 'ok'
})</script>`
withBrowser(null, ({ run }) => {
  for (const w of [400, 601, 700, 760, 768, 1280]) {
    const page = tone + wideRow + (w <= 760 ? stacked : '</div>')
    const dom = run(`<!doctype html><body><iframe width="${w}" height="800" srcdoc="${escape(page + farTest)}"></iframe></body>`, ['--window-size=1400,900', '--dump-dom'])
    // 1280 では字体によって表が画面に収まるので、横に動かなくてもよい
    const got = dom.match(/data-far="([^"]+)"/)?.[1]
    assert.equal(w === 1280 ? got.replace('0 表が横に動かない', 'ok') : got, 'ok', w + 'px')
  }
  console.log('「?」の説明: 横に動く表の右端と、縦に積んだ列 OK')
})

// 列が縦に積まれる幅の .flow と .qry は、最後の列の「?」（left）を開いても吹き出しが画面の中。
const flowPage = tone + `<div class="flow"><div class="src"><b>予定の CSV</b></div><span class="ar">→</span><div class="mach"><b>取り込み</b></div><span class="ar">→</span>
<div class="bins"><div class="bin"><div><b>通常の注文${mark.replace('"hint"', '"hint left"')}</b><small>orders</small></div><span class="tag">ほかの全部</span></div></div></div></div>`
const qryPage = tone + `<div class="qry"><div class="qs"><b>どの表から</b></div><span class="ar">→</span><div class="qs"><b>絞る</b></div><span class="ar">→</span>
<div class="qs"><b>並べる</b></div><span class="ar">→</span><div class="qs fin"><b>結果${mark.replace('"hint"', '"hint left"')}</b></div></div></div>`
withBrowser(null, ({ run }) => {
  const got = {}
  for (const [name, page, widths] of [['flow', flowPage, [768, 900]], ['qry', qryPage, [768, 820]]]) {
    for (const w of widths) {
      const dom = run(`<!doctype html><body><iframe width="${w}" height="800" srcdoc="${escape(page + farTest)}"></iframe></body>`, ['--window-size=1400,900', '--dump-dom'])
      got[`${name} ${w}px`] = dom.match(/data-far="([^"]+)"/)?.[1]
    }
  }
  assert.deepEqual(got, { 'flow 768px': 'ok', 'flow 900px': 'ok', 'qry 768px': 'ok', 'qry 820px': 'ok' })
  console.log('「?」の説明: 縦に積んだ .flow と .qry の最後の列 OK')
})

// 流れの図: 指定だけで線が引ける。戻る矢印は遠いほど太く高い。狭い幅と script なしでは、行き先が言葉で読める。
const stepIds = { こねる: 'knead', 焼く: 'bake' }
const step = (name, cls = '', more = '') => `<li class="rl-st ${cls}"${stepIds[name] ? ` id="t-${stepIds[name]}"` : ''}><svg><use href="#pc"/></svg><b>${name}</b>${more}</li>`
const back = (to, why) => `<span class="rl-back" data-to="t-${to}">${why}<small>前の段へ戻る</small></span>`
// パン屋の朝。10 段・戻る 5 本（3 本は同じ段へ、1 本は 5 つ手前まで）・何度もの行き来
const nine = `<div class="relay"><ul class="rl-rows"><li class="rl-who m">人</li><li class="rl-who c">機械</li></ul><ol class="rl-steps">${[
  step('量る', 'c'), step('粉をふるう', 'c'), step('こねる', 'c'), step('触ってみる', 'm hu with', '<span class="rl-ask many" data-to="t-knead">なめらかになるまで<small>こねる段と行き来</small></span>'),
  step('寝かせる', 'c chk', back('knead', 'ふくらまない')), step('丸める', 'm hu'), step('焼く', 'c', back('knead', '生地がかたい')), step('冷ます', 'c chk', back('bake', '生焼け')),
  step('飾る', 'c', back('bake', '焼き色がうすい') + back('knead', '味が違う')), step('店に並べる', 'm hu')].join('')}</ol></div>`
const flows = read(path.join(root, 'references/parts/relay.md')).split('```html\n').slice(1).map(block => block.split('```')[0])
const again = `<div class="relay"><ul class="rl-rows"><li class="rl-who m">人</li><li class="rl-who c">機械</li></ul><ol class="rl-steps">${step('頼む', 'm hu')}
  <li class="rl-set c"><b>1 件ごとに</b><ol><li class="rl-st c" id="t-pack"><svg><use href="#pc"/></svg><b>詰める</b></li>${step('確かめる', 'c chk', back('pack', '落ちる'))}</ol></li>${step('受け取る', 'm hu')}</ol></div>`
// 書く人がふつうに書く指定。[指定, 進む・渡す線, 弧で進む線, 戻る矢印]
const run2 = (id, ...steps) => `<div class="relay"><ul class="rl-rows"><li class="rl-who m">人</li><li class="rl-who c">機械</li></ul><ol class="rl-steps">${
  steps.map(([name, cls, more = ''], i) => `<li class="rl-st ${cls}" id="${id}${i}"><svg><use href="#pc"/></svg><b>${name}</b>${more}</li>`).join('')}</ol></div>`
const link = (cls, to, why) => `<span class="${cls}" data-to="${to}">${why}<small>相手の段</small></span>`
const skip = (id, cls, to) => run2(id, ['受付', 'c', link(cls, id + to, '急ぎ')], ['審査', 'm hu'], ['梱包', 'c'], ['発送', 'c'])
const stack = (id, n) => run2(id, ['頼む', 'm hu'], ...['梱包', '送り状', '請求書'].map((name, i) => [name, i ? 'c with' : 'c']),
  ...['検査', '印刷', '送信'].slice(0, n).map((name, i) => [name, i ? 'c with' : 'c']), ['確かめる', 'm hu'])
const cross = `<div class="relay"><ul class="rl-rows"><li class="rl-who m">人</li><li class="rl-who c">機械</li></ul><ol class="rl-steps">${step('頼む', 'm hu').replace('<li', '<li id="u-ask"')}
  <li class="rl-set c"><b>1 件ごとに</b><ol><li class="rl-st c" id="u-pack"><svg><use href="#pc"/></svg><b>詰める</b></li>${step('確かめる', 'c chk', link('rl-back', 'u-ask', '根本から'))}</ol></li>${step('受け取る', 'm hu', link('rl-back', 'u-pack', '傷がある'))}</ol></div>`
const plain = [
  [skip('ga', 'rl-go if', 2), 3, 1, 0], [skip('gb', 'rl-go', 2), 2, 1, 0], [skip('gc', 'rl-go if', 1), 3, 0, 0],
  [run2('gd', ['受付', 'c'], ['梱包', 'c', link('rl-go', 'gd0', 'もう一度')], ['発送', 'c']), 2, 0, 1],
  [stack('ge', 3), 9, 0, 0], [stack('gf', 2), 11, 0, 0], [cross, 2, 0, 2]]
const flowPage2 = tone + [nine, ...flows, again, ...plain.map(p => p[0])].join('') + '</div>'
const flowLook = `
  await document.fonts.ready
  const maps = [...document.querySelectorAll('.relay')], bad = [], rect = el => el.getBoundingClientRect()
  const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1
  for (const [i, map] of maps.entries()) {
    if (!map.classList.contains('rl-on')) continue
    const base = rect(map), name = el => i + '「' + (el.textContent.trim() || el.closest('li').textContent.trim()).slice(0, 8) + '」'
    const words = [...map.querySelectorAll('.rl-drawn,.rl-free,.hu>b')], boxes = [...map.querySelectorAll('.rl-st:not(.hu),.hu>svg,.rl-who>svg')]
    for (const box of map.querySelectorAll('.rl-st:not(.hu,.chk,.if)')) if (getComputedStyle(box).backgroundColor === 'rgba(0, 0, 0, 0)') bad.push(name(box) + ' の塗りが無い')
    for (const [n, box] of boxes.entries()) for (const other of boxes.slice(n + 1)) if (hit(rect(box), rect(other))) bad.push(name(box) + ' と段 ' + name(other))
    for (const [n, word] of words.entries()) {
      const r = rect(word)
      if (r.left < base.left || r.right > base.right + 1 || r.top < base.top || r.bottom > base.bottom + 1) bad.push(name(word) + ' 図の外')
      for (const other of [...words.slice(n + 1), ...boxes]) if (!other.contains(word) && hit(r, rect(other))) bad.push(name(word) + ' と ' + name(other))
      if (word.matches('.rl-back,.rl-go')) continue
      for (const line of map.querySelectorAll('.rl-lines path')) {
        let on = false
        for (let x = r.left + 1; x < r.right; x += 6) for (let y = r.top + 3; y < r.bottom - 2; y += 6) {
          const at = new DOMPoint(x - base.left, y - base.top)
          on ||= line.matches('.rl-line') ? line.isPointInStroke(at) : line.isPointInFill(at)
        }
        if (on) bad.push(name(word) + ' と線')
      }
    }
  }
  // 段・囲みより下に敷いた線の、矢じり（戻る矢印は出る所も）が見えている
  for (const [i, map] of maps.entries()) {
    const under = map.querySelector('.rl-steps')?.previousElementSibling
    if (!under?.matches('.rl-lines')) continue
    map.scrollIntoView({ block: 'center' })
    const base = rect(map)
    for (const path of under.querySelectorAll('.rl-tip,.rl-turn')) {
      const spots = []
      if (path.matches('.rl-tip')) {
        const tip = path.getPointAtLength(0), b = path.getBBox()
        spots.push([tip.x, tip.y], [b.x + b.width / 2, b.y + b.height / 2])
      } else {
        const p = path.getAttribute('d').slice(1, -1).split('L').map(v => v.split(' ').map(Number)), m = (p.length - 1) / 2
        spots.push(p[0], p[m], [0, 1].map(k => (p[m - 1][k] + p[m][k] + p[m + 1][k]) / 3))
      }
      for (const [x, y] of spots) {
        const over = document.elementFromPoint(base.left + x, base.top + y)?.closest('.hu>svg,.rl-st:not(.hu),.rl-set')
        if (over) bad.push(i + ' の線が隠れる「' + over.closest('li').textContent.trim().slice(0, 8) + '」')
      }
    }
  }
  scrollTo(0, 0)
  if (document.documentElement.scrollWidth > innerWidth) bad.push('横にはみ出し')
  for (const [i, map] of maps.entries()) if (map.dataset.rlMiss) bad.push(i + ' の引けない線 ' + map.dataset.rlMiss)`
const flowTest = `<script>window.addEventListener('load', async () => {${flowLook}
  // 真ん中での太さと、山の高さ。戻る段の数が少ない順
  const turns = [...maps[0].querySelectorAll('.rl-turn')].map(arc => {
    const b = arc.getBBox()
    let thick = 0
    for (let y = b.y; y < b.y + b.height; y += .5) if (arc.isPointInFill(new DOMPoint(b.x + b.width / 2, y))) thick += .5
    return [Number(arc.dataset.n), Math.round(b.height), thick]
  }).sort((p, q) => p[0] - q[0])
  const small = [...document.querySelectorAll('.relay small')]
  parent.document.body.dataset.flow = JSON.stringify({ bad, turns, on: maps.map(map => map.classList.contains('rl-on')),
    rings: maps[3].querySelectorAll('.rl-turn').length, trips: [...maps[0].querySelectorAll('.rl-trip')].map(el => { const b = el.getBBox(); return [b.x, b.x + b.width] }), ways: maps[2].querySelectorAll('.rl-on-line .rl-way').length,
    lines: maps.map(map => ['.rl-on-line .rl-way', '.rl-on-back .rl-way', '.rl-on-back .rl-turn'].map(q => map.querySelectorAll(q).length)),
    read: small.filter(el => el.offsetWidth > 30 && el.offsetHeight > 10).length, all: small.length })
})</script>`
withBrowser(null, ({ run }) => {
  const at = (w, page = flowPage2) => JSON.parse(decode(run(`<!doctype html><body><iframe width="${w}" height="800" srcdoc="${escape(page + flowTest)}"></iframe></body>`, ['--window-size=1500,900', '--dump-dom']).match(/data-flow="([^"]+)"/)[1]))
  for (const w of [761, 900, 1040, 1160, 1280]) {
    const got = at(w)
    assert.deepEqual(got.bad, [], w + 'px')
    assert.deepEqual(got.on.slice(1), got.on.slice(1).map(() => true), w + 'px')
    assert.deepEqual(got.lines.slice(4), plain.map(p => p.slice(1)), w + 'px')
    assert.equal(got.rings, 1, w + 'px')
    // 1 → 1、1 → 3、3 → 1
    assert.equal(got.ways, 7, w + 'px')
    if (w < 1280) continue
    assert.equal(got.on[0], true, '10 段と戻る 5 本が幅 1280 に入る')
    // 何度もの行き来: 1 往復より多く、どの 2 本も重ならない
    assert.ok(got.trips.length >= 4 && got.trips.length % 2 === 0, got.trips.length + ' 本')
    for (const [i, [, end]] of got.trips.slice(0, -1).entries()) assert.ok(end <= got.trips[i + 1][0], JSON.stringify(got.trips))
    assert.deepEqual(got.turns.map(t => t[0]), [1, 1, 2, 3, 5])
    for (const [i, turn] of got.turns.slice(2).entries()) for (const part of [1, 2]) assert.ok(turn[part] > got.turns[i + 1][part], JSON.stringify(got.turns))
    assert.equal(got.read, 0)
  }
  const still = flowPage2.replace(/<script>\n\/\* 流れの図[^]*?<\/script>/, '')
  assert.notEqual(still, flowPage2)
  for (const got of [at(400), at(1280, still)]) {
    assert.deepEqual([got.bad, got.on, got.read], [[], got.on.map(() => false), got.all])
  }
  console.log('流れの図: 線の本数と矢じり・戻る矢印の太さと高さ・重なり・縦の並び OK')
})

// 担当をまたぐ枝・囲みの中の行き来・積んだ段へ戻る。どれも線が付き、進む線と戻る矢印が交わらない。
const three = (id, ...steps) => run2(id, ...steps).replace('</ul>', '<li class="rl-who">技術</li></ul>')
const inSet = (id, ...kids) => `<li class="rl-set c"><b>1 件ごとに</b><ol>${kids.map(([name, cls, more = ''], i) => `<li class="rl-st ${cls}" id="${id}${i}"><svg><use href="#pc"/></svg><b>${name}</b>${more}</li>`).join('')}</ol></li>`
const ringed = (id, ...kids) => run2(id, ['頼む', 'm hu'], ['受け取る', 'm hu']).replace(`<li class="rl-st m hu" id="${id}1">`, all => inSet(id + 'k', ...kids) + all)
const farBack = (to, why) => link('rl-back far', to, why)
// [名前, 指定, 進む・渡す線, 戻る矢印, 囲みの中の進む線・両向きの線, 往復の矢印]
const forms = [
  ['1 → 違う行の 2 つ → 1', three('fa', ['問い合わせ', 'm hu'], ['受付', 'c hu', link('rl-back', 'fa0', '情報が足りない')], ['回答の下書き', 'c'], ['原因の調査', 'with'], ['返答', 'c hu'], ['確かめる', 'm hu', farBack('fa1', '解決しない')]), 6, 2, 0, 0],
  ['分かれた後から、分かれる前へ戻る', three('fb', ['送る', 'm hu'], ['受付', 'c'], ['調査', ''], ['再現', 'with'], ['返答', 'c', link('rl-back', 'fb1', '解決しない')]), 5, 1, 0, 0],
  ['行き先を書いて分ける', three('fc', ['問い合わせ', 'm hu'], ['受付', 'c', link('rl-go', 'fc2', '下書き') + link('rl-go', 'fc3', '調査')], ['下書き', 'c'], ['調査', 'with', link('rl-go', 'fc4', '返答')], ['返答', 'c']), 5, 0, 0, 0],
  ['3 つの行へ分かれて集まる', three('fd', ['頼む', 'm hu'], ['梱包', 'c'], ['検査', 'with'], ['連絡', 'm hu with'], ['受け取る', 'm hu', link('rl-back', 'fd0', '違う')]), 6, 1, 0, 0],
  ['違う行の 2 つから、同じ行の 2 つへ', three('fe', ['頼む', 'm hu'], ['梱包', 'c'], ['検査', 'with'], ['詰める', 'c'], ['記録', 'with'], ['受け取る', 'm hu']), 6, 0, 0, 0],
  ['積んだ上の段へ戻る', run2('ff', ['頼む', 'm hu'], ['梱包', 'c'], ['送り状', 'c with'], ['検査', 'c', link('rl-back', 'ff1', '違う')], ['受け取る', 'm hu']), 5, 1, 0, 0],
  ['積んだ真ん中の段へ戻る', run2('fj', ['頼む', 'm hu'], ['梱包', 'c'], ['送り状', 'c with'], ['請求書', 'c with'], ['検査', 'c', link('rl-back', 'fj2', '違う')], ['受け取る', 'm hu']), 7, 1, 0, 0],
  ['囲みの中の、隣との行き来', ringed('fg', ['調べる', 'c'], ['聞く', 'c', link('rl-ask', 'fgk0', '足りない時だけ')]), 2, 0, 1, 0],
  ['囲みの中の、何度もの行き来', ringed('fh', ['調べる', 'c'], ['聞く', 'c', link('rl-ask many', 'fhk0', '決まるまで何度も')], ['書く', 'c', farBack('fhk0', '落ちる')]), 2, 1, 1, 2],
  ['囲みの中の、離れた段・ある時だけの行き来', ringed('fi', ['調べる', 'c'], ['書く', 'c'], ['見る', 'c chk', link('rl-ask if', 'fik0', '足りない時だけ')]), 2, 0, 3, 0]]
const formTest = `<script>window.addEventListener('load', async () => {${flowLook}
  const all = (map, q) => [...map.querySelectorAll(q)]
  // 戻る矢印の、端から端までの真ん中の線が、進む線に当たった所
  const crossed = map => all(map, '.rl-turn').reduce((sum, arc) => {
    const p = arc.getAttribute('d').slice(1, -1).split('L').map(v => v.split(' ').map(Number)), m = (p.length - 1) / 2
    const mid = [...p.slice(0, m - 1).map((a, i) => [0, 1].map(k => (a[k] + p[p.length - 1 - i][k]) / 2)), p[m]]
    return sum + all(map, '.rl-on-line .rl-line').filter(line => mid.some(([x, y]) => line.isPointInStroke(new DOMPoint(x, y)))).length
  }, 0)
  // 囲みの中の行き来の言葉は、囲みの中で、題・段に重ならない
  for (const [i, map] of maps.entries()) for (const word of all(map, '.rl-set .rl-ask.rl-drawn')) {
    const r = rect(word), box = rect(word.closest('.rl-set'))
    if (r.left < box.left || r.right > box.right || r.bottom > box.bottom || hit(r, rect(map.querySelector('.rl-set>b')))) bad.push(i + ' の囲みの言葉')
  }
  parent.document.body.dataset.form = JSON.stringify({ bad, on: maps.map(map => map.classList.contains('rl-on')), crossed: maps.map(crossed),
    lines: maps.map(map => ['.rl-on-line .rl-way', '.rl-turn', '.rl-lines>.rl-way', '.rl-trip'].map(q => all(map, q).length)),
    far: maps.flatMap(map => all(map, '.far').map(el => getComputedStyle(el, '::after').content)),
    by: [...document.querySelectorAll('.rl-by')].map(el => [getComputedStyle(el).display !== 'none', el.offsetWidth > 20]) })
})</script>`
withBrowser(null, ({ run }) => {
  const named = `<div class="relay"><ul class="rl-rows"><li class="rl-who m">申請者</li><li class="rl-who c">課長</li></ul><ol class="rl-steps">${
    [['申請', 'm hu'], ['承認', 'c hu']].map(([name, cls]) => step(name, cls).replace('<b>', `<small class="rl-by">${name === '申請' ? '申請者' : '課長'}</small><b>`)).join('')}</ol></div>`
  const page = tone + forms.map(form => form[1]).join('') + named + '</div>'
  const at = w => JSON.parse(decode(run(`<!doctype html><body><iframe width="${w}" height="800" srcdoc="${escape(page + formTest)}"></iframe></body>`, ['--window-size=1500,900', '--dump-dom']).match(/data-form="([^"]+)"/)[1]))
  for (const w of [900, 1280]) {
    const got = at(w)
    assert.deepEqual([got.bad, got.on.includes(false)], [[], false], w + 'px')
    for (const [i, [name, , ...count]] of forms.entries()) {
      assert.deepEqual(got.lines[i], count, w + 'px ' + name)
      // 積んだ段の横を通る時だけは、下（上）の段の線と 1 度交わる
      assert.equal(got.crossed[i], name === '積んだ真ん中の段へ戻る' ? 1 : 0, w + 'px ' + name)
    }
    assert.deepEqual(got.far, ['"3 つ手前まで戻る"', '"2 つ手前まで戻る"'])
    // 担当の名前は、横の図では画面から消えて読み上げに残り、縦の並びでは見える
    assert.deepEqual(got.by, [[true, false], [true, false]])
  }
  const small = at(400)
  assert.deepEqual([small.bad, small.on.includes(true), small.far], [[], false, ['none', 'none']])
  assert.deepEqual(small.by, [[true, true], [true, true]])
  console.log('流れの図: 担当をまたぐ枝・囲みの中の行き来・積んだ段へ戻る・担当の名前 OK')
})

// 札の置き場所: 積んだ段どうしの戻る札は自分の線の上かすぐ隣、囲みの中の行き来の言葉は矢印のすぐ下。どれも、別の線・段に載らない。
const piled = (id, to, why) => run2(id, ['注文', 'm hu'], ['受付', 'c'], ['梱包', 'c'], ['送り状', 'c with'], ['請求書', 'c with', link('rl-back', id + to, why)], ['出荷前の確認', 'c'], ['受け取り', 'm hu'])
const beside = (id, a, b, c) => ringed(id, ['読む', 'c', a], ['調べる', 'c', b], ['書く', 'c', c])
// [指定, 札, 札の線, 線からの離れの上限（0 = 線に載る）, 別の線にかかってよい端の幅]
const cardForms = [
  ...[[2, '金額の違い', 0], [2, '金額と送り先の住所が違う時は', 0], [3, '金額の違い', 14], [3, '金額と送り先の住所が違う時は', 14]].map(([to, why, far], i) =>
    [piled('ha' + i, to, why), '.rl-back', to === 2 ? '.rl-on-ask .rl-way' : '.rl-on-ask .rl-turn', far]),
  ...['迷う時', '足りない時だけ聞き直す'].map((why, i) => [beside('hb' + i, link('rl-go if', `hb${i}k2`, '簡単な時'), link('rl-ask', `hb${i}k0`, why), ''), '.rl-ask', '.rl-lines>.rl-way:has(.rl-tip~.rl-tip)', 10]),
  [beside('hc', '', link('rl-ask many', 'hck0', '決まるまで何度も'), farBack('hck0', '落ちる')), '.rl-ask', '.rl-lines>.rl-trip', 10],
  // 弧の上の札が、同じ段から出る太い弧を隠す時は、折り返して避ける
  [run2('hd', ['注文受付', 'c'], ['採寸', 'c'], ['型紙の確認', 'c'], ['試着', 'm hu'], ['縫い合わせ', 'c'], ['検品', 'c', link('rl-back', 'hd4', '縫い目がずれる') + farBack('hd1', '寸法の違い')],
    ['仕上げ', 'c', link('rl-back', 'hd4', '仕上げで見つかる')], ['出荷', 'c', link('rl-back', 'hd4', '店からの返品')], ['受け取り', 'm hu']), '.rl-back', '.rl-turn[data-n="1"]', 14, 20],
  // 札が丸の角の空きに在るだけなら、点検は鳴らない
  [run2('he', ['受付', 'c'], ['確認', 'c hu'], ['判断', 'c hu'], ['承認', 'm hu', link('rl-go', 'he4', '理由')], ['記録する', 'm', link('rl-back', 'he5', '理由')], ['発送する', 'm']), '.rl-go', '.rl-on-line .rl-m', 14]]
const cardTest = `<script>window.addEventListener('load', async () => {
  await document.fonts.ready
  const forms = ${JSON.stringify(cardForms.map(form => form.slice(1)))}, rect = el => el.getBoundingClientRect(), got = []
  const gap = (a, b) => Math.max(a.left - b.right, b.left - a.right, a.top - b.bottom, b.top - a.bottom)
  const round = (a, b) => Math.hypot(...[[b.left + b.width / 2, a.left, a.right], [b.top + b.height / 2, a.top, a.bottom]].map(([v, low, high]) => v - Math.min(Math.max(v, low), high))) < b.width / 2 - 1
  for (const [i, map] of [...document.querySelectorAll('.relay')].entries()) {
    const [mark, line, far, edge = 3] = forms[i], card = rect(map.querySelector(mark)), base = rect(map), own = [...map.querySelectorAll(line)].sort((p, q) => gap(card, rect(p)) - gap(card, rect(q)))[0], bad = []
    const on = path => {
      for (let x = card.left + edge; x < card.right - edge; x += 3) for (let y = card.top + 3; y < card.bottom - 2; y += 3) {
        const at = new DOMPoint(x - base.left, y - base.top)
        if (path.matches('.rl-line') ? path.isPointInStroke(at) : path.isPointInFill(at)) return true
      }
    }
    const set = map.querySelector('.rl-set')
    if (set) for (const word of set.querySelectorAll('.rl-drawn')) if (rect(word).bottom > rect(set).bottom - 6) bad.push('囲みの下にはみ出す')
    if (!map.classList.contains('rl-on')) { if (i < 7 || innerWidth > 1200) got.push([i, '縦の並び']); continue }
    if (far ? gap(card, rect(own)) > far : ![...own.querySelectorAll('path')].some(on)) bad.push('自分の線から離れた')
    for (const box of map.querySelectorAll('.rl-st:not(.hu),.hu>svg,.rl-set>b')) if (box.matches('svg') ? round(card, rect(box)) : gap(card, rect(box)) < -1) bad.push('段に載る ' + box.textContent.trim())
    if ([...map.querySelectorAll('.rl-lines path')].some(path => !own.contains(path) && on(path))) bad.push('別の線に載る')
    if (map.dataset.rlMiss) bad.push(map.dataset.rlMiss)
    if (bad.length) got.push([i, ...bad])
  }
  parent.document.body.dataset.card = JSON.stringify(got)
})</script>`
withBrowser(null, ({ run }) => {
  const page = tone + cardForms.map(form => form[0]).join('') + '</div>'
  for (const w of [800, 900, 1280]) {
    const got = run(`<!doctype html><body><iframe width="${w}" height="800" srcdoc="${escape(page + cardTest)}"></iframe></body>`, ['--window-size=1500,900', '--dump-dom']).match(/data-card="([^"]+)"/)[1]
    assert.deepEqual(JSON.parse(decode(got)), [], w + 'px')
  }
  console.log('流れの図: 積んだ段へ戻る札と、囲みの中の行き来の言葉が、自分の線のそばに在る OK')
})

// 引けないつながりは印に残り、撮影の点検が ✕ で数える。縦の並びでも、相手の書き間違いは残る。
const lostPage = tone + run2('la', ['受付', 'c', link('rl-back', 'la0', '自分')], ['梱包', 'c', link('rl-back', 'lb0', '別の図')], ['発送', 'c', link('rl-go', 'zz', '無い')]) +
  run2('lb', ['受付', 'c'], ['発送', 'c']).replace('</ol>', link('rl-ask', 'lb0', '段の外') + '</ol>') +
  ringed('lc', ['詰める', 'c'], ['見る', 'c', link('rl-back', 'lcs', '囲みへ')]).replace('<li class="rl-set c">', '<li class="rl-set c" id="lcs">') + '</div></body></html>'
const lostDir = fs.mkdtempSync(path.join(tmpdir(), 'zukai-lost-'))
try {
  const page = path.join(lostDir, 'lost.html')
  fs.writeFileSync(page, lostPage)
  for (const w of ['1280', '400']) {
    const res = spawnSync(process.execPath, [path.join(root, 'scripts/snap.mjs'), page, '--out', lostDir, '--widths', w], { encoding: 'utf8' })
    assert.equal(res.status, 1, w + 'px')
    assert.match(res.stdout, /✕ 引けない線 5 件/, w + 'px')
    for (const why of ['「受付」　自分自身を指す', '「梱包」　#lb0 がこの図に無い', '「発送」　#zz がこの図に無い', '段の外に書いた印', '囲みと、その中の段']) assert.ok(res.stdout.includes(why), w + 'px ' + why)
  }
  // 指定が正しくても、線が画面に出なければ ✕。出ていれば鳴らない
  const right = tone + run2('ld', ['受付', 'c'], ['梱包', 'c'], ['発送', 'c']) + '</div></body></html>'
  const stacked = tone + piled('le', 2, '金額の違い') + '</div></body></html>'
  for (const [name, html, want] of [['right', right, '✓ 引けない線 0 件'], ['gone', right.replace('</style>', '.rl-lines path{display:none}</style>'), '✕ 引けない線 5 件'],
    // 札が自分の線に載るのは鳴らない。別の線・段の上へずらすと鳴る
    ['card right', stacked, '✓ 引けない線 0 件'], ['card on line', stacked.replace('</style>', '.rl-back.rl-drawn{margin:82px 0 0 70px}</style>'), '札「金額の違い」　別の線に載る'],
    ['card on step', stacked.replace('</style>', '.rl-back.rl-drawn{margin:82px 0 0 -50px}</style>'), '札「金額の違い」　段に載る']]) {
    fs.writeFileSync(page, html)
    const res = spawnSync(process.execPath, [path.join(root, 'scripts/snap.mjs'), page, '--out', lostDir, '--widths', '1280'], { encoding: 'utf8' })
    assert.ok(res.stdout.includes(want), name + res.stdout)
    if (name.startsWith('card on')) assert.match(res.stdout, /✕ 引けない線 1 件/, name + res.stdout)
    if (name === 'gone') for (const why of ['「受付」から「梱包」　線が付かない', '「発送」　どの線も触れていない']) assert.ok(res.stdout.includes(why), why)
  }
  console.log('流れの図: 引けない線を撮影の点検が知らせる OK')
} finally { fs.rmSync(lostDir, { recursive: true, force: true }) }

// 横に入りきらない・大きい言葉が入らない時は縦の並び。図の幅だけが変わっても引き直す。端の段の中身は図の幅に収まる。
const crowd = run2('na', ...Array.from({ length: 9 }, (_, i) => ['名前の長い段' + i, 'c']))
const noRoom = run2('nb', ...Array.from({ length: 7 }, () => ['手作業', 'm hu'])).replace('</ol>', '<li class="rl-free m">手が空く</li></ol>')
const pocket = '<div class="peek" tabindex="0" role="group"><b>中身を見る</b><div class="pk-in"><ul><li>品名と数</li></ul></div></div>'
const fold = run2('nc', ['受付', 'c', pocket], ['梱包', 'c', pocket], ['発送', 'c', pocket])
const fitTest = `<script>window.addEventListener('load', async () => {
  await document.fonts.ready
  const maps = [...document.querySelectorAll('.relay')], on = () => maps.map(map => map.classList.contains('rl-on')), wait = () => new Promise(done => setTimeout(done, 200)), last = maps[2]
  const first = on(), box = last.getBoundingClientRect(), bad = []
  for (const peek of last.querySelectorAll('.peek')) {
    peek.focus({ preventScroll: true })
    const r = peek.lastElementChild.getBoundingClientRect()
    if (r.left < box.left || r.right > box.right) bad.push([r.left - box.left, box.right - r.right].map(Math.round))
    peek.blur()
  }
  const span = () => { const all = [...last.querySelectorAll('.rl-st')].map(el => el.getBoundingClientRect()); return Math.round(all.at(-1).right - all[0].left) }
  const wide = span()
  // 窓の幅はそのままで、図を入れた箱だけを狭くする
  last.parentElement.style.width = '700px'
  await wait()
  parent.document.body.dataset.fit = JSON.stringify({ first, bad, wide, slim: span(), limit: last.clientWidth, out: last.scrollWidth > last.clientWidth + 1 })
})</script>`
withBrowser(null, ({ run }) => {
  const page = tone + crowd + noRoom + `<div>${fold}</div></div>`
  const got = JSON.parse(decode(run(`<!doctype html><body><iframe width="900" height="800" srcdoc="${escape(page + fitTest)}"></iframe></body>`, ['--window-size=1500,900', '--dump-dom']).match(/data-fit="([^"]+)"/)[1]))
  assert.deepEqual(got.first, [false, false, true], '入らない図は縦の並び')
  assert.deepEqual(got.bad, [], '中身の箱が図の外')
  assert.ok(got.wide > 700 && got.slim < 700 && !got.out, JSON.stringify(got))
  console.log('流れの図: 入らない時の縦の並び・端の段の中身・幅が変わった時の引き直し OK')
})

// 中身を見る: 閉じている間は見えず、押すと出る。流れの図の端の段でも画面の中で、矢印や札の上に出る。
const inside = '<div class="peek" tabindex="0" role="group"><b>中身を見る</b><div class="pk-in"><ul><li>品名と数</li><li>届け先</li><li>使う予算</li></ul></div></div>'
const peekPage = tone + ['量る', '粉をふるう', '飾る'].reduce((html, name) => html.replace(`<b>${name}</b>`, `<b>${name}</b>${inside}`), nine) +
  `<div class="two"><div class="panel">${inside}</div><div class="panel">梱包</div></div><div style="text-align:right">${inside.replace('"peek"', '"peek left"')}</div>
  <div class="peek open" role="group"><b>梱包の中身</b><div class="pk-in">緩衝材</div></div></div>`
const peekTest = `<script>window.addEventListener('load', async () => {
  await document.fonts.ready
  const bad = []
  for (const [i, el] of [...document.querySelectorAll('.peek[tabindex]')].entries()) {
    const box = el.lastElementChild
    el.scrollIntoView({ block: 'center' })
    if (box.offsetWidth > 1) bad.push(i + ' 閉じていない')
    // 押すと来るのと同じ。どこかを押すと離れる
    el.focus({ preventScroll: true })
    const r = box.getBoundingClientRect()
    if (r.width < 200 || r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) bad.push(i + ' 画面の外 ' + [r.left, r.right, r.top, r.bottom].map(Math.round))
    for (const x of [.05, .3, .5, .7, .95]) for (const y of [.1, .5, .9])
      if (!box.contains(document.elementFromPoint(r.left + r.width * x, r.top + r.height * y))) bad.push(i + ' 隠れている')
    el.blur()
    if (box.offsetWidth > 1) bad.push(i + ' 閉じない')
  }
  const open = document.querySelector('.peek.open').lastElementChild
  if (open.offsetHeight < 20) bad.push('初めから出ていない')
  parent.document.body.dataset.peek = [...new Set(bad)].join('、') || 'ok'
})</script>`
withBrowser(null, ({ run }) => {
  const at = (w, page) => run(`<!doctype html><body><iframe width="${w}" height="800" srcdoc="${escape(page + peekTest)}"></iframe></body>`, ['--window-size=1500,900', '--dump-dom']).match(/data-peek="([^"]+)"/)?.[1]
  // 流れの図が横に並ぶ幅、縦に戻る幅、スマホ
  for (const w of [1280, 900, 400]) assert.equal(at(w, peekPage), 'ok', w + 'px')
  // script が無くても押すと出る
  assert.equal(at(1280, peekPage.replace(/<script>[^]*?<\/script>/g, '')), 'ok')
  // 右の端で左へ広げ忘れると、点検が知らせる
  const forgot = page => run(page + '</body></html>', ['--window-size=1280,900', '--dump-dom'], '#zukai-check').includes(' の中身（.left で左へ広げる・外すで直す）</li>')
  assert.deepEqual([forgot(peekPage), forgot(peekPage.replace('"peek left"', '"peek"'))], [false, true])
  console.log('中身を見る: 開閉・収まり・矢印の上 OK')
})

// 減った数: 絵の厚みは前後の数の比のまま。後の数字がいちばん大きく、どの幅でも横にはみ出さない。
const lessPart = read(path.join(root, 'references/parts/z-less.md')).split('```html\n').at(-1).split('```')[0]
const lessPage = tone + [[90, 30], [84, 36], [100, 80], [1200, 300]].map(([a, b]) => lessPart
  .replace('--from:90;--to:30', `--from:${a};--to:${b}`).replace('<b>90</b>', `<b>${a}</b>`).replace('<b>30</b>', `<b>${b}</b>`)).join('') + '</div>'
const lessTest = `<script>window.addEventListener('load', async () => {
  await document.fonts.ready
  const size = el => parseFloat(getComputedStyle(el).fontSize)
  parent.document.body.dataset.less = JSON.stringify({ wide: document.documentElement.scrollWidth > innerWidth, rows: [...document.querySelectorAll('.z-less')].map(el => {
    const [was, now] = [...el.querySelectorAll('.zl-art>i')].map(i => i.getBoundingClientRect().height)
    const big = el.querySelector('.zl-big>b'), style = getComputedStyle(el), r = big.getBoundingClientRect()
    return { off: Math.abs(now / was - style.getPropertyValue('--to') / style.getPropertyValue('--from')), big: size(big), was: size(el.querySelector('.zl-n b')), out: r.right > innerWidth }
  }) })
})</script>`
withBrowser(null, ({ run }) => {
  for (const [w, least] of [[1280, 240], [900, 140], [400, 140]]) {
    const got = JSON.parse(decode(run(`<!doctype html><body><iframe width="${w}" height="800" srcdoc="${escape(lessPage + lessTest)}"></iframe></body>`, ['--window-size=1500,900', '--dump-dom']).match(/data-less="([^"]+)"/)[1]))
    assert.equal(got.wide, false, w + 'px')
    assert.equal(got.rows.length, 4)
    for (const row of got.rows) assert.ok(row.off < .01 && !row.out && row.big >= least && row.big > row.was * 2.5, w + 'px ' + JSON.stringify(row))
  }
  console.log('減った数: 厚みの比・数字の大きさ・収まり OK')
})

// 山場: 全幅の面の上で、ほかの部品の字が読める（明暗の差 4.5 以上）。段や札の塗りが面に消えない。
const sample = name => read(path.join(root, 'references/parts', name + '.md')).split('```html\n').slice(1).map(block => block.split('```')[0])
const peakPage = tone.replace('<body><div class="band">', '<body><section class="band peak"><div class="in"><h2>結論</h2>') +
  [...flows, lessPart, sample('two')[0], sample('steps')[0], sample('hb')[0], sample('cmp')[0], '<p class="note">注<span class="tag">札</span></p>'].join('') + '</div></section>'
const peakTest = `<script>window.addEventListener('load', async () => {
  await document.fonts.ready
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  const rgba = color => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = color; pen.fillRect(0, 0, 1, 1); const d = pen.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255] }
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3]))
  const light = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
  const gap = (a, b) => { const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x); return (hi + .05) / (lo + .05) }
  const ground = el => { const all = []; for (let p = el; p; p = p.parentElement) all.unshift(rgba(getComputedStyle(p).backgroundColor)); return all.reduce((b, a) => over(a, b), [255, 255, 255]) }
  const face = document.querySelector('.band.peak'), bad = []
  let seen = 0
  for (const el of face.querySelectorAll('*')) {
    // 地がグラデーションの物（ボタン）は、この測り方では測れない
    if (el.closest('svg') || el.offsetWidth < 2 || getComputedStyle(el).backgroundImage !== 'none' || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue
    seen++
    const ratio = gap(over(rgba(getComputedStyle(el).color), ground(el)), ground(el))
    if (ratio < 4.5) bad.push(el.className + '「' + el.textContent.trim().slice(0, 8) + '」' + ratio.toFixed(2))
  }
  for (const el of face.querySelectorAll('.relay .rl-st.c:not(.hu,.chk,.if)')) if (gap(ground(el), ground(face)) < 1.5) bad.push('面に消える段「' + el.textContent.trim().slice(0, 8) + '」')
  const r = face.getBoundingClientRect()
  parent.document.body.dataset.peak = JSON.stringify({ bad, seen, full: r.left <= 0 && r.right >= document.documentElement.clientWidth, wide: document.documentElement.scrollWidth > innerWidth })
})</script>`
withBrowser(null, ({ run }) => {
  for (const theme of ['light', 'dark']) for (const w of [1280, 400]) {
    const page = peakPage.replace('<html', `<html data-theme="${theme}"`)
    const got = JSON.parse(decode(run(`<!doctype html><body style="margin:0"><iframe width="${w}" height="800" style="border:0" srcdoc="${escape(page + peakTest)}"></iframe></body>`, ['--window-size=1500,900', '--dump-dom']).match(/data-peak="([^"]+)"/)[1]))
    assert.deepEqual([got.bad, got.full, got.wide], [[], true, false], theme + ' ' + w + 'px')
    assert.ok(got.seen > 40, '測った字 ' + got.seen)
  }
  console.log('山場: 全幅・字の明暗の差・段が面に消えない OK')
})

// 前後の小さい絵: .key の 1 つは全幅で大きく、印が無ければ同じ幅。絵は空でなく、横にはみ出さない。
const bfsKey = sample('bfs')[0]
const defs = read(base).match(/<svg width="0"[^>]*>[\s\S]*?<\/defs>\s*<\/svg>/)[0]
const bfsPage = tone + defs + bfsKey + bfsKey.replace(' class="key"', '') + '</div>'
const bfsTest = `<script>window.addEventListener('load', async () => {
  await document.fonts.ready
  const size = el => parseFloat(getComputedStyle(el).fontSize)
  parent.document.body.dataset.bfs = JSON.stringify({ wide: document.documentElement.scrollWidth > innerWidth, lists: [...document.querySelectorAll('.bfs')].map(list =>
    [...list.children].map(li => ({ w: Math.round(li.getBoundingClientRect().width), art: Math.round(li.querySelector('svg').getBoundingClientRect().width),
      drawn: li.querySelector('svg').getBBox().width, fits: [...li.querySelectorAll('p')].every(p => { const r = document.createRange(); r.selectNodeContents(p); return r.getBoundingClientRect().right <= li.getBoundingClientRect().right - 8 }), now: size(li.querySelector('.now')), was: size(li.querySelector('.was')) }))) })
})</script>`
withBrowser(null, ({ run }) => {
  const at = (w, page = bfsPage) => JSON.parse(decode(run(`<!doctype html><body><iframe width="${w}" height="800" srcdoc="${escape(page + bfsTest)}"></iframe></body>`, ['--window-size=1500,900', '--dump-dom']).match(/data-bfs="([^"]+)"/)[1]))
  for (const w of [1280, 900, 400]) {
    const { wide, lists: [keyed, plain] } = at(w)
    assert.equal(wide, false, w + 'px')
    for (const item of [...keyed, ...plain]) assert.ok(item.drawn > item.art * .8 && item.now > item.was, w + 'px 空の絵か、後の文が小さい ' + JSON.stringify(item))
    assert.equal(new Set(plain.map(i => i.w)).size, 1, w + 'px 印なしは同じ幅')
    const [key, ...rest] = keyed
    assert.equal(new Set(rest.map(i => i.w)).size, 1, w + 'px')
    assert.ok(key.now > rest[0].now, w + 'px 注目の後の文が大きい')
    if (w > 760) assert.ok(key.w > rest[0].w * 2.5 && key.art > rest[0].art * 2, w + 'px ' + JSON.stringify([key, rest[0]]))
  }
  // 切れ目の無い file 名も、箱の中で折り返す
  const long = at(1280, bfsPage.replace('3 通り作って比べる', 'config/very_long_example_settings.php は AI が書く')).lists[0]
  assert.ok(long.every(i => i.fits), 'file 名が箱からはみ出す')
  // 名前を間違えた絵は空になる
  assert.ok(at(1280, bfsPage.replace('#bf-compare', '#bf-conpare')).lists[0].some(i => !i.drawn))
  console.log('前後の小さい絵: 注目の大きさ・同じ幅・空の絵なし・収まり OK')
})

// 左右でそろう対比: 同じ段は左右で同じ高さ・同じ位置。前に無い所・消えた所は空き。変わる段だけ大きく、横にはみ出さない。札は字や矢印に載らない。
const mirrors = sample('mirror')
const mirrorPage = tone + defs + mirrors.join('') + mirrors[0].replace(' class="add"', '').replace('<li><svg><use href="#book"', '<li class="add"><svg><use href="#book"') +
  // 横を抜ける道が、点線の空きをまたぐ形: 空きが後・前・終わり
  [['受付', '切手|10 円以下は AI のみ', '+消印', '+仕分け', '配達'], ['受付', '+計量', '+切手|10,000 通は別の便', '+配達', '受け取り'], ['受付', '+計量', '切手|急ぎでなければ翌朝の便', '配達'], ['受付', '切手|急がない分は翌朝', '-控え']].map(steps =>
    '<div class="mirror"><ol>' + steps.map(step => { const [name, other] = step.replace(/^[+-]/, '').split('|'); return `<li${{ '+': ' class="add"', '-': ' class="del"' }[step[0]] ?? ''}><b>${name}</b>${other ? `<em>重い時</em><em class="else">${other}</em>` : ''}</li>` }).join('') + '</ol></div>').join('') + '</div>'
const mirrorTest = `<script>window.addEventListener('load', async () => {
  await document.fonts.ready
  const rect = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom } }
  const hit = (a, b) => a.x < b.r - 1 && b.x < a.r - 1 && a.y < b.b - 1 && b.y < a.b - 1
  const text = el => { const r = document.createRange(); r.selectNodeContents(el); return rect(r) }
  const lane = el => { const s = getComputedStyle(el, '::before'), top = rect(el).y + parseFloat(s.top); return { y: top, b: top + parseFloat(s.height), x: rect(el).x + parseFloat(s.left), head: s.clipPath.split(',').length > 4 } }
  parent.document.body.dataset.mirror = JSON.stringify({ wide: document.documentElement.scrollWidth > innerWidth, all: [...document.querySelectorAll('.mirror')].map(box => ({
    spoken: getComputedStyle(box.querySelector('ol, ul')).display !== 'none' && box.querySelector('.mr-view')?.getAttribute('aria-hidden') === 'true',
    ids: box.querySelectorAll('.mr-view [id]').length,
    panes: [...box.querySelectorAll('.mr-pane')].map(pane => ({ x: rect(pane).x, words: pane.textContent, rows: [...pane.querySelectorAll('.mr-row')].map(row => {
      const card = row.querySelector('.mr-box'), tag = row.querySelector('.mr-tag'), next = row.nextElementSibling, by = row.querySelector('.mr-by')
      return { ...rect(row), gap: !!row.querySelector('.mr-gap'), hit: row.matches('.mr-hit'), arrow: getComputedStyle(row, '::after').content !== 'none', head: getComputedStyle(row, '::after').clipPath.split(',').length > 4, by: !!by, lane: [...row.querySelectorAll('.mr-by, .mr-pass')].map(lane)[0], stop: !!by && getComputedStyle(by.firstChild, '::before').content !== 'none',
        whole: [...row.querySelectorAll('.mr-w')].every(el => { const r = document.createRange(); r.selectNodeContents(el); return r.getClientRects().length === 1 && text(el).x >= rect(by.firstChild).x && text(el).r <= rect(by.firstChild).r }), tag: tag && rect(tag), inside: !by || rect(by.firstChild).x > rect(row.firstChild).r && rect(by.firstChild).r <= rect(row).r + 1, down: rect(row).x + parseFloat(getComputedStyle(row, '::after').left), terms: [...row.querySelectorAll('.mr-w')].map(el => el.textContent),
        end: row.closest('.mr-scr') && card?.querySelector('b') ? Math.round(rect(card.querySelector('b')).r - rect(pane).x) : 0, size: card?.querySelector('b') ? parseFloat(getComputedStyle(card.querySelector('b')).fontSize) : 0, yellow: !!card && [card, ...card.querySelectorAll('*')].some(el => getComputedStyle(el).backgroundColor === 'rgb(255, 230, 0)'),
        fits: !card || [...card.querySelectorAll('small, b, .mr-if span')].every(el => text(el).r <= rect(card).r && text(el).x >= rect(card).x),
        clash: !!tag && [...card.querySelectorAll('small, b, .mr-if span')].some(el => hit(rect(tag), rect(el))) } }) })) })) })
})</script>`
withBrowser(null, ({ run }) => {
  const at = (w, page = mirrorPage) => JSON.parse(decode(run(`<!doctype html><body><iframe width="${w}" height="800" srcdoc="${escape(page + mirrorTest)}"></iframe></body>`, ['--window-size=1500,900', '--dump-dom']).match(/data-mirror="([^"]+)"/)[1]))
  for (const w of [1280, 900, 700, 400]) {
    const { wide, all } = at(w)
    assert.equal(wide, false, w + 'px')
    for (const [i, { spoken, ids, panes: [was, now] }] of all.entries()) {
      const where = w + 'px ' + (i + 1) + ' つ目 '
      assert.ok(spoken && !ids, where + '読み上げ')
      assert.ok(now.x > was.x, where + '左右に並ばない')
      assert.equal(was.rows.length, now.rows.length)
      for (const [k, a] of was.rows.entries()) {
        const b = now.rows[k], row = where + (k + 1) + ' 行 '
        assert.ok(Math.abs(a.y - b.y) < 1 && Math.abs(a.b - b.b) < 1, row + '左右の高さがずれる')
        assert.equal(a.hit, b.hit)
        if (w > 760) assert.ok(Math.abs(a.end - b.end) < 2, row + '画面の値の右端がずれる')
        assert.ok(!a.yellow && (b.yellow === (b.hit && !b.gap)), row + '黄は これから の変わる所だけ')
        for (const side of [a, b]) {
          assert.ok(side.fits, row + '字が箱からはみ出す')
          assert.ok(!side.clash, row + '札が字に載る')
          if (side.hit && side.size) assert.ok(side.size > Math.max(...was.rows.filter(r => !r.hit).map(r => r.size)), row + '変わる段が大きくない')
        }
      }
    }
    const kinds = i => all[i].panes.map(p => p.rows.map(r => r.gap ? '空' : r.by ? '枝' : r.arrow ? (r.head ? '↓' : '｜') : '・').join(''))
    assert.deepEqual(kinds(0), ['↓｜空・', '↓↓枝・'])
    assert.deepEqual(kinds(2), ['・・・空・', '・・空・・'])
    // 前だけの字は これから に、後だけの字は 今 に出ない
    assert.ok(!all[1].panes[0].words.includes('（水）') && all[1].panes[1].words.includes('5月20日（水）'))
    assert.ok(!all[3].panes[0].words.includes('60 件') && !all[3].panes[1].words.includes('20 件'))
    // 最後に足す段の空きへは、矢印を引かない
    assert.ok(!all[4].panes[0].rows.at(-2).arrow && all[4].panes[1].rows.at(-2).arrow, w + 'px 端の空き')
    // 横を抜ける道は、前に在る段の下から次に在る段の上まで切れずに続き、頭は最後に 1 つ。後に段が無ければ札で終わる
    for (const { panes } of all) for (const { rows } of panes) for (const [k, row] of rows.entries()) {
      assert.ok(row.whole, w + 'px 数字や短い語が割れる ' + row.terms)
      assert.ok(row.inside, w + 'px 抜け道の札が箱に重なる')
      // 前の段から来る矢印（本筋と抜け道）に、追加・削除の札が載らない
      const before = rows[k - 1], after = rows[k - 1]?.lane?.head ? [before.lane.x] : []
      if (row.tag && before) for (const x of [...(before.arrow ? [before.down] : []), ...after])
        assert.ok(row.tag.y >= row.y - 1 || row.tag.x >= x + 18 || row.tag.r <= x, w + 'px 札が矢印に載る')
      if (!row.by) continue
      const from = rows.slice(0, k).findLastIndex(r => !r.gap), to = rows.findIndex((r, i) => i > k && !r.gap)
      const way = rows.slice(from + 1, to < 0 ? k + 1 : to).map(r => r.lane)
      assert.ok(way.every(Boolean) && Math.abs(way[0].y - rows[from].b) < 2, w + 'px 道の始まり')
      for (const [i, part] of way.entries()) assert.ok(Math.abs(part.x - way[0].x) < 1 && (!i || part.y <= way[i - 1].b + 1), w + 'px 道が途中で切れる')
      assert.deepEqual(way.map(part => part.head), way.map((_, i) => to > 0 && i === way.length - 1), w + 'px 道の頭')
      assert.equal(row.stop, to < 0)
      if (to > 0) assert.ok(Math.abs(way.at(-1).b - rows[to].y) < 2, w + 'px 道が次の段に届かない')
    }
    assert.deepEqual(all.slice(5).map(m => m.panes[0].rows.map(r => r.lane ? '道' : r.gap ? '空' : '・').join('')), ['・道道道・', '・空空空・', '・道道・', '・道・'])
    assert.deepEqual(all[5].panes[0].rows[1].terms, ['10', 'AI'])
    assert.deepEqual(all[6].panes[1].rows[2].terms, ['10,000'])
  }
  console.log('左右でそろう対比: 同じ行・空き・黄は変わる所だけ・札と矢印 OK')
})

// 表の注目の 1 行: 印の無い表は前の CSS と同じ見た目。印の在る表は、ほかの行が薄く（地との差 4.5 以上）、注目の行が濃く大きい。
const tables = [sample('mx')[0], sample('cmp')[0], sample('dt')[0]].join('')
const keyed = (sample('mx')[1] + sample('cmp')[0].replace('class="cr"', 'class="cr tb-key"') + sample('cmp')[0].replace('class="cr df"', 'class="cr df tb-key"') +
  '<p class="tb-say">502 が増える</p>' + sample('dt')[0].replace('<tr class="ins">', '<tr class="ins tb-key">') +
  '<table class="mx"><tbody><tr class="tb-key"><th>案 A</th><td><span class="delta"><s>0</s><i>→</i><b>1</b></span></td><td><span class="op a">追加</span><span class="op d">削除</span></td><td><span class="dots"><i class="f"></i><i></i></span></td></tr><tr><th>案 B</th><td>同じ</td><td>同じ</td><td>同じ</td></tr></tbody></table>')
const tbTest = `<script>window.addEventListener('load', async () => {
  await document.fonts.ready
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  const rgba = color => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = color; pen.fillRect(0, 0, 1, 1); const d = pen.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255] }
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3]))
  const light = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
  const gap = el => {
    const all = []
    for (let p = el; p; p = p.parentElement) all.unshift(rgba(getComputedStyle(p).backgroundColor))
    const ground = all.reduce((b, a) => over(a, b), [255, 255, 255])
    const [hi, lo] = [light(over(rgba(getComputedStyle(el).color), ground)), light(ground)].sort((x, y) => y - x)
    return (hi + .05) / (lo + .05)
  }
  const cells = row => [...row.children].filter(el => el.textContent.trim() && !el.matches('.hit'))
  const size = el => parseFloat(getComputedStyle(el).fontSize)
  const plain = [...document.querySelectorAll('#plain *')].map(el => { const s = getComputedStyle(el), r = el.getBoundingClientRect()
    return [s.color, s.backgroundColor, s.fontSize, s.fontWeight, s.boxShadow, s.padding, s.margin, Math.round(r.width), Math.round(r.height)].join() })
  const bad = []
  for (const table of document.querySelectorAll('#keyed :is(table,.cmp)')) {
    const rows = [...table.querySelectorAll('tbody tr, :scope>.cr')], key = rows.find(r => r.matches('.tb-key'))
    const others = rows.filter(r => r !== key).flatMap(cells), mine = cells(key)
    const say = (table.closest('.scroll') || table).previousElementSibling
    for (const el of others) if (gap(el) < 4.5 || size(el) >= size(mine[0]) || getComputedStyle(el).fontWeight !== '400') bad.push('ほか「' + el.textContent.trim() + '」' + gap(el).toFixed(1))
    // 山場では、注目の行が白い地に反転する
    for (const el of mine) if (gap(el) < 4.5 || getComputedStyle(el).fontWeight !== '700') bad.push('注目「' + el.textContent.trim() + '」' + gap(el).toFixed(1))
    const dim = others[0].closest('.peak') ? null : Math.max(...others.map(gap))
    if (dim && Math.min(...mine.map(gap)) <= dim) bad.push('注目が濃くない')
    if (others[0].closest('.peak') && getComputedStyle(mine[0]).backgroundColor !== 'rgb(255, 255, 255)') bad.push('山場で反転しない')
    if (say?.matches('.tb-say') && size(say) <= size(mine[0])) bad.push('結論が小さい')
    if (key.matches('.cr') && mine.some(el => getComputedStyle(el).boxShadow !== 'none')) bad.push('注目の行に片側の帯')
    // 行の中の小さい部品（前 → 後・札・点数）も、行の地の上で読める
    const ground = el => rgba(getComputedStyle(el.closest('td,th,.cr>*')).backgroundColor), far = (color, el) => { const [hi, lo] = [light(over(rgba(color), ground(el))), light(ground(el))].sort((x, y) => y - x); return (hi + .05) / (lo + .05) }
    for (const el of key.querySelectorAll('.delta :is(s,i),.op')) if (gap(el) < 4.5) bad.push('注目の行の「' + el.textContent + '」' + gap(el).toFixed(1))
    for (const el of key.querySelectorAll('.dots i')) if (far(getComputedStyle(el).borderColor, el) < 3) bad.push('注目の行の点数')
    for (const el of key.querySelectorAll('.op.a')) if (el.closest('.peak') && far(getComputedStyle(el).backgroundColor, el) < 3) bad.push('注目の行の札の形')
    for (const ok of key.querySelectorAll('.ok')) if (getComputedStyle(ok).backgroundColor === getComputedStyle(ok.closest('td,.cr>*')).backgroundColor) bad.push('印が行の地に消える')
  }
  parent.document.body.dataset.tb = JSON.stringify({ plain, bad, says: document.querySelectorAll('#keyed .tb-say').length, wide: document.documentElement.scrollWidth > innerWidth })
})</script>`
withBrowser(null, ({ run }) => {
  const css = read(base)
  // .tb-say と .tb-key の行を抜いた CSS ＝ 足す前の見た目
  const without = css.replace(/^.*\.tb-(say|key).*\n/gm, '')
  assert.ok(without.length < css.length - 500)
  const at = (w, theme, style, cls) => {
    const page = (style.split('<body>')[0] + `<body><section class="band ${cls}"><div class="in"><div id="plain">${tables}</div><div id="keyed">${keyed}</div></div></section>`).replace('<html', `<html data-theme="${theme}"`)
    return JSON.parse(decode(run(`<!doctype html><body><iframe width="${w}" height="800" srcdoc="${escape(page + tbTest)}"></iframe></body>`, ['--window-size=1500,900', '--dump-dom']).match(/data-tb="([^"]+)"/)[1]))
  }
  for (const [w, theme, cls] of [[1280, 'light', ''], [400, 'dark', ''], [1280, 'light', 'peak'], [400, 'dark', 'peak']]) {
    const got = at(w, theme, css, cls)
    assert.deepEqual([got.bad, got.wide], [[], false], `${w} ${theme} ${cls}`)
    assert.equal(got.says, 2)
    assert.ok(got.plain.length > 60)
    assert.equal(new Set(got.plain).size > 5, true)
    if (w === 1280 && !cls) assert.deepEqual(got.plain, at(w, theme, without, cls).plain, '印の無い表が変わった')
  }
  console.log('表の結論と注目の 1 行: 印の無い表は同じ・薄い行も読める・注目が濃く大きい OK')
})

// 撮影の画像は、区切りの下の端まで写る（続きの画像との間に写らない所を作らない）。
const shots = fs.mkdtempSync(path.join(tmpdir(), 'zukai-tile-'))
try {
  const page = path.join(shots, 'red.html')
  fs.writeFileSync(page, '<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0"><div style="height:1200px;background:#f00"></div></body></html>')
  execFileSync(process.execPath, [path.join(root, 'scripts/snap.mjs'), page, '--out', shots, '--widths', '400', '--tile', '600'])
  for (const k of [1, 2]) assert.deepEqual(leftPixel(path.join(shots, `red-400-${k}.png`), 599), [255, 0, 0], k + ' 枚目の下の端')
  console.log('撮影の区切りの下の端 OK')

  // 同じ頁を撮り直すと全部「前と同じ」。高さを変えずに 1 か所直すと、その区切りだけ「変わった」
  const take = (out, since) => execFileSync(process.execPath, [path.join(root, 'scripts/snap.mjs'), page, '--out', path.join(shots, out),
    '--widths', '400', '--tile', '600', '--since', since], { encoding: 'utf8' })
  assert.match(take('again', shots), /変わった 0 枚・前と同じ 2 枚・無くなった 0 枚/)
  fs.writeFileSync(page, read(page).replace('</body>', '<div style="margin:-300px 0 0 100px;width:20px;height:20px;background:#00f"></div></body>'))
  assert.match(take('fixed', path.join(shots, 'again')), /変わった 1 枚・前と同じ 1 枚[^]*変わった（見る）\n  .*red-400-2\.png\n前と同じ/)
  console.log('撮り直しの比較 OK')
} finally { fs.rmSync(shots, { recursive: true, force: true }) }

// PNG の y 行目の左端の色。左端の画素は、どの行の絞り込みでも左の値を使わない。
function leftPixel(file, y) {
  const png = fs.readFileSync(file), data = []
  let at = 8, row, size
  while (at < png.length) {
    const n = png.readUInt32BE(at), type = png.toString('ascii', at + 4, at + 8), body = png.subarray(at + 8, at + 8 + n)
    if (type === 'IHDR') { size = body[9] === 6 ? 4 : 3; row = body.readUInt32BE(0) * size + 1 }
    if (type === 'IDAT') data.push(body)
    at += n + 12
  }
  const raw = zlib.inflateSync(Buffer.concat(data)), px = [0, 0, 0]
  for (let i = 0; i <= y; i++) {
    const filter = raw[i * row]
    px.forEach((up, c) => {
      // Sub=1・Up=2・Average=3・Paeth=4。左端では左と左上が 0
      const add = filter === 2 || filter === 4 ? up : filter === 3 ? up >> 1 : 0
      px[c] = (raw[i * row + 1 + c] + add) & 255
    })
  }
  return px
}

// 済んだ後の対比の空きの言い方と、schema つき・空白入りの表名の線
const done = read(base).split('<header')[0].replace(/〈[^〉]+〉/g, '例') + `<main>
<div class="mirror" data-was="今まで" data-now="今" role="group" aria-label="項目が入れ替わった"><ul><li class="del"><b>FAX 番号</b></li><li class="add"><b>メール</b></li></ul></div>
<div class="erd" role="group" aria-label="表のつながり">
<div><div class="tb"><div class="th">注文<small>dbo.orders</small></div><div class="cl k">番号<code>id</code></div></div></div>
<div><div class="tb"><div class="th">明細<small>order items</small></div><div class="cl k">番号<code>id</code></div><div class="cl" data-to="dbo.orders">注文<code>order_id</code></div></div></div>
<div><div class="tb"><div class="th">出荷<small>shipments</small></div><div class="cl" data-to="order items.id">明細<code>item_id</code></div></div></div>
</div></main></body></html>`
withBrowser(null, ({ run }) => {
  const dom = run(done, ['--window-size=1280,900', '--dump-dom'])
  assert.deepEqual(Array.from(dom.matchAll(/class="mr-gap"><i[^>]*>[^<]*<\/i><span[^>]*>([^<]*)</g), m => m[1]).sort(), ['なくした', '無かった'])
  assert.doesNotMatch(dom, /data-rl-miss="/)
  assert.equal(dom.match(/class="cl erd-drawn"/g)?.length, 2)
  console.log('済んだ対比の空きと、schema つきの表の線 OK')
})
