import { base, cli, create, escape, read } from './common.mjs'
import { palette } from './palettes.mjs'
import { settings } from './zsettings.mjs'
import { apply, logo, shelf } from './assets.mjs'

export function template(out, opts = {}) {
  if (opts.standard && opts.settings) throw Error('標準見本と設定は併用できません')
  const conf = settings(out, opts.settings, opts.standard)
  if (opts.palette) {
    const choice = palette(opts.palette)
    conf.css.push(choice.css)
    conf.names = choice.names
  }
  const defaults = ['シアン', 'マゼンタ', 'イエロー', '黒×黄']
  const names = (conf.names || defaults).map(escape)
  const icons = opts.standard ? new Map() : shelf(conf)
  const img = conf.logo ? logo(conf.logo, conf.org || 'ロゴ') : ''
  const brand = img || conf.org
    ? `<div class="brand${conf.plate ? ' plate' : ''}">${img}<span class="org">${escape(conf.org)}</span></div>` : ''
  const source = read(base)
    .replace('<html lang="ja">', `<html lang="ja" data-motion="${conf.motion}">`)
    .replace('</style>', () => conf.css.join('\n') + '\n</style>')
    .replace(/<b>(シアン|マゼンタ|イエロー|黒×黄)<\/b>/g, (_, label) => `<b>${names[defaults.indexOf(label)]}</b>`)
    .replace(/    <!-- 見せ方のプリセット.*?\n    <div class="brand">.*?<\/div>/, () => brand)
  return { source: apply(source, icons), names, brand, icons, dir: conf.dir }
}
cli(import.meta.url, ['settings', 'palette'], [], ([out], opts) => create(out, template(out, opts).source))
