import fs from 'node:fs'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync, spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { base, cli, decode, escape, read } from './common.mjs'

function executable(given) {
  const win = ['Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'Program Files/Microsoft/Edge/Application/msedge.exe', 'Program Files/Google/Chrome/Application/chrome.exe']
  const candidates = given ? [given] : [
    'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'microsoft-edge-stable',
    ...['Google Chrome', 'Microsoft Edge', 'Chromium'].map(n => `/Applications/${n}.app/Contents/MacOS/${n}`),
    ...win.map(p => (process.platform === 'win32' ? 'C:/' : '/mnt/c/') + p)
  ]
  for (const item of candidates) {
    const paths = /[\\/]/.test(item) ? [path.resolve(item)] : (process.env.PATH || '').split(path.delimiter).map(d => path.join(d, item))
    for (const file of paths) if (fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return file
  }
  throw Error('Chrome・Edge・Chromium が見つかりません。ZUKAI_BROWSER に実行ファイルを指定してください')
}

// 変換用の HTML・画像・プロファイルは毎回別の一時フォルダに置く。
export function withBrowser(given, work) {
  const exe = executable(given || process.env.ZUKAI_BROWSER)
  const wsl = /^\/mnt\/.*\.exe$/i.test(exe)
  const convert = (flag, p) => execFileSync('wslpath', [flag, p], { encoding: 'utf8' }).trim()
  const temp = wsl ? convert('-u', execFileSync('cmd.exe', ['/c', 'echo %TEMP%'], { cwd: '/mnt/c', encoding: 'utf8' }).trim()) : tmpdir()
  const dir = fs.mkdtempSync(path.join(temp, 'zukai-'))
  const local = name => path.join(dir, name)
  const target = name => wsl ? convert('-w', local(name)) : local(name)
  // 画面なしで開くので表示先は渡さない。応答しない X や Wayland があると撮影が終わらない。
  const { DISPLAY, WAYLAND_DISPLAY, ...env } = process.env
  function run(src, flags, hash = '') {
    fs.writeFileSync(local('page.html'), src)
    const url = wsl ? encodeURI('file:///' + target('page.html').replaceAll('\\', '/')) : pathToFileURL(local('page.html')).href
    const result = spawnSync(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
      '--no-default-browser-check', '--user-data-dir=' + target('profile'), '--virtual-time-budget=8000', ...flags, url + hash],
    { encoding: 'utf8', cwd: wsl ? '/mnt/c' : dir, env, timeout: 120000, maxBuffer: 64 * 1024 * 1024 })
    if (result.error || result.status !== 0) throw Error('測れなかった ' + (result.error?.message || result.stderr.slice(-400)))
    return result.stdout
  }
  function save(src, dest, flags, pdf = false) {
    const name = pdf ? 'print.pdf' : 'shot.png'
    fs.rmSync(local(name), { force: true })
    run(src, [...flags, (pdf ? '--print-to-pdf=' : '--screenshot=') + target(name)])
    if (!fs.statSync(local(name), { throwIfNoEntry: false })?.size) throw Error('出力できません ' + dest)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.copyFileSync(local(name), dest)
    console.log(dest)
  }
  try { return work({ run, save }) }
  finally { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 4 }) }
}

// 旧版の HTML も、現在のひな形と同じ基準で測る。
function measurement() {
  const code = read(base).match(/\/\/ BEGIN layout([\s\S]*?)\/\/ END layout/)?.[1]
  if (!code) throw Error('計測処理が見つかりません')
  return `<script>window.addEventListener('load', async () => {
    ${code}
    await document.fonts?.ready
    const el = parent.document.createElement('pre')
    el.id = '__snap'
    el.textContent = JSON.stringify({ ...measureZukai(), view: parent.innerHeight })
    parent.document.body.append(el)
  })</script>`
}
function frame(source, width, height, offset, measure) {
  const page = source.replace(/<\/head>/i, () => `<style>html{scrollbar-width:none}body{margin-top:-${offset}px!important}</style>${measure}</head>`)
  return `<!doctype html><meta charset="utf-8"><style>body{margin:0}iframe{display:block;border:0}</style>
    <iframe width="${width}" height="${height}" srcdoc="${escape(page)}"></iframe>`
}
function positive(v) {
  if (!Number.isSafeInteger(Number(v)) || Number(v) <= 0) throw Error('幅・高さ・枚数は正の整数で指定してください')
  return Number(v)
}

