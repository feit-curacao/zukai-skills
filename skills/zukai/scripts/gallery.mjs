import { withPicker } from './palettes.mjs'
import path from 'node:path'
import { cli, create, escape, read, root } from './common.mjs'
import { template } from './page.mjs'
import { symbols } from './assets.mjs'
import { patterns } from './zsettings.mjs'

const strip = text => text.replace(/〈([^〈〉]*)〉/g, '$1')
const clean = text => strip(text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*|`/g, ''))
function example(html) {
  if (html.includes('<section')) html = html.replace(/\sid="[^"]*"/g, '')
  return strip(html).replace(/<(\/?)section\b/g, '<$1div').replace(/<(\/?)h2>/g, '<$1h3>')
}
function marks(body) {
  const rows = []
  for (const line of body.split('\n')) {
    if (!line.startsWith('|')) continue
    const [, , cell, meaning] = line.split('|')
    let tag = cell?.match(/`(<[^`]+>)`/)?.[1]
    if (!tag || !meaning) continue
    const open = tag.match(/^<(\w+)[^>]*>$/)
    if (open) tag += `<span>例</span></${open[1]}>`
    rows.push(`<div class="chk">${tag}<span>${escape(clean(meaning.trim()))}</span></div>`)
  }
  return rows.length ? `<div class="checks">${rows.join('')}</div>` : ''
}


// 一覧と絵の検索はブラウザー内で完結。スクリプトが無効なら全件表示する。
const filter = `<script>
(() => {
  const box = document.querySelector('#find-part')
  const links = [...document.querySelectorAll('nav.nav a')]
  const rows = links.map(a => [a, document.getElementById(a.hash.slice(1))])
  const icons = [...document.querySelectorAll('.icons > div')]
  const normalize = s => s.normalize('NFKC').toLowerCase()
  function update() {
    const words = normalize(box.value.trim()).split(/\\s+/)
    const matches = text => words.every(q => normalize(text).includes(q))
    let visible = 0
    for (const icon of icons) {
      icon.hidden = !matches('絵 アイコン ' + icon.textContent)
      if (!icon.hidden) visible++
    }
    let total = 0
    for (const [a, section] of rows) {
      const isIcons = section.id === 'icons'
      const hit = isIcons ? visible > 0 : matches(section.textContent)
      a.hidden = section.hidden = !hit
      if (hit && !isIcons) total++
    }
    document.querySelector('#found').textContent = total + visible
      ? '図・型 ' + total + ' 件　絵 ' + visible + ' 件' : '該当なし。別の言葉で検索してください。'
  }
  box.parentElement.hidden = false
  box.addEventListener('input', update)
  update()
})()
</script>`

