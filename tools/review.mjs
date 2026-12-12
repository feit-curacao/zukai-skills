import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { root, cli, create, read } from '../skills/zukai/scripts/common.mjs'
import { template } from '../skills/zukai/scripts/page.mjs'
import { shot } from '../skills/zukai/scripts/assets.mjs'
import { withPicker } from '../skills/zukai/scripts/palettes.mjs'

export function review() {
  const { source } = template('review.html', { standard: true, palette: 'celadon' })
  const head = source.split('<header')[0]
    .replace(/<title>.*?<\/title>/, '<title>未発送の注文だけを表示｜画面変更とテスト記録</title>')
    .replace(/<meta name="claude:search".*?>/, '<meta name="claude:search" content="注文一覧の変更前後、絞り込みの流れ、デモの操作記録と次のテスト。">')
    .replace(/PICTURE 〈.*/, 'PICTURE Before and after screens, filtering and evidence')
  const parts = read(path.join(root, 'references/parts-screen.md')).split('```html\n').slice(1)
    .map(s => s.split('```')[0].trim())
  function part(key, ...images) {
    const block = parts.find(p => p.includes(key))
    if (!block) throw Error('部品がありません ' + key)
    const html = block.replace(/<div class="z-shot"><div class="z-mock".*?<\/div><\/div>/g, () => {
      const [file, alt, rect] = images.shift()
      return shot(fileURLToPath(new URL('../docs/examples/order-images/' + file + '.png', import.meta.url)), alt, rect)
    })
    if (images.length) throw Error('画像の対応を確認してください')
    return html
  }
  const pair = part('z-pair', ['original', '変更前の注文一覧。発送済みと未発送が混在'],
    ['off', '変更後の右上に「未発送のみ」。オフで全4件', '73.5,17,24,13.5'])
  const proof = part('z-proof', ['on', '未発送のみがオン。#1048と#1046の2件だけが表示された'])
    .replace('略図による記入例', '2026年12月13日　Chromium 158・720 × 446')
    .replace('合格（例）', '合格')
  return withPicker(`${head}<header class="band"><div class="in">
  <div class="brand"><span class="org">画面変更とテスト記録</span><span class="tag">架空の店舗デモ</span></div>
  <h1>未発送だけを表示</h1>
  ${pair}
</div></header>
<section class="band" id="flow"><div class="in">
  <h2>絞り込みの流れ</h2>
  ${part('z-transfer')}
</div></section>
<section class="band" id="evidence"><div class="in">
  <h2>2件合格・1件未実施</h2>
  ${proof}
  <details class="more z-detail"><summary>T02　解除も合格</summary><div>オフに戻すと #1048 から #1045 までの4件が元の順に並びました。</div></details>
</div></section>
<section class="band" id="findings"><div class="in">
  <h2>T03　0件の場合は未実施</h2>
  ${part('z-steps')}
</div></section>
<footer class="band"><div class="in foot">デモ画面のみ検証。本番・通信は未確認。</div></footer>
</body>
</html>
`, 'celadon')
}
cli(import.meta.url, [], [], ([out]) => create(out, review()))
