import fs from 'node:fs'
import path from 'node:path'
import { cli, base, create, decode, escape, expand, read } from './common.mjs'
import { files, scopes, settings } from './zsettings.mjs'

export function mime(data) {
  if (data.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png'
  if (data.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpeg'
  if (data.toString('latin1', 0, 4) === 'RIFF' && data.toString('latin1', 8, 12) === 'WEBP') return 'webp'
}
function image(file, alt, logo = false) {
  const data = fs.readFileSync(expand(file))
  const format = mime(data) || (logo && /<svg\b/i.test(data.toString()) && 'svg+xml')
  if (!format) throw Error('PNG / JPEG / WebP を指定してください（ロゴのみ SVG も可）')
  return `<img${logo ? ' class="logo"' : ''} src="data:image/${format};base64,${data.toString('base64')}" alt="${escape(alt)}">`
}
export const logo = (file, alt) => image(file, alt || path.parse(file).name, true)
export function shot(file, alt, rect) {
  if (!alt?.trim()) throw Error('画像の代替文を指定してください')
  let pin = ''
  if (rect !== undefined) {
    const fields = rect.split(',')
    const [x, y, w, h] = fields.map(Number)
    if (fields.length !== 4 || fields.some(v => !/^\d+(?:\.\d+)?$/.test(v.trim())) ||
        !w || !h || x + w > 100 || y + h > 100)
      throw Error('枠の左,上,幅,高さを画像に収まる百分率で指定してください')
    pin = `<span class="z-pin" aria-hidden="true" style="--x:${x}%;--ypos:${y}%;--w:${w}%;--h:${h}%"><b>1</b></span>`
  }
  return `<div class="z-shot">${image(file, alt)}${pin}</div>`
}
function evidence(file, opts) {
  const keys = ['case', 'alt', 'expected', 'actual', 'status']
  if (keys.some(key => !opts[key]?.trim())) throw Error('ケース、代替文、期待、実際、判定は省略できません')
  const [id, expected, actual, status] = [opts.case, opts.expected, opts.actual, opts.status].map(escape)
  return `<figure class="evidence"><figcaption><b>${id}</b><strong>${status}</strong>` +
    `<span>期待　${expected}</span><span>実際　${actual}</span></figcaption>${image(file, opts.alt)}</figure>`
}

// 棚には内容を確認した静的な SVG だけを置く。
function symbol(file) {
  const svg = read(file).replace(/<!--[\s\S]*?-->/g, '').match(/<svg\b([^>]*)>([\s\S]*)<\/svg>/i)
  if (!svg || /<\s*(script|foreignObject|style|image|iframe|object|embed|animate\w*|set)\b|\son\w+\s*=|href\s*=\s*(?!["']#)|url\(\s*(?!#)/i.test(svg[0]))
    throw Error('静的な SVG を指定してください ' + file)
  const [, attrs, body] = svg
  const id = path.parse(file).name.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase()
  if (!id) throw Error('絵のファイル名は半角英数字とハイフンで指定してください ' + file)
  const width = attrs.match(/width=["']([\d.]+)/)?.[1] || 24
  const height = attrs.match(/height=["']([\d.]+)/)?.[1] || 24
  const box = attrs.match(/viewBox=["']([^"']+)["']/)?.[1] || `0 0 ${width} ${height}`
  const label = decode(body.match(/<title>([\s\S]*?)<\/title>/)?.[1].trim() || '')
  const inner = body.replace(/<title>[\s\S]*?<\/title>/g, '').trim()
  const html = `<symbol id="${id}" viewBox="${escape(box)}" data-label="${escape(label)}">${inner}</symbol>`
  return { id, box, label, html }
}
export function shelf(conf) {
  const folders = scopes(conf.dir).map(([kind, folder]) => [kind, path.join(folder, 'icons')])
  for (const folder of conf.icons) folders.push(['設定・プリセット', folder])
  const icons = new Map()
  for (const [kind, folder] of folders) {
    for (const file of files(folder, '.svg')) {
      const icon = symbol(file)
      icons.set(icon.id, { ...icon, kind })
    }
  }
  return icons
}
export function apply(source, icons) {
  if (!icons.size) return source
  if (!source.includes('<defs>')) throw Error('絵の束がありません')
  return source.replace(/<defs>[\s\S]*?<\/defs>/, defs => {
    for (const [id, icon] of icons) {
      const re = new RegExp('<symbol id="' + id + '"[^>]*>[\\s\\S]*?</symbol>')
      defs = re.test(defs) ? defs.replace(re, () => icon.html) : defs.replace('</defs>', () => icon.html + '\n</defs>')
    }
    return defs
  })
}
export function symbols(source) {
  return Array.from(source.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)"[^>]*>/g), ([tag, id, box]) =>
    ({ id, box, label: decode(tag.match(/data-label="([^"]*)"/)?.[1] || '') }))
    // bf- は「前後の小さい絵」の組。1 つ置いて使う絵ではないので、棚の一覧に出さない
    .filter(s => !s.id.startsWith('bf-'))
}
function preview(file, out) {
  const icon = symbol(file)
  const head = apply(read(base).split('<header')[0], new Map([[icon.id, icon]]))
    .replace(/<title>.*?<\/title>/, '<title>絵の見本</title>').replace(/〈[^〉]*〉/g, '絵の大きさと色を確認する')
  const use = `<use href="#${icon.id}"/>`
  const sample = (w, color, label) => `<div style="color:var(--${color});display:grid;justify-items:center">
    <svg width="${w}" height="${w}" viewBox="${escape(icon.box)}" aria-hidden="true">${use}</svg><span class="note">${label}</span></div>`
  const sizes = [24, 40, 56, 120].map(w => sample(w, 'ink', w + 'px')).join('')
  const colors = ['ink', 'c', 'm', 'sub'].map(c => sample(56, c, c)).join('')
  const boxes = ['', 'c', 'm'].map(c => `<span class="nd ${c}"><svg class="ic">${use}</svg>${escape(icon.label || icon.id)}</span>`).join('')
  const row = 'display:flex;gap:32px;align-items:end;flex-wrap:wrap;margin-top:24px'
  create(out, `${head}<header class="band"><div class="in"><h1>#${icon.id}</h1>
    <div style="${row}">${sizes}</div><div style="${row}">${colors}</div>
    <div style="${row}">${boxes}</div></div></header></body></html>\n`)
}

cli(import.meta.url, ['settings', 'page', 'rect', 'alt', 'case', 'expected', 'actual', 'status'], [], ([cmd, file, ...rest], opts) => {
  if (cmd === 'logo') return console.log(logo(file, opts.alt))
  if (cmd === 'shot') return console.log(shot(file, opts.alt, opts.rect))
  if (cmd === 'evidence') return console.log(evidence(file, opts))
  if (cmd === 'preview') return preview(file, rest[0])
  if (cmd === 'icons') {
    for (const item of [file, ...rest].map(expand)) {
      const paths = fs.statSync(item).isDirectory() ? files(item, '.svg') : [item]
      for (const f of paths) console.log(symbol(f).html)
    }
    return
  }
  const icons = shelf(settings(file || opts.page || 'page.html', opts.settings))
  if (cmd === 'apply') {
    const before = read(file)
    const after = apply(before, icons)
    if (after !== before) fs.writeFileSync(file, after)
    return console.log('棚の絵', icons.size)
  }
  if (cmd !== 'list') throw Error('list / apply / logo / shot / evidence / preview / icons')
  for (const { id, label } of symbols(apply(read(base), icons))) {
    console.log(`#${id}\t${icons.get(id)?.kind || '標準'}\t${label}`)
  }
})
