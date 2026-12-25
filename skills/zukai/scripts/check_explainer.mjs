import { cli, decode, read } from './common.mjs'
import { settings } from './zsettings.mjs'
import { mime } from './assets.mjs'

const graphics = new Set(`z-change z-chain z-bars z-shot z-pair z-steps z-proof z-findings seq phase call two three four panel grid4 six cards fstrip papers paper sched mvmap
  flow bins hb enc cau tiles vs tline steps files sq loop swrow
  mbox out checks ask scroll
  cmp tcmp flip zm pipe arch lanes chl diff tree ring cause shot win
  evidence sheet stm dec mx er trace dt qry run stage time gantt choose quad gloss icons
  z-impact z-route z-times z-portion z-goal z-trend z-funnel z-results
  relay z-less mirror erd`.split(/\s+/))
const voids = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '))
// 前と後を言う見出し・札。「今のまま」「今回」などは当てない
const when = /^(今|いま|前|後|あと|現在|現状|従来|変更前|変更後|直す前|直した後|変えた後|案の形|(直した|変えた|案の)(あと|後)|before|after)(?:の形)?(?=$|[\s:：・（(、／\/—-])/i
// 選択肢の比べを言う言葉。在れば「今（変えない）」と「案 A（勧める）」は片側だけの太い枠でよい
const choosing = /案\s*[A-ZＡ-Ｚ0-9０-９①-⑨]|[A-ZＡ-Ｚ]\s*案|勧め|おすすめ|推奨/
// 中に「?」を置くと、吹き出しが切れる・押し先が重なる
const nohint = ['stage', 'paper', 'call', 'tb', 'win', 'fnc', 'diff', 'mbox']
const rows = new Set(['two', 'three', 'four'])
// 流れの図の行の色。段は同じ色の行に入る
const rowTone = classes => ['c', 'm'].find(c => classes.includes(c)) || ''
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

// 流れの図 1 つ分。必ず引けないつながり、行の無い段、絵で見分けられない行の段
function checkRelay(relay, ids, errors, warnings) {
  const { rows, steps, marks } = relay
  for (const { to, from, at } of marks) {
    const target = relay.ids.get(to)
    const why = !to || !ids.has(to) ? '' : !from?.step ? '段の外に書いた印' : !target ? '別の図か、図の外' : target === from ? '自分自身' : !target.step || target.set?.set || from.set?.set ? '段でない所'
      : target.set === from || from.set === target ? '囲みと、その中の段' : ''
    if (why) errors.push(`${at} 行　流れの図の線を引けない #${to}（${why}）`)
  }
  if (!rows.length) return
  for (const step of steps) if (!step.set && !rows.some(row => row.tone === step.tone))
    errors.push(`${step.at} 行　流れの図の段の行が無い　色 ${step.tone ? '.' + step.tone : 'なし'} の .rl-who を足す`)
  const alike = rows.filter(row => row.icon && rows.some(other => other !== row && other.icon === row.icon)).map(row => row.tone)
  const bare = steps.filter(step => step.one && !step.by && alike.includes(step.tone))
  if (bare.length) warnings.push(`${bare[0].at} 行　行の絵が同じなのに、担当の名前（.rl-by）の無い段が ${bare.length} 個`)
}

// ER 図 1 つ分。つながりの行き先は、同じ図の表の名前（.th の small）と列（code。省くと主キー .cl.k）
function checkErd({ tables, refs }, errors, warnings) {
  const names = tables.map(t => t.name)
  for (const [i, name] of names.entries()) if (name && names.indexOf(name) !== i) warnings.push(`${tables[i].at} 行　ER 図に同じ名前の表が 2 つ　${name}（つながりの行き先が決まらない）`)
  // 表の名前そのもの（dbo.orders）を先に見て、無ければ最後の . で表と列に分ける。空白は base.html と同じく除く
  for (const { to, at } of refs) {
    const key = to.replace(/\s+/g, '')
    let table = tables.find(t => t.name === key), column = ''
    if (!table && key.includes('.')) {
      const dot = key.lastIndexOf('.')
      column = key.slice(dot + 1)
      table = tables.find(t => t.name === key.slice(0, dot))
    }
    const found = table && (column ? table.columns.includes(column) : table.key)
    if (!found) errors.push(`${at} 行　ER 図のつながりの行き先が無い data-to="${to}"`)
  }
}

// zukai の明示的な閉じタグを持つ HTML 用。スクリプト内の文字列や引用符内の > をタグとして扱わない。
export function inspect(src, opts = {}, stop = []) {
  const errors = [], warnings = [], sections = [], stack = [], refs = [], relays = [], erds = []
  const ids = new Set(), meta = new Map()
  let visible = 0, hidden = 0, peak = false
  let title = '', line = 1, text = '', pos = 0
  const tokens = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<\/?([\w:-]+)(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi
  for (const m of src.matchAll(tokens)) {
    const [raw, skip, name] = m
    const part = src.slice(pos, m.index)
    const folded = stack.some(s => s.folded) && !stack.some(s => s.tag === 'summary')
    if (!stack.some(s => s.tag === 'svg')) {
      const chunk = decode(part).replace(/\s+/g, '')
      text += chunk
      if (chunk) for (const s of stack) if (s.head.length < 2) s.head.push(decode(part).trim())
      if (folded) hidden += chunk.length
      else visible += [...chunk].length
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
      const unsure = (item.okOne || item.okLine) && /まだ調べていない|まだ決めていない|確かめていない|未確認/.test(body)
      if (unsure && item.okOne) {
        fail('✓ の行が「確かめていない」と言っている　! か ✕ に替える')
        const line = stack.findLast(s => s.tag === 'tr')
        if (line) line.okFailed = true
      } else if (unsure && !item.okFailed) warnings.push(`${item.at} 行　✓ の在る表の行に「確かめていない」が在る　✓ がどの列の事かを確かめる`)
      // ER 図の表の名前と列の名前は、閉じた所で字が分かる
      const table = stack.findLast(s => s.erdTable)?.erdTable
      if (table && tag === 'small' && stack.at(-1)?.classes.includes('th')) table.name = body
      if (table && tag === 'code') table.columns.push(body)
      // 「?」の説明は開くまで読まない。見出しにも外側の文の長さにも入れない
      // 段の中身（.peek）も同じ。押すと出る中身なので、長さの △ は当てない
      if (item.hint || item.peek) {
        const length = [...body.replace(/^[?？]/, '')].length
        if (item.hint && length > 80) warnings.push(`${item.at} 行　「?」の説明が長い（${length} 字）　表に出すか、開くと出る形に`)
        text = text.slice(0, item.start)
        hidden = item.hidden
        continue
      }
      if (item.even && item.kids.some(k => k.pick))
        warnings.push(item.at + ' 行　前 → 後・種類の列の中に .pick を置かない')
      else if (item.kids?.some(k => k.pick) && !item.kids.every(k => k.pick) &&
          item.kids.some(k => when.test(k.head[0] || '')) && !item.kids.some(k => choosing.test(k.head.join(' '))))
        warnings.push(item.at + ' 行　前と後の片側だけに太い枠（.pick）　選んだ物に見える')
      if (tag === 'title' && !stack.some(s => s.tag === 'svg')) title = body
      // この中で畳んだ分は、長さを持っている間の外側の要素から引く（開くまで読まない）
      if (item.folded) for (let i = stack.length - 1; i >= 0; i--) {
        stack[i].folds += hidden - item.hidden
        if (stack[i].folded) break
      }
      // 畳んだ中は、中だけで 1 かたまり。外の p・li には入れない
      const length = body.length - item.folds
      const outer = stack.slice(stack.findLastIndex(s => s.folded) + 1)
      if (item.block && length > (opts.long ?? 90) && !outer.some(s => s.block))
        warnings.push(`${item.at} 行　長い文（${length} 字）`)
      if (tag === 'h2' && item.section) item.section.title = body
      // 結論の 1 行（.tb-say）を足した表は、読む前に話が分かるので数えない。空の行は足した事にしない
      if (item.say && body.replaceAll('&nbsp;', '')) item.section.other = true
      if (item.mirror === 0) warnings.push(`${item.at} 行　左右でそろう対比に、変わる所の印（.add・.del・<ins>・<del>）が無い`)
      if (item.bfs > 1) warnings.push(`${item.at} 行　前後の小さい絵の注目（.key）が ${item.bfs} つ　1 つにする`)
      if (item.relay?.far > 1) warnings.push(`${item.at} 行　流れの図の、大きく出す戻り（.far）が ${item.relay.far} つ　1 つにする`)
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
    // 流れの図のつながり。相手が無いと、線が引かれず言葉だけが残る
    if (/(?:^|\s)rl-(?:back|go|ask)(?:\s|$)/.test(attrs.class)) refs.push([attrs['data-to'] || '（data-to が無い）', at])
    const relay = stack.findLast(s => s.relay)?.relay
    const svg = stack.find(s => s.tag === 'svg')
    if (svg && tag === 'text' && !svg.labelled) {
      warnings.push(svg.at + ' 行　図に aria-label を付ける')
      svg.labelled = true
    }
    if (!svg && tag !== 'svg' && /(?:^|;)\s*(margin|padding|gap|row-gap|column-gap)[\w-]*\s*:/.test(attrs.style))
      warnings.push(at + ' 行　style で足した余白を確認')
    const classes = (attrs.class || '').split(/\s+/)
    if (classes.includes('hint')) {
      const box = stack.findLast(s => /^(summary|a|button)$/.test(s.tag) || s.classes.some(c => nohint.includes(c)))
      if (box) warnings.push(`${at} 行　「?」を置けない場所の中（${box.classes.find(c => nohint.includes(c)) ? '.' + box.classes.find(c => nohint.includes(c)) : box.tag}）　外へ出す`)
    }
    const item = { tag, at, classes, head: [], start: text.length, section: stack.at(-1)?.section,
      block: /^(p|li|figcaption|td|th|dd|dt)$/.test(tag) || classes.some(c => blocks.has(c)),
      labelled: attrs['aria-label'] || attrs['aria-hidden'] === 'true' }
    item.hint = classes.includes('hint')
    // 初めから出ている形（.peek.open）は、ふつうの字として数える
    item.peek = classes.includes('peek') && !classes.includes('open')
    item.folded = item.hint || item.peek || (tag === 'details' && !Object.hasOwn(attrs, 'open') && !/\sopen\s*>/i.test(raw))
    item.even = classes.includes('ba') || classes.includes('kinds')
    if (item.even || classes.some(c => rows.has(c))) item.kids = []
    item.pick = classes.includes('pick')
    stack.at(-1)?.kids?.push(item)
    if (classes.includes('ok')) {
      // ✓ が指す 1 件（.chk・表のセルなど。分からなければ、すぐ外の要素）。表は、同じ行の別の列も見る
      const one = stack.findLast(s => /^(td|th|tr|li|p)$/.test(s.tag) || s.classes.includes('chk') || s.classes.includes('ev')) ?? stack.at(-1)
      if (one) one.okOne = true
      const line = stack.findLast(s => s.tag === 'tr')
      if (line) line.okLine = true
    }
    if (classes.includes('f') && stack.some(s => s.classes.includes('hb')) && Number(attrs.style?.match(/(?:^|;)\s*width\s*:\s*([\d.]+)%/)?.[1]) > 100)
      fail('棒の幅が 100% を超えている　大きい方を 100 にして、ほかの棒も直す')
    if (classes.includes('erd')) erds.push(item.erd = { tables: [], refs: [] })
    const erd = stack.findLast(s => s.erd)?.erd
    if (erd) {
      if (classes.includes('tb')) erd.tables.push(item.erdTable = { at, name: '', columns: [], key: false })
      const table = stack.findLast(s => s.erdTable)?.erdTable
      if (table && classes.includes('cl') && classes.includes('k')) table.key = true
      if (classes.includes('cl') && attrs['data-to']) erd.refs.push({ to: attrs['data-to'], at })
    }
    if (classes.includes('bfs')) item.bfs = 0
    const mirror = stack.findLast(s => s.mirror >= 0)
    if (mirror && (tag === 'ins' || tag === 'del' || (tag === 'li' && (classes.includes('add') || classes.includes('del'))))) mirror.mirror++
    if (classes.includes('mirror')) item.mirror = 0
    if (classes.includes('key') && stack.at(-1)?.bfs >= 0) stack.at(-1).bfs++
    if (relay && classes.includes('rl-back') && classes.includes('far')) relay.far = (relay.far || 0) + 1
    if (classes.includes('relay')) relays.push(item.relay = { ids: new Map(), rows: [], steps: [], marks: [] })
    else if (relay) {
      const inside = stack.findLast(s => s.flow)?.flow
      const kind = ['rl-st', 'rl-set', 'rl-free'].find(c => classes.includes(c))
      if (kind) relay.steps.push(item.flow = { at, tone: rowTone(classes), one: kind === 'rl-st', step: kind !== 'rl-free', set: inside })
      if (classes.includes('rl-who')) relay.rows.push(item.row = { tone: rowTone(classes) })
      const row = stack.findLast(s => s.row)?.row
      if (row && tag === 'use') row.icon ??= attrs.href
      if (classes.includes('rl-by') && inside) inside.by = true
      if (attrs.id) relay.ids.set(attrs.id, item.flow || {})
      if (classes.some(c => /^rl-(back|go|ask)$/.test(c))) relay.marks.push({ to: attrs['data-to'], from: inside, at })
    }
    if (item.section && classes.includes('nd') && classes.includes('on')) item.section.loud = (item.section.loud || 0) + 1
    item.brief = classes.includes('z-case')
    item.initial = visible
    item.hidden = hidden
    item.folds = 0
    if (tag === 'section' || tag === 'header' || item.brief) {
      item.section = { at, atTag: item, block: tag === 'section', band: classes.includes('band') && !item.brief, title: tag === 'header' ? '（ページの頭）' : '（見出しなし）', size: 0 }
      sections.push(item.section)
    }
    if (item.section && !folded && (classes.some(c => graphics.has(c)) || tag === 'table' || tag === 'img' ||
        (tag === 'svg' && attrs['aria-hidden'] !== 'true'))) item.section.graphic = true
    // 表だけの区切りを見分ける。表の中の絵と、表を包むだけの .scroll は、ほかの図に数えない
    if (item.section && !folded && !stack.some(s => s.tag === 'table')) {
      if (tag === 'table') item.section.table = true
      else if (classes.includes('tb-say')) item.say = true
      else if (classes.some(c => c !== 'scroll' && graphics.has(c)) || tag === 'img' ||
          (tag === 'svg' && attrs['aria-hidden'] !== 'true')) item.section.other = true
    }
    if (classes.includes('peak')) peak = true
    if (!voids.has(tag) && !raw.endsWith('/>')) stack.push(item)
  }
  for (const item of stack) errors.push(`${item.at} 行　<${item.tag}> が閉じていない`)
  for (const [id, at] of refs) if (!ids.has(id)) errors.push(`${at} 行　参照先が無い #${id}`)
  for (const erd of erds) checkErd(erd, errors, warnings)
  for (const relay of relays) checkRelay(relay, ids, errors, warnings)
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
    if (s.loud > 4) warnings.push(`${s.at} 行　黄の塗りの箱が多い（${s.loud} 個）　目印なら .nd か .thin に`)
    if (s.title.startsWith('（')) continue
    if (!s.graphic) warnings.push(s.at + ' 行　区切りに図が無い')
    if (s.size > (opts.dense ?? 300)) warnings.push(s.at + ' 行　文字が多い区切り')
    if (/(について|の説明|の概要|の詳細|まとめ|一覧)$/.test(s.title)) warnings.push(s.at + ' 行　見出しを結論にする')
  }
  let run = []
  for (const s of [...sections, {}]) {
    if (s.block && s.table && !s.other) { run.push(s); continue }
    if (run.length > 1)
      warnings.push(`${run[0].at} 行　表だけの区切りが ${run.length} つ続く（「${run[0].title}」から）　1 つは絵にするか、結論を大きく見せる`)
    run = []
  }
  // ヘルプのように 1 つずつ見せる <section> は数えない。頁の区切りは .band
  const count = sections.filter(s => s.block && s.band).length
  if (count >= 8 && !peak) warnings.push(`区切りが ${count} 在るのに、山場（.peak）が無い　いちばん見せたい 1 つを全幅の面に`)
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
