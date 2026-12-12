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

export function gallery(out, opts = {}) {
  const { source, names, brand, icons, dir } = template(out, opts)
  const head = source.split('<header')[0]
    .replace(/<title>.*?<\/title>/, '<title>図解の部品見本</title>')
    .replace(/<meta name="claude:search".*?>/, '<meta name="claude:search" content="図解の部品見本。動くフロー、比較表や差分、絵を画面の幅に合わせて確認できます。">')
    .replace(/PICTURE 〈.*/, 'PICTURE An interactive flow followed by examples of each component')
    .replace('</style>', '.gx{margin-top:var(--gap-fig)}\n</style>')
  const bands = []
  for (const [file, group] of [['parts.md', '基本の部品'], ['parts-dev.md', '開発の説明に使う部品']]) {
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
    <div class="icons" role="img" aria-label="絵の見本">${cells.join('')}</div>` })
  const bar = ['自分の側', '相手', '変更点', '気をつける'].map((v, i) => `<div class="sw-${'cmyk'[i]}">${v}<b>${names[i]}</b></div>`)
  return `${head}<header class="band"><div class="in">${brand}<div class="top"><div>
<h1>図解の部品見本</h1><p class="lead">${count} 種類の図と部品。使いたいものを選べます</p>
<p class="meta">図中の名称・数値は架空の例です。</p></div>
<div class="bar" aria-label="色の見方">${bar.join('')}</div></div></div></header>
<nav class="nav" aria-label="部品へ移動">${bands.map(b => `<a href="#${b.id}">${b.title}</a>`).join('')}</nav>
${bands.map(b => `<section class="band" id="${b.id}"><div class="in">${b.content}</div></section>`).join('\n')}
<footer class="band"><div class="in foot"><p>気になる図があれば、見出しの名前を添えて「この図で説明して」と頼めます。</p></div></footer>
</body>
</html>
`
}
cli(import.meta.url, ['settings', 'new', 'date'], ['standard'], ([out], opts) => create(out, gallery(out, opts)))
