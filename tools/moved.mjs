/** 分ける前（指定の commit）の説明の行が、今の references/ に全部あるかを数える。
 *  node tools/moved.mjs <比べる commit> */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { root, read } from '../skills/zukai/scripts/common.mjs'

const rev = process.argv[2]
if (!rev) {
  console.error('使い方: node tools/moved.mjs <比べる commit>（references/ を 1 部品 1 file に分ける前の版）')
  process.exit(1)
}
const before = f => execFileSync('git', ['show', `${rev}:skills/zukai/references/${f}`], { cwd: root, encoding: 'utf8' })
const dir = path.join(root, 'references')
const now = new Set(fs.readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.md'))
  .flatMap(f => read(path.join(dir, f)).split('\n')))
const all = [...now].join('\n')

// 行ではなく、地図や索引の形へ書き換えた行。理由ごとに数える
const rewritten = [
  ['目次（地図・索引に置き換え）', f => /^(parts|parts-dev|recipes)\.md$/.test(f), l => /^(目次|- (共通|比べる|流れ|ソース|仕様|DB|段取り))/.test(l)],
  ['分ける前の file の題と入口の説明（地図の頭に置き換え）', f => f.startsWith('parts'), l => /^(# |中身に合う部品を選んで|クラス名は短いので)/.test(l)],
  ['中身に合う図の表（地図の列へ。見せたいことは地図の 1 列目）', f => f === 'make.md', l => /^(\|.*(基本|開発|数値)? *\||## (中身に合う図|ページの型))/.test(l) && !/^\| (比べるもの|順番・時間|場面・項目|流れ・構造|同じ形|3 つ以上|条件 ×|数・量|前後の時間|時間に沿|内訳|値・設定|置き場・持ち主|---)/.test(l)],
  ['読む先が変わった案内の行（手順を書き直した）', () => true, () => false],
]
const changed = {
  'make.md': ['2. `style.md` を読み', '4. 結論と根拠', '- 新規は `runtime.md`', '- `assets/base.html` の例を', '- 図は下表から', 'よく作るページは `recipes.md`', '基本＝`parts.md`', 'ここに無い中身は', '4. **記号をそろえる**'],
  'runtime.md': ['3. **作る**', '4. **絵と画像**', '5. **見本**', '6. **点検**'],
  'recipes.md': ['部品の場所: ', '| 頭 | 〈案 A〉を勧める', '| 1 | 違うのは〈ここ〉だけ'],
  'engineering.md': ['- 画面の追加位置'],
  'style.md': ['| 色の組 | 案件の既定の色 |', '## 絵（アイコン）', '## 色の組', '保存の場所となくさないために:', '色を 1〜2 色使い'],
}

let missing = 0
const skipped = {}
for (const file of ['parts.md', 'parts-dev.md', 'parts-data.md', 'parts-screen.md', 'recipes.md', 'engineering.md', 'style.md', 'make.md', 'runtime.md']) {
  let total = 0, lost = 0
  for (const line of before(file).split('\n')) {
    if (!line.trim()) continue
    total++
    if (now.has(line)) continue
    const rule = rewritten.find(([, on, hit]) => on(file) && hit(line))
    // 先頭の番号や記号を外した本文が、そのまま別の場所にあれば移しただけ
    const moved = line.length > 20 && all.includes(line.replace(/^(\d+\. \*\*[^*]+\*\*。|- )/, ''))
    if (moved) continue
    const reason = rule?.[0] || (changed[file]?.some(k => line.startsWith(k)) ? rewritten.at(-1)[0] : null)
    if (reason) { (skipped[reason] ||= []).push(`${file}: ${line.slice(0, 70)}`); continue }
    lost++
    console.log('欠け', file, line)
  }
  missing += lost
  console.log(`${file}\t${total} 行\t欠け ${lost}`)
}
console.log('\n書き換えた行（欠けに数えない）')
for (const [reason, lines] of Object.entries(skipped)) console.log(`\n■ ${reason}: ${lines.length} 行\n  ` + lines.join('\n  '))
console.log(`\n欠け ${missing} 行`)
process.exitCode = missing ? 1 : 0
