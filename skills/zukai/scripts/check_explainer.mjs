import { cli, decode, read } from './common.mjs'
import { settings } from './zsettings.mjs'
import { mime } from './assets.mjs'

const graphics = new Set(`z-change z-chain z-bars z-shot z-pair z-steps z-proof z-findings seq two three four panel grid4 six cards fstrip papers paper sched
  flow bins hb enc cau tiles vs tline steps files sq loop swrow
  mbox out checks ask scroll
  cmp tcmp flip zm pipe arch lanes chl diff tree ring cause shot win
  evidence sheet stm dec mx er trace dt qry run stage time gantt choose quad gloss icons
  z-impact z-route z-times z-portion z-goal z-trend z-funnel z-results`.split(/\s+/))
const voids = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '))
const blocks = new Set('note lead warn done chk cap step best sc meta'.split(' '))

function checkImage(attrs, fail) {
  if (!attrs.alt?.trim()) fail('画像の代替文が無い')
  const match = attrs.src?.match(/^data:image\/(png|jpeg|webp|svg\+xml);base64,([A-Za-z0-9+/]+=*)$/)
  if (!match) return fail('画像を data URI で埋め込む')
  const [, format, payload] = match
  const data = Buffer.from(payload, 'base64')
  if (data.toString('base64') !== payload || (format === 'svg+xml' ? !/<svg\b/i.test(data.toString()) : mime(data) !== format))
    fail('画像の形式とデータが一致しない')
}

