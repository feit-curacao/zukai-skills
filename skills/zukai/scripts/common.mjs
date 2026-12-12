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
    console.error(error.message)
    process.exitCode = error.code === 'EEXIST' || error instanceof TypeError ? 2 : 1
  }
}
