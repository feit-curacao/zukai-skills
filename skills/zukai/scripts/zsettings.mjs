import { palette } from './palettes.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { homedir } from 'node:os'
import { cli, expand, read } from './common.mjs'

export function project(start = '.') {
  let dir = path.resolve(start)
  while (dir !== homedir()) {
    const folder = path.join(dir, '.zukai')
    if (fs.statSync(folder, { throwIfNoEntry: false })?.isDirectory()) return folder
    if (fs.existsSync(path.join(dir, '.git')) || path.dirname(dir) === dir) break
    dir = path.dirname(dir)
  }
}
export function files(folder, ext) {
  if (!folder || !fs.existsSync(folder)) return []
  return fs.readdirSync(folder, { withFileTypes: true })
    .filter(f => f.isFile() && f.name.endsWith(ext)).map(f => path.join(folder, f.name)).sort()
}
export function scopes(dir) {
  const folders = [['自分', expand('~/.zukai')]]
  if (dir) folders.push(['案件', dir])
  return folders
}
function field(text, name) {
  const line = text.match(new RegExp('^[* \\t-]*' + name + '[ \\t]*[:：](.*)$', 'm'))?.[1] || ''
  const v = line.replace(/[（(][^）)]*[）)]/g, '').trim().replace(/^`|`$/g, '')
  return ['なし', '案件のまま'].includes(v) ? '' : v
}
export function settings(out, presets = [], standard = false) {
  const dir = standard ? null : project(path.dirname(path.resolve(out))) || project()
  const config = { dir, motion: 'auto', css: [], stop: new Set(), icons: [], org: '' }
  const list = presets.map(expand)
  const local = dir && path.join(dir, 'settings.md')
  if (local && fs.existsSync(local)) list.unshift(local)
  for (const file of new Set(list.map(f => path.resolve(f)))) {
    const text = read(file)
    const value = key => field(text, key)
    const relative = key => path.resolve(path.dirname(file), expand(value(key)))
    if (value('配色')) {
      const choice = palette(value('配色'))
      config.css.push(choice.css)
      config.names = choice.names
    }
    const css = text.match(/^```css[ \t]*\n([\s\S]*?)^```/m)?.[1].replace(/\/\*[\s\S]*?\*\//g, '').trim()
    if (css) {
      if (/<\/style|@import|url\s*\(/i.test(css)) throw Error('テーマには色や余白の指定だけを使ってください')
      config.css.push(css)
    }
    if (value('動き')) {
      const mode = new Map([['自動', 'auto'], ['手動', 'manual'], ['静止', 'off']]).get(value('動き'))
      if (!mode) throw Error(file + ' の動きは 自動 / 手動 / 静止 から選ぶ')
      config.motion = mode
    }
    const names = value('バーの色の名前').split(/[/／]/).map(v => v.trim()).filter(Boolean)
    if (names.length === 4) config.names = names
    for (const word of value('止める言葉').split(/[、,，/／]/)) {
      const w = word.trim().replace(/^[「`]|[」`]$/g, '')
      if (w && !['なし', '案件のまま'].includes(w)) config.stop.add(w)
    }
    if (value('社名・部署')) config.org = value('社名・部署')
    if (value('ロゴ')) config.logo = relative('ロゴ')
    if (value('ロゴの地')) config.plate = value('ロゴの地') === '白'
    if (value('絵のフォルダ')) config.icons.push(relative('絵のフォルダ'))
  }
  return config
}

function entries(dir, type) {
  return scopes(dir).flatMap(([kind, folder]) => files(path.join(folder, type), '.md')
    .map(file => ({ kind, file, name: path.basename(file, '.md') })))
}
export function patterns(dir) {
  const result = new Map()
  for (const { name, file, kind } of entries(dir, 'patterns')) {
    const lead = read(file).split('\n').map(l => l.trim()).find(l => l && !l.startsWith('#')) || ''
    result.set(name, { file, kind, lead: lead.slice(0, 90) })
  }
  return result
}

cli(import.meta.url, ['dir'], ['exact'], ([cmd, name], opts) => {
  const dir = project(opts.dir)
  if (cmd === 'patterns') {
    for (const [n, p] of patterns(dir)) console.log(`${n}（${p.kind}） ${p.lead}  ${p.file}`)
    return
  }
  const all = entries(dir, 'presets').reverse()
  if (cmd === 'list') {
    const local = dir && path.join(dir, 'settings.md')
    console.log('案件の設定:', local && fs.existsSync(local) ? local : 'なし')
    if (!all.length) console.log('プリセット: なし')
    for (const p of all) {
      const text = read(p.file)
      const reader = text.match(/^## 読む人\s*\n(.+)/m)?.[1] || '書いていない'
      const logo = field(text, 'ロゴ')
      const state = !logo ? 'なし' : fs.existsSync(path.resolve(path.dirname(p.file), expand(logo))) ? 'あり' : '見つからない'
      console.log(`- ${p.name}（${p.kind}） 読む人: ${reader} ロゴ: ${state}  ${p.file}`)
    }
    return
  }
  if (cmd !== 'find' || !name) throw Error('list / patterns / find 名前 [--exact]')
  const tests = [n => n === name]
  if (!opts.exact) tests.push(n => n.startsWith(name), n => n.includes(name))
  const describe = list => list.map(p => `${p.name}（${p.kind}） ${p.file}`).join('\n')
  for (const test of tests) {
    const hits = all.filter(p => test(p.name))
    if (hits.length === 1) return console.log(hits[0].file)
    if (hits.length) throw Error('候補が 2 つ以上\n' + describe(hits))
  }
  const near = all.filter(p => p.name.includes(name) || name.includes(p.name))
  throw Error(near.length ? '近い名前\n' + describe(near) : '見つからない\n' + describe(all))
})
