/** README の完成例を、標準のひな形と公開する部品から組み立てる。 */
import path from 'node:path'
import { root, cli, create, read } from '../skills/zukai/scripts/common.mjs'
import { template } from '../skills/zukai/scripts/page.mjs'

export function sample() {
  const { source } = template('shipping.html', { standard: true })
  const header = source.split('<header')[0]
    .replace(/<title>.*?<\/title>/, '<title>出荷通知の自動化｜改修報告のサンプル</title>')
    .replace(/<meta name="claude:search".*?>/, '<meta name="claude:search" content="出荷通知の登録を自動化した架空の改修報告です。送信までの流れ、短縮した時間の内訳と確認結果を示します。">')
    .replace(/PICTURE 〈.*/, 'PICTURE Dispatch to email, elapsed time and verification')
  const parts = read(path.join(root, 'references/parts-data.md')).split('```html\n').slice(1)
    .map(s => s.split('```')[0].trim())
  const part = key => {
    const match = parts.filter(html => html.includes(key))
    if (match.length !== 1) throw Error('部品を一つに特定できません ' + key)
    return match[0]
  }
  return `${header}<header class="band"><div class="in">
  <div class="brand"><span class="org">改修報告</span><span class="tag">架空のサンプル</span></div>
  <h1>出荷通知を自動化</h1>
  ${part('z-impact')}
</div></header>
<section class="band" id="how"><div class="in">
  <h2>出荷と同時に、通知を登録</h2>
  ${part('z-route')}
</div></section>
<section class="band" id="time"><div class="in">
  <h2>短くなったのは、登録までの待ち時間</h2>
  <p class="note">斜線は手作業を待つ時間、色の帯は送信処理。両方とも同じ30分の目盛りです。</p>
  ${part('z-times')}
  <details class="more"><summary>変更したコードを見る</summary>
    <div><figure class="diff"><figcaption><code>shipping.js</code><span class="tag">説明用の擬似コード</span></figcaption>
      <div class="code">
        <div class="del">onManualRequest(sendNotice)</div>
        <div class="add">onShipmentConfirmed(shipment =&gt; {</div>
        <div class="add">  enqueueOnce(shipment.id, sendNotice)</div>
        <div class="add">})</div>
      </div>
    </figure></div>
  </details>
</div></section>
<section class="band" id="tests"><div class="in">
  <h2>送信テストは2件合格。受信は未確認</h2>
  ${part('z-results')}
  <p class="note">次の確認　実機でメールを開き、追跡リンクの宛先を照合します。</p>
</div></section>
<footer class="band"><div class="in foot">zukai　／　説明用の架空例です。時刻・差分・テスト結果は実測値ではありません。</div></footer>
</body>
</html>
`
}

cli(import.meta.url, [], [], ([out]) => create(out, sample()))