// zukai の明示的な閉じタグを持つ HTML 用。スクリプト内の文字列や引用符内の > をタグとして扱わない。
export function inspect(src, opts = {}, stop = []) {
  const errors = [], warnings = [], sections = [], stack = [], refs = []
  const ids = new Set(), meta = new Map()
  let visible = 0
  let title = '', line = 1, text = '', pos = 0
  const tokens = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<\/?([\w:-]+)(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi
  for (const m of src.matchAll(tokens)) {
    const [raw, skip, name] = m
    const part = src.slice(pos, m.index)
    const folded = stack.some(s => s.folded) && !stack.some(s => s.tag === 'summary')
    if (!stack.some(s => s.tag === 'svg')) {
      const chunk = decode(part).replace(/\s+/g, '')
      text += chunk
      if (!folded) visible += [...chunk].length
    }
    line += part.split('\n').length - 1
    const at = line
    line += raw.split('\n').length - 1
    pos = m.index + raw.length
    if (skip || !name) continue
    const tag = name.toLowerCase()
    const fail = msg => errors.push(`${at} 行　${msg}`)
    if (raw.startsWith('</')) {
      const item = stack.pop()
      if (item?.tag !== tag) {
        fail(`</${tag}> が不一致　直前のタグは ${item?.tag || 'なし'}`)
        continue
      }
      const body = text.slice(item.start)
      if (tag === 'title' && !stack.some(s => s.tag === 'svg')) title = body
      if (item.block && body.length > (opts.long ?? 90) && !stack.some(s => s.block))
        warnings.push(`${item.at} 行　長い文（${body.length} 字）`)
      if (tag === 'h2' && item.section) item.section.title = body
      if (item.section?.atTag === item) {
        item.section.size = body.length
        item.section.visible = visible - item.initial
        if (item.brief && item.section.visible > 80)
          warnings.push(item.at + ' 行　初期表示を短く（' + item.section.visible + ' 字）')
      }
      continue
    }
    const attrs = Object.create(null)
    for (const a of raw.matchAll(/\s+([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))
      attrs[a[1].toLowerCase()] = decode(a[2] ?? a[3] ?? a[4])
    if (tag === 'meta') meta.set(attrs.name, attrs.content)
    if (tag === 'img') checkImage(attrs, fail)
    if (attrs.id) {
      if (ids.has(attrs.id)) fail('id が重複 #' + attrs.id)
      ids.add(attrs.id)
    }
    for (const key of ['href', 'xlink:href']) {
      if (attrs[key]?.startsWith('#') && attrs[key].length > 1) refs.push([attrs[key].slice(1), at])
    }
    for (const hit of raw.matchAll(/url\(#([^)]+)\)/g)) refs.push([hit[1], at])
    const svg = stack.find(s => s.tag === 'svg')
    if (svg && tag === 'text' && !svg.labelled) {
      warnings.push(svg.at + ' 行　図に aria-label を付ける')
      svg.labelled = true
    }
    if (!svg && tag !== 'svg' && /(?:^|;)\s*(margin|padding|gap|row-gap|column-gap)[\w-]*\s*:/.test(attrs.style))
      warnings.push(at + ' 行　style で足した余白を確認')
    const classes = (attrs.class || '').split(/\s+/)
    const item = { tag, at, start: text.length, section: stack.at(-1)?.section,
      block: /^(p|li|figcaption|td|th|dd|dt)$/.test(tag) || classes.some(c => blocks.has(c)),
      labelled: attrs['aria-label'] || attrs['aria-hidden'] === 'true' }
    item.folded = tag === 'details' && !Object.hasOwn(attrs, 'open') && !/\sopen\s*>/i.test(raw)
    item.brief = classes.includes('z-case')
    item.initial = visible
    if (tag === 'section' || tag === 'header' || item.brief) {
      item.section = { at, atTag: item, title: tag === 'header' ? '（ページの頭）' : '（見出しなし）', size: 0 }
      sections.push(item.section)
    }
    if (item.section && !folded && (classes.some(c => graphics.has(c)) || tag === 'table' || tag === 'img' ||
        (tag === 'svg' && attrs['aria-hidden'] !== 'true'))) item.section.graphic = true
    if (!voids.has(tag) && !raw.endsWith('/>')) stack.push(item)
  }
  for (const item of stack) errors.push(`${item.at} 行　<${item.tag}> が閉じていない`)
  for (const [id, at] of refs) if (!ids.has(id)) errors.push(`${at} 行　参照先が無い #${id}`)
  if (!title) errors.push('<title> が無い')
  if (!meta.get('viewport')) errors.push('viewport が無い')
  if (!meta.get('claude:search')?.trim() || meta.get('claude:search').length > 600) errors.push('claude:search は 1〜600 字')
  if (/<animate|@keyframes|animation\s*:/.test(src) && !src.includes('prefers-reduced-motion'))
    errors.push('動きを軽減する指定が無い')
  if (/〈[^〉\n]*〉/.test(src)) errors.push('ひな形の未記入箇所が残っている')
  const words = [...stop]
  for (const [i, row] of src.split('\n').entries()) {
    if (words.some(w => row.includes(w))) errors.push((i + 1) + ' 行　設定の止める言葉を含む')
    if (/password\s*[=:]|(?:pwd|user id|data source)\s*=|パスワード\s*[:：=]/i.test(row))
      errors.push((i + 1) + ' 行　パスワード・接続文字列らしきもの')
  }
  for (const s of sections) {
    delete s.atTag
    if (s.title.startsWith('（')) continue
    if (!s.graphic) warnings.push(s.at + ' 行　区切りに図が無い')
    if (s.size > (opts.dense ?? 300)) warnings.push(s.at + ' 行　文字が多い区切り')
    if (/(について|の説明|の概要|の詳細|まとめ|一覧)$/.test(s.title)) warnings.push(s.at + ' 行　見出しを結論にする')
  }
  return { errors, warnings, sections }
}

cli(import.meta.url, ['settings', 'long', 'dense'], [], ([file], opts) => {
  const { errors, warnings, sections } = inspect(read(file), opts, settings(file, opts.settings).stop)
  for (const s of sections) console.log(s.visible, '字（全体', s.size, '字）', s.graphic ? '図あり' : '図なし', s.title)
  for (const warning of warnings) console.log('△', warning)
  for (const error of errors) console.error('✕', error)
  console.log('問題', errors.length, '件　見直し', warnings.length, '件')
  if (errors.length) process.exitCode = 1
})
