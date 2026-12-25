/** 作業の前のカード・後の報告を starter から作る。手順は references/work.md。
 *  new <starter> 本文.html [--from 前の本文.html] → 〈 〉を埋める → page 本文.html 出力.html [--settings プリセット.md] */
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { cli, create, escape, expand, read, root } from './common.mjs'
import { template } from './page.mjs'
import { fill } from './body.mjs'
import { inspect } from './check_explainer.mjs'
import { settings } from './zsettings.mjs'

const head = /^<!-- 頭 ([a-z]+-(?:before|after))\n([\s\S]*?)\n-->\n/
const main = /<!-- 主役 -->\n[\s\S]*?<!-- \/主役 -->\n/
const stamp = /<!-- zukai:work starter=([a-z]+-[a-z]+) body=([0-9a-f]+) page=([0-9a-f]+) -->\n/
// 前の図を後の報告へ持ち越す種類。案の比べ・計画・引き継ぎは、図の印（勧め・済み・今・待ち）が後の形にしか無い
const carried = new Set(['feature', 'bug', 'refactor', 'perf', 'db', 'parity', 'ship'])

// 題の下の一言。[前, 後]。種類の名前と「前・後」の言葉がぶつからない言い方にする
export const leads = {
  feature: ['機能の追加・変更 — 始める前のカード', '機能の追加・変更 — 終わった後の報告'],
  bug: ['不具合 — 直す前のカード', '不具合 — 直した後の報告'],
  refactor: ['整理 — 始める前のカード', '整理 — 終わった後の報告'],
  perf: ['速さ・量 — 測って直す前のカード', '速さ・量 — 直した後の報告'],
  db: ['DB の変更 — 変える前のカード', 'DB の変更 — 変えた後の報告'],
  investigate: ['調査 — 調べる前', '調査 — 調べた結果'],
  compare: ['案の比べ — 比べる前', '案の比べ — 比べた結果'],
  parity: ['見た目を保つ移し替え — 移す前', '見た目を保つ移し替え — 移した後'],
  plan: ['長い計画 — 始める前', '長い計画 — 段を進めた報告'],
  handoff: ['長い作業 — 始める前', '長い作業 — 途中の報告・引き継ぎ'],
  ship: ['公開・配布 — 出す前の確認', '公開・配布 — 出した後の報告'],
  review: ['変更の確認 — 確認の前', '変更の確認 — 確認の結果']
}
// 検索の説明と PICTURE の言葉。[前, 後]
const about = {
  feature: ['今とこれからの画面や流れ', '今まで → 今の画面や流れ'],
  bug: ['再現の手順と原因の場所', '原因と直した結果'],
  refactor: ['変えない動きと変える形', '変わった形と動きの確かめ'],
  perf: ['今の実測と目標の数', '前後の実測の数'],
  db: ['表の今とこれから', '表の前後と流した結果'],
  investigate: ['調べる問いと見る範囲', '答えと確かさ'],
  compare: ['比べる案と物差し', '比べた値と勧める案'],
  parity: ['元の画面と移し先', '移した後に残る差'],
  plan: ['段と止まる所', '段の進みと残り'],
  handoff: ['長い作業の段と人の出番', '今の状態と次の人の番'],
  ship: ['出す物と戻し方', '出した後の確かめ'],
  review: ['確認の観点と範囲', '出してよいかの判定と直す所']
}

// work.md の表が、種類と starter の対応の正
export function kinds() {
  return Array.from(read(path.join(root, 'references/work.md')).matchAll(/^\| ([^|\n]+?) \|[^|\n]*\| ([a-z]+-before) \| ([a-z]+-after) \|$/gm),
    ([, label, before, after]) => ({ label: label.trim(), before, after }))
}

