## 呼び出しの木

どこから何が呼ばれるか。画面の行き来・フォルダの中にも使える。

```html
<ul class="tree">
  <li><span class="nd c"><svg class="ic"><use href="#win"/></svg>注文入力</span>
    <ul>
      <li><span class="nd">確定（on_confirm）</span>
        <ul>
          <li><span class="nd">保存</span></li>
          <li><span class="nd on">send_csv</span><span class="tg">ここを直す</span></li>
        </ul>
      </li>
      <li><span class="nd off">閉じる（on_close）</span><span class="note">関係なし</span></li>
    </ul>
  </li>
</ul>
```
