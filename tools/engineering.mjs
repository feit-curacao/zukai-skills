import path from 'node:path'
import { root, cli, create, read } from '../skills/zukai/scripts/common.mjs'
import { template } from '../skills/zukai/scripts/page.mjs'
import { withPicker } from '../skills/zukai/scripts/palettes.mjs'

export function engineering() {
  const { source } = template('engineering.html', { standard: true, palette: 'indigo' })
  const head = source.split('<header')[0]
    .replace(/<title>.*?<\/title>/, '<title>開発の質問に図で答える</title>')
    .replace(/<meta name="claude:search".*?>/, '<meta name="claude:search" content="開発の問いごとに、図や表で結論を示す短い回答例。">')
    .replace(/PICTURE 〈.*/, 'PICTURE Short engineering answers with evidence on demand')
  const cases = [...read(path.join(root, 'references/engineering.md')).matchAll(/```html\n([\s\S]*?)```/g)]
  return withPicker(`${head}<header class="band"><div class="in">
  <div class="brand"><span class="org">開発の回答例</span><span class="tag">独立した架空の${cases.length}例</span></div>
  <h1>図で答える、開発の質問</h1>
</div></header>
<main class="band"><div class="in z-board">
${cases.map(m => m[1].trim()).join('\n')}
</div></main>
</body>
</html>
`, 'indigo')
}
cli(import.meta.url, [], [], ([out]) => create(out, engineering()))