// 前の撮影の画像は撮る前に読んでおく（--out と同じフォルダなら上書きされる）。
function previous(dir) {
  if (!fs.statSync(dir, { throwIfNoEntry: false })?.isDirectory()) throw Error('前の撮影のフォルダがありません ' + dir)
  return new Map(fs.readdirSync(dir).filter(n => n.endsWith('.png')).map(n => [n, fs.readFileSync(path.join(dir, n))]))
}
// 中身が 1 バイトでも違えば「変わった」。無くなった画像は、今回撮った頁・幅・明暗の分だけ数える。
function compare(before, dir, shots, prefixes) {
  const changed = [], same = [], names = new Set()
  for (const file of shots) {
    const name = path.basename(file)
    const old = before.get(name)
    names.add(name)
    if (old?.equals(fs.readFileSync(file))) same.push(file)
    else changed.push(old ? file : file + '（新しい）')
  }
  const gone = [...before.keys()].sort().filter(n => !names.has(n) &&
    prefixes.some(p => n.startsWith(p) && /^\d+\.png$/.test(n.slice(p.length)))).map(n => path.join(dir, n))
  console.log(`前の撮影との比較: 変わった ${changed.length} 枚・前と同じ ${same.length} 枚・無くなった ${gone.length} 枚`)
  for (const [label, files] of [['変わった（見る）', changed], ['前と同じ（見なくてよい）', same], ['無くなった', gone]]) {
    if (files.length) console.log([label, ...files].join('\n  '))
  }
}

cli(import.meta.url, ['browser', 'out', 'pdf', 'widths', 'tile', 'max-tiles', 'since'], ['dark'], ([file], opts) => {
  const source = opts.dark ? read(file).replace(/<html\b[^>]*>/i, tag =>
    tag.replace(/\sdata-theme=["'][^"']*["']/i, '').replace('>', ' data-theme="dark">')) : read(file)
  const stem = path.parse(file).name.replace(/[^\w.-]/g, '').replace(/^[-_.]+|[-_.]+$/g, '') || 'page'
  const before = opts.since && !opts.pdf ? previous(opts.since) : null
  const shots = [], prefixes = []
  withBrowser(opts.browser, ({ run, save }) => {
    if (opts.pdf) return save(source, opts.pdf, ['--no-pdf-header-footer'], true)
    const out = opts.out || fs.mkdtempSync(path.join(tmpdir(), 'zukai-snap-'))
    const tile = positive(opts.tile ?? 1400)
    const limit = positive(opts['max-tiles'] ?? 8)
    let problems = 0
    for (const w of (opts.widths || '1280,400').split(',').map(positive)) {
      const size = h => `--window-size=${Math.max(w, 520)},${h}`
      const dom = run(frame(source, w, 1000, 0, measurement()), [size(1000), '--dump-dom'])
      const data = dom.match(/<pre id="__snap">([\s\S]*?)<\/pre>/)
      if (!data) throw Error(w + 'px を測れなかった')
      const info = JSON.parse(decode(data[1]))
      if (info.W !== w || !(info.H > 0)) throw Error('指定の幅で測れなかった')
      console.log(`${w}px × ${info.H}px`)
      // 画面なしの Chrome は、窓の下の一部（約 87px）が写らない。その分だけ窓を高くして撮る
      const lost = Math.max(0, 1000 - info.view)
      for (const [key, label] of Object.entries({ over: 'はみ出し', small: '小さい字', svgsmall: '図の小さい字', uneven: '余白', broken: '画像・参照', lines: '引けない線' })) {
        const values = info[key] || []
        problems += values.length
        console.log(values.length ? '✕' : '✓', label, values.length, '件', values.slice(0, 12).join('\n'))
      }
      for (let k = 0; k < Math.min(Math.ceil(info.H / tile), limit); k++) {
        const dest = path.join(out, `${stem}-${w}${opts.dark ? '-dark' : ''}-${k + 1}.png`)
        save(frame(source, w, tile, k * tile, ''), dest, [size(tile + lost)])
        shots.push(dest)
      }
      prefixes.push(`${stem}-${w}${opts.dark ? '-dark' : ''}-`)
      if (info.H > limit * tile) console.log(limit, '枚で打ち切り。続きは --max-tiles で指定')
    }
    console.log('問題', problems, '件')
    if (before) compare(before, opts.since, shots, prefixes)
    if (problems) process.exitCode = 1
  })
})