// 速さの棒は、1 本目が今まで（値は前の実測）、2 本目からは今。幅と目標の値は、行の名前に関係なく書き直させる
function bars(figure) {
  let row = 0
  return figure.replace(/(<div class="hb"><span>)[^<]*(<\/span>.*?width:)[^;"]*(.*?<em>)(.*?)(<\/em>)/g, (_, open, width, value, shown, close) => row++
    ? `${open}今${width}〈大きい方を 100 とした後の比〉%${value}〈実測〉${close}`
    : `${open}今まで${width}〈大きい方を 100 とした前の比〉%${value}${shown}${close}`)
}
// 前のカードの図を後の報告の言い方にする。計画の値と言い切りが結果に見えないように戻し、直すまで点検が落ちる 1 行を足す
const moved = figure => bars(figure).replaceAll('data-was="今" data-now="これから"', 'data-was="今まで" data-now="今"')
  .replaceAll('外から見た動きは同じ', '外から見た動きは〈同じか。同じ・違う・未確認〉')
  .replaceAll('変わるのは中の形', '変わったのは中の形')
  .replace('<!-- /主役 -->', '<p class="note">〈図の値と文（aria-label も）を実際の結果に直したら、この行を消す〉</p>\n<!-- /主役 -->')

/** 本文の file の中身。from があれば、同じ種類の前の本文から主役の図を持ってきて、左右の見出しを「今まで → 今」にする */
export function start(name, from) {
  const file = path.join(root, 'assets/starters', name + '.html')
  if (!/^[a-z]+-(before|after)$/.test(name) || !fs.existsSync(file))
    throw Error('starter がありません: ' + name + '（名前は references/work.md の表）')
  let body = read(file)
  if (from) {
    const kind = name.split('-')[0], text = read(from), prior = text.match(head)?.[1]
    if (!prior) throw Error('前の本文に頭の「<!-- 頭 …」が無く、種類を照合できません。--from を外して作ります')
    if (prior.split('-')[0] !== kind) throw Error(`前の本文は ${prior} で、${name} と種類が違います。--from を外して作ります`)
    const shown = text.match(main)?.[0]
    if (!carried.has(kind)) console.log('この種類は前の図を使いません。結果の図を新しく埋めます')
    else if (shown && main.test(body)) body = body.replace(main, () => moved(shown))
    else console.log('△ 前の本文に主役の図の目印がありません。前の図を手で写してください')
  }
  const title = name === 'review-after' ? '出してよいかの結論を 1 文' : name.endsWith('before') ? 'ゴールを 1 文。守る条件も入れる' : '結論を 1 文'
  return `<!-- 頭 ${name}\n題: 〈${title}〉\n前提: 〈日付・どこの話・課題の番号（在れば）・${name.endsWith('before') ? 'まだ何も変えていない事' : '対象の版'}〉\n-->\n${body}`
}

// 頭の「題:」「前提:」を読む。続きの行はつなぐ。どちらにも入らない行は、黙って捨てずに止める
function fields(lines) {
  const found = {}
  const join = (a = '', b) => a + (a && b && /[!-~]$/.test(a) && /^[!-~]/.test(b) ? ' ' : '') + b
  let key
  for (const line of lines.split('\n').map(l => l.trim()).filter(Boolean)) {
    const [, name, value] = line.match(/^(題|前提)[:：](.*)$/) ?? []
    if (name) found[key = name] = join(found[name], value.trim())
    else if (key) found[key] = join(found[key], line)
    else throw Error('頭の行が読めません（「題:」か「前提:」で始めます）: ' + line)
  }
  return found
}

/** 本文から頁を組む。頭の 2 行は題と前提になる。色の凡例は置かない */
export function build(text, out, opts = {}) {
  const found = text.match(head)
  if (!found) throw Error('本文の頭の「<!-- 頭 …」がありません。new で作り直してください')
  const [all, name, lines] = found
  const written = fields(lines)
  const [kind, side] = name.split('-'), at = side === 'before' ? 0 : 1
  const label = leads[kind]?.[at] ?? (at ? '終わった後の報告' : '始める前のカード')
  const words = about[kind]?.[at] ?? '今とこれから'
  const title = escape(written['題'] || '〈題〉'), premise = escape(written['前提'] || '〈前提〉')
  const page = template(out, opts).source
    .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
    .replace(/(<meta name="claude:search" content=")[^"]*/, (_, open) => open + [...`${label}の図解。${title} ${words}を図で見せる。`].slice(0, 300).join(''))
    .replace(/(PICTURE )〈[^〉]*〉/, (_, open) => open + words)
    .replace(/<h1>.*?<\/h1>/, () => `<h1>${title}</h1>`)
    .replace(/<p class="lead">.*?<\/p>/, () => `<p class="lead">${escape(label)}</p>`)
    .replace(/<p class="meta">.*?<\/p>/, () => `<p class="meta">${premise}</p>`)
    .replace(/\s*<div class="bar"[^>]*>(?:\s*<div[^>]*>.*?<\/div>)*\s*<\/div>/, '')
  return fill(page, text.slice(all.length))
}

const sign = text => createHash('sha256').update(text).digest('hex').slice(0, 16)
// 在る頁を作り直してよいのは、この command が同じ種類・同じ本文から作り、手で直していない時だけ
function guard(out, name, body) {
  if (!fs.existsSync(out)) return
  const old = read(out), found = old.match(stamp)
  const stop = why => { throw Error(`上書きしません。${why}: ${out}`) }
  if (!old.includes('<!-- zukai:work')) stop('出力先に別の file があります')
  if (!found) stop('この版より前に作った頁で、直したかを確かめられません。別の出力名にします')
  const [mark, starter, from, hash] = found
  if (starter !== name) stop(`出力先は ${starter} の頁で、本文の種類（${name}）と違います`)
  if (from !== body) stop('出力先は別の本文から作った頁です。出力名を分けます')
  if (sign(old.replace(mark, '')) !== hash) stop('出力先の頁は手で直してあります。直しは本文でします')
}

cli(import.meta.url, ['from', 'settings'], [], ([mode, a, b], opts) => {
  if (mode === 'new' && a && b) return create(expand(b), start(a, opts.from))
  if (mode !== 'page' || !a || !b) throw Error('使い方: work.mjs new <starter> 本文.html [--from 前の本文.html] / work.mjs page 本文.html 出力.html [--settings プリセット.md]')
  const out = expand(b), text = read(a), name = text.match(head)?.[1]
  // 本文は、出力から見た相対の場所で見分ける。頁に手元の絶対 path は残さない
  const body = sign(path.relative(path.dirname(path.resolve(out)), path.resolve(expand(a))).split(path.sep).join('/'))
  if (name) guard(out, name, body)
  const page = build(text, out, { settings: opts.settings })
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true })
  fs.writeFileSync(out, page.replace('</body>', () => `<!-- zukai:work starter=${name} body=${body} page=${sign(page)} -->\n</body>`))
  const { errors, warnings } = inspect(page, {}, settings(out, opts.settings).stop)
  for (const warning of warnings) console.log('△', warning)
  for (const error of errors) console.log('✕', error)
  console.log(b, '問題', errors.length, '件　見直し', warnings.length, '件')
  if (errors.length) process.exitCode = 1
})
