import fs from 'node:fs'
import { base, cli, expand, read } from './common.mjs'

const from = '<!-- zukai:本文ここから'
const to = '<!-- zukai:本文ここまで -->'
const keep = / *<!--[ \t]*一周の図を残す[ \t]*-->[ \t]*\n?/
const region = page => {
  const a = page.indexOf(from), b = page.indexOf(to)
  return a < 0 || b < a ? null : [page.indexOf('\n', a) + 1, b]
}

/** 複製したひな形の「本文ここから〜ここまで」を、本文のファイルで置き換える。
 *  本文は 大きな図 → nav → 区切り → footer の順。header の閉じタグはこちらで足す。 */
export function fill(page, body) {
  const here = region(page)
  if (!here) throw Error('本文の目印がありません')
  const [start, b] = here
  // ひな形の例のままの頁だけ置き換える。書いた本文は消さない
  const template = read(base)
  if (page.slice(start, b) !== template.slice(...region(template))) throw Error('本文はもう書いてあります。直す所だけを編集してください')
  if (body.includes('</header>')) throw Error('本文に </header> は書きません')
  const cut = body.search(/^<(nav|section|main|footer)\b/m)
  if (cut < 0) throw Error('行頭の <nav・<section・<footer がありません')
  let top = body.slice(0, cut)
  if (keep.test(top)) {
    const loop = page.slice(start, b).match(/ *<figure class="loop">[\s\S]*?<\/figure>\n/)?.[0]
    if (!loop) throw Error('一周の図がありません')
    top = top.replace(keep, () => loop)
  }
  const written = `${top}  </div>\n</header>\n\n${body.slice(cut).trimEnd()}\n`
  if (keep.test(body) && !written.includes('<figure class="loop"')) throw Error('一周の図が残りません。目印は大きな図の場所（nav より前）に書いてください')
  return page.slice(0, start) + written + page.slice(b)
}
cli(import.meta.url, [], [], ([page, body]) => {
  if (fs.realpathSync(expand(page)) === fs.realpathSync(base)) throw Error('ひな形 base.html には書きません。複製した頁を指定してください')
  fs.writeFileSync(expand(page), fill(read(page), read(body)))
  console.log(page)
})
