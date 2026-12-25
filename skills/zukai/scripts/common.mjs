import fs from 'node:fs'
import path from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

export const root = fileURLToPath(new URL('../', import.meta.url))
export const base = path.join(root, 'assets/base.html')
export const expand = f => /^~[\\/]/.test(f) ? path.join(homedir(), f.slice(2)) : f
export const read = f => fs.readFileSync(expand(f), 'utf8').replace(/\r\n?/g, '\n')
export const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
export const decode = text => text.replaceAll('&lt;', '<').replaceAll('&gt;', '>')
  .replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&')
// 地図（references/parts.md）の行の順に、部品の説明を 1 件ずつ読む。group は組の名前（parts.md など）
export function catalog() {
  const rows = []
  let group
  for (const line of read(path.join(root, 'references/parts.md')).split('\n')) {
    group = line.match(/^## .*（(parts[-a-z]*\.md)）$/)?.[1] || group
    const [, when, title, classes, slug] = line.split('|').map(v => v.trim())
    if (!group || !slug || !/^[a-z0-9-]+$/.test(slug) || /^-+$/.test(slug) || slug === 'file') continue
    const text = read(path.join(root, 'references/parts', slug + '.md'))
    rows.push({ group, when, title, slug, text, classes: Array.from(classes.matchAll(/`([^`]+)`/g), m => m[1]) })
  }
  return rows
}
// 索引（recipes.md・engineering.md）の順に、1 件ずつの file を読む
export function entries(name) {
  const index = read(path.join(root, 'references', name + '.md'))
  return Array.from(index.matchAll(/^\| (.+) \| ([a-z0-9-]+) \|$/gm), ([, title, slug]) => slug === 'file' || /^-+$/.test(slug)
    ? null : { title, slug, text: read(path.join(root, 'references', name, slug + '.md')) }).filter(Boolean)
}
export function create(file, source) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, source, { flag: 'wx' })
  console.log(file)
}
export function cli(url, strings, flags, run) {
  const entry = process.argv[1]
  if (!entry || !fs.existsSync(entry) || fs.realpathSync(entry) !== fs.realpathSync(fileURLToPath(url))) return
  try {
    const options = {}
    for (const k of strings) options[k] = { type: 'string', multiple: k === 'settings' }
    for (const k of flags) options[k] = { type: 'boolean' }
    const { values, positionals } = parseArgs({ options, allowPositionals: true })
    run(positionals, values)
  } catch (error) {
    console.error(error.code === 'EEXIST' ? '同じ名前の file が既に在ります（上書きしません）: ' + error.path : error.message)
    process.exitCode = error.code === 'EEXIST' || error instanceof TypeError ? 2 : 1
  }
}
