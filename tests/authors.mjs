import { execFileSync } from 'node:child_process'
import { cli } from '../skills/zukai/scripts/common.mjs'

export function agentIdentity(line) {
  const email = (line.match(/<([^<>]+)>/)?.[1] || line).trim().toLowerCase()
  return /^noreply@(?:openai|anthropic)\.com$/.test(email) ||
    /^(?:\d+\+)?(?:claude|codex|claude-code|chatgpt-codex-connector)(?:\[bot\])?@users\.noreply\.github\.com$/.test(email)
}
cli(import.meta.url, [], [], ([base, head]) => {
  if (![base, head].every(ref => /^[0-9a-f]{40}$/.test(ref))) throw Error('コミット ID を取得できません')
  const revision = /^0+$/.test(base) ? head : base + '..' + head
  const format = '%H%x00%an <%ae>%n%cn <%ce>%n%(trailers:key=Co-authored-by,valueonly,unfold)%x00'
  const log = execFileSync('git', ['log', '--format=' + format, revision], { encoding: 'utf8' }).split('\0')
  for (let i = 1; i < log.length; i += 2) {
    if (log[i].split('\n').some(agentIdentity)) throw Error('生成 AI の名義を確認してください ' + log[i - 1].trim())
  }
})
