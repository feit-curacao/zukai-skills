## 表の定義

1 つの表の列を、型・空・既定・キー・意味まで見せる。欄の順は固定（列・型・空・既定・キー・意味）。無い欄は `<td></td>` のまま（「—」になる）。狭い幅では 1 列が 1 枚の札になる。

```html
<table class="coldef">
  <caption>注文<code>orders</code></caption>
  <thead><tr><th>列</th><th>型</th><th>空</th><th>既定</th><th>キー</th><th>意味</th></tr></thead>
  <tbody>
    <tr><td>id</td><td>bigint</td><td>不可</td><td></td><td>主</td><td>注文の番号</td></tr>
    <tr class="add"><td>address_id</td><td>bigint</td><td>可</td><td></td><td>外部 addresses.id</td><td>届け先。空は会社の住所へ</td></tr>
    <tr class="chg"><td>status</td><td><span class="delta"><s>char(1)</s><i>→</i><b>varchar(20)</b></span></td><td>不可</td><td>'new'</td><td></td><td>注文の状態</td></tr>
    <tr class="del"><td>fax_flag</td><td>tinyint</td><td>不可</td><td>0</td><td></td><td>FAX で受けた印</td></tr>
  </tbody>
</table>
```

`tr` の `add` `chg` `del` で、追加・変更・削除の札が付く。型や既定が変わる時は、その欄を `.delta` で前 → 後に。名前・型・空・既定は実際の DDL か migration から写し、推した物は書かない。
