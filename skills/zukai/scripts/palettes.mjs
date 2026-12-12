import { cli, escape, read, root } from './common.mjs'
import path from 'node:path'

export const palettes = ['print', 'indigo', 'forest', 'celadon', 'iris', 'ink'].map(id => {
  const source = read(path.join(root, 'palettes', id + '.md'))
  const name = source.match(/^# (.+)$/m)[1]
  const names = source.match(/^バーの色の名前: (.+)$/m)[1].split(' / ')
  const css = source.match(/^```css\n(.+)\n```/m)[1]
  return { id, name, names, css }
})

export function palette(value) {
  const match = palettes.find(p => p.name === value.replaceAll(' ', '') || p.id === value)
  if (!match) throw Error('配色が見つかりません。' + palettes.map(p => p.name).join('、'))
  return match
}

// 見本でのみ切り替えを提供。開き直せば設定時の配色に戻る。
export function withPicker(html, initialId = '') {
  const css = palettes.map(p => p.css.replace(':root', ':root[data-palette="' + p.id + '"]')).join('\n')
  const options = palettes.map(p => `<option value="${p.id}" data-colors="${p.names.map(escape).join('|')}">${escape(p.name)}</option>`).join('')
  const controls = `<div class="z-picker" hidden>
<label>配色 <select id="z-palette"><option value="">元の配色</option>${options}</select></label>
<label>背景 <select id="z-theme"><option value="">自動</option><option value="light">ライト</option><option value="dark">ダーク</option></select></label>
</div>`
  const js = `<script>
(() => {
  const picker = document.querySelector('.z-picker')
  const palette = picker.querySelector('#z-palette')
  const mode = picker.querySelector('#z-theme')
  const doc = document.documentElement
  const labels = [...document.querySelectorAll('header .bar b')]
  const initial = labels.map(label => label.textContent)
  palette.value = ${JSON.stringify(initialId)}
  mode.value = doc.dataset.theme || ''
  function repaint() {
    if (mode.value) doc.dataset.theme = mode.value
    else delete doc.dataset.theme
    if (palette.value) doc.dataset.palette = palette.value
    else delete doc.dataset.palette
    const names = palette.selectedOptions[0].dataset.colors?.split('|') || initial
    labels.forEach((label, index) => { label.textContent = names[index] })
  }
  picker.hidden = false
  picker.addEventListener('change', repaint)
  repaint()
})()
</script>`
  return html.replace('</style>', () => `${css}
.z-picker:not([hidden]){display:flex;align-items:center;gap:var(--gap-note) var(--gap-fig);flex-wrap:wrap;margin-top:var(--gap-fig)}
.z-picker label{font-size:14px;font-weight:700;display:flex;gap:8px;align-items:center}
.z-picker select{background:var(--bg);color:var(--ink);font:inherit;border:1px solid var(--wire);border-radius:9px;padding:8px;min-height:44px}
@media print{.z-picker:not([hidden]){display:none}}
</style>`)
    .replace(/<\/div>\s*<\/header>/, () => controls + '</div></header>')
    .replace('</body>', () => js + '\n</body>')
}

cli(import.meta.url, [], [], () => {
  for (const p of palettes) console.log(p.name, p.id, p.names.slice(0, 2).join(' / '))
})