export function gallery(out, opts = {}) {
  const { source, names, brand, icons, dir } = template(out, opts)
  const head = source.split('<header')[0]
    .replace(/<title>.*?<\/title>/, '<title>図解の部品見本</title>')
    .replace(/<meta name="claude:search".*?>/, '<meta name="claude:search" content="図解の部品見本。動くフロー、比較表や差分、絵を画面の幅に合わせて確認できます。">')
    .replace(/PICTURE 〈.*/, 'PICTURE An interactive flow followed by examples of each component')
    .replace('</style>', `.gx{margin-top:var(--gap-fig)}
.find-parts:not([hidden]){display:flex;flex-wrap:wrap;align-items:center;gap:var(--gap-note);margin-top:var(--gap-fig)}
.find-parts input{font:inherit;padding:9px 14px;border:1px solid var(--wire);border-radius:10px;color:var(--ink);background:var(--bg);width:min(100%,340px)}
.icons>div[hidden]{display:none}
@media print{.find-parts:not([hidden]){display:none}}
</style>`)
  const bands = []
  for (const [file, group] of [['parts.md', '基本の部品'], ['parts-dev.md', '開発の説明に使う部品'], ['parts-data.md', '数値と検証の部品'], ['parts-screen.md', '画面と検証の部品']]) {
    const parts = read(path.join(root, 'references', file)).split(/^## (.+)$/m)
    for (let i = 1; i < parts.length; i += 2) {
      const title = escape(parts[i].trim())
      const body = parts[i + 1]
      const blocks = Array.from(body.matchAll(/```html\n([\s\S]*?)```/g), m => `<div class="gx">${example(m[1])}</div>`)
      if (title === '最初の大きな図') blocks.unshift(strip(source.match(/<figure class="loop">[\s\S]*?<\/figure>/)[0]))
      const html = blocks.join('') || marks(body)
      if (!html) continue
      const lead = clean(body.split('```')[0].split('\n').map(l => l.trim()).find(l => l && !/^[|<（-]/.test(l)) || '')
      const note = lead ? `<p class="note">${escape(lead.length > 90 ? lead.slice(0, 88) + '…' : lead)}</p>` : ''
      const badge = opts.new === file ? `<span class="badge">${escape(opts.date || '')} 追加</span> ` : ''
      const content = `${badge}<span class="tag">${group}</span><h2>${title}</h2>${note}${html}`
      const band = { id: 'p' + (bands.length + 1), title, content }
      if (html.includes('class="pipe focus anim"')) bands.unshift(band)
      else bands.push(band)
    }
  }
  const count = bands.length
  const custom = opts.standard ? [] : [...patterns(dir)]
  if (custom.length) {
    const rows = custom.map(([name, p]) => `<div class="chk"><b>${escape(name)}</b><span>${escape(p.lead)}</span><span class="tag">${p.kind}</span></div>`)
    bands.push({ id: 'patterns', title: '保存した型', content: `<h2>保存した図の型を使う</h2><div class="checks">${rows.join('')}</div>` })
  }
  const cells = symbols(head).map(({ id, box, label }) => {
    const tag = icons.has(id) ? `<span class="tag">${icons.get(id).kind}</span>` : ''
    return `<div><svg viewBox="${box}" aria-hidden="true"><use href="#${id}"/></svg><code class="p">#${id}</code><span>${escape(label)}</span>${tag}</div>`
  })
  bands.push({ id: 'icons', title: '絵の一覧', content: `<span class="tag">絵</span><h2>${cells.length} 種類の絵から選ぶ</h2>
    <p class="note">使い方は &lt;use href="#名前"/&gt;。新しい絵は個人か案件の棚に SVG で保存できます。</p>
    <div class="icons" role="group" aria-label="絵の見本">${cells.join('')}</div>` })
  const bar = ['自分の側', '相手', '変更点', '気をつける'].map((v, i) => `<div class="sw-${'cmyk'[i]}">${v}<b>${names[i]}</b></div>`)
  return withPicker(`${head}<header class="band"><div class="in">${brand}<div class="top"><div>
<h1>図解の部品見本</h1><p class="lead">${count} 種類の図と部品。使いたいものを選べます</p>
<p class="meta">図中の名称・数値は架空の例です。</p></div>
<div class="bar" aria-label="色の見方">${bar.join('')}</div></div>
<div class="find-parts" hidden><input id="find-part" type="search" aria-label="図と絵を検索" placeholder="図と絵を検索　例：通知、目標、API"><span class="note" role="status" id="found"></span></div>
</div></header>
<nav class="nav" aria-label="部品へ移動">${bands.map(b => `<a href="#${b.id}">${b.title}</a>`).join('')}</nav>
${bands.map(b => `<section class="band" id="${b.id}"><div class="in">${b.content}</div></section>`).join('\n')}
<footer class="band"><div class="in foot"><p>気になる図があれば、見出しの名前を添えて「この図で説明して」と頼めます。</p></div></footer>
${filter}
</body>
</html>
`)
}
cli(import.meta.url, ['settings', 'palette', 'new', 'date'], ['standard'], ([out], opts) => create(out, gallery(out, opts)))
