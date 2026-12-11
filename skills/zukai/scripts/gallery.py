#!/usr/bin/env python3
"""部品の見本帳を作る。

assets/base.html の CSS と絵に、references/parts.md・parts-dev.md の HTML を全部並べた 1 枚のページを書き出す。
部品を足したり直したりしたら、これを作って check_explainer.py と snap.py にかける（全部の部品が PC とスマホで崩れないかを一度に見られる）。

使い方:
  python3 <このスキル>/scripts/gallery.py <出力.html> [--settings .zukai/settings.md] [--settings <プリセット.md>] [--new parts-dev.md] [--date 12/10]
  --settings  案件の設定・見せ方のプリセット（何度でも。あとのものが勝つ）。色・カラーバーの色の名前・ロゴと社名・足す絵をあてる
  --new       「追加」の札を付ける md（既定: なし）
  --date      札に添える日付（既定: なし）
"""
import argparse
import html
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = [("parts.md", "基本の部品"), ("parts-dev.md", "開発の説明に使う部品")]


def clean(text):
    """md の飾りを外し、〈〉の書きかけを中身の言葉だけにする。"""
    text = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", text)
    text = text.replace("**", "").replace("`", "")
    return strip_brackets(text)


def strip_brackets(text):
    return re.sub(r"〈([^〈〉]*)〉", r"\1", text)


def as_part(snippet):
    """見本の中に入れられる形にする（帯ごと写す例は、帯を箱に、見出しを h3 に替える）。"""
    s = strip_brackets(snippet)
    s = re.sub(r"<section\b", "<div", s).replace("</section>", "</div>")
    s = re.sub(r'\sid="[^"]*"', "", s) if "<section" in snippet else s
    return s.replace("<h2>", "<h3>").replace("</h2>", "</h3>")


def first_line(body):
    """見出しのすぐ下の、最初の文（表・箇条書き・コードは飛ばす）。"""
    for line in body.splitlines():
        t = line.strip()
        if t.startswith("```"):
            break
        if not t or t.startswith(("|", "-", "<", "（")):
            continue
        t = clean(t)
        return t if len(t) <= 90 else t[:88] + "…"
    return ""


def sections(md):
    parts = re.split(r"^## (.+)$", md, flags=re.M)
    for i in range(1, len(parts), 2):
        yield parts[i].strip(), parts[i + 1]


def table_marks(body):
    """記号の表のように、表の中に HTML があるときは、その HTML と意味を並べる。"""
    rows = []
    for line in body.splitlines():
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.strip("|").split("|")]
        if len(cells) < 3:
            continue
        m = re.search(r"`(<[^`]+>)`", cells[1])
        if m:
            h = m.group(1)
            o = re.fullmatch(r"<(\w+)[^>]*>", h)
            if o:  # 開きタグだけの例（<div class="cd wip"> など）は、中身を入れて閉じる
                h = f'{h}<span>例</span></{o.group(1)}>'
            rows.append(f'<div class="chk">{h}<span>{html.escape(clean(cells[2]))}</span></div>')
    return f'<div class="checks">{"".join(rows)}</div>' if rows else ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--new", default="")
    ap.add_argument("--settings", action="append", default=[])
    ap.add_argument("--date", default="")
    args = ap.parse_args()

    base = (ROOT / "assets" / "base.html").read_text(encoding="utf-8")
    head = base[: base.index("<header")]
    head = re.sub(r"<title>.*?</title>", "<title>図解の部品見本</title>", head, count=1)
    head = re.sub(
        r'<meta name="claude:search" content="[^"]*">',
        '<meta name="claude:search" content="図解の説明ページに使う部品を全部並べた見本帳。'
        '一周の図、シーケンス図、対照表、時系列の比べ、データの流れ、画面と帳票の見本、ソースの差分、表のつながり、状態の移り変わり、段取りの帯などを、'
        '色に意味を持たせて描く。PC とスマホの幅、明るい見た目と暗い見た目で崩れないかを確かめるためのページ。">',
        head,
        count=1,
    )
    head = re.sub(r"PICTURE 〈[^\n]*", "PICTURE every part of the kit, one band each, the loop figure first", head, count=1)
    sys.path.insert(0, str(ROOT / "scripts"))
    import zsettings
    conf = zsettings.read(args.settings)
    names = conf["names"] or ["シアン", "マゼンタ", "イエロー", "黒×黄"]
    extra_css = "\n".join(conf["css"])
    head = head.replace("</style>", ".gx{margin-top:20px}\n" + (extra_css + "\n" if extra_css else "") + "</style>", 1)
    # 絵の棚（自分・案件・設定とプリセットの絵のフォルダ）の絵を、絵の束に入れる（同じ名前は置き換え）
    import assets
    shelf = assets.shelf_symbols(pathlib.Path(args.out).resolve(), args.settings)
    head, _, _ = assets.apply_to(head, shelf)
    brand = ""
    if conf["logo"] or conf["org"]:
        img = ""
        if conf["logo"]:
            try:
                img = assets.logo(conf["logo"], conf["org"] or "ロゴ")
            except SystemExit as e:
                print(f"注意: {e}（ロゴなしで作る）")
        brand = (f'<div class="brand{" plate" if conf["plate"] else ""}">{img}'
                 + (f'<span class="org">{html.escape(conf["org"])}</span>' if conf["org"] else "") + "</div>")
    loop = base[base.index('<figure class="loop">') : base.index("</figure>") + len("</figure>")]
    loop = strip_brackets(loop)

    bands, nav = [], []
    n = 0
    for fname, group in FILES:
        md = (ROOT / "references" / fname).read_text(encoding="utf-8")
        is_new = fname == args.new
        for title, body in sections(md):
            blocks = re.findall(r"```html\n(.*?)```", body, flags=re.S)
            inner = "".join(f'<div class="gx">{as_part(b)}</div>' for b in blocks)
            if title == "最初の大きな図":
                inner = loop + inner
            if not inner:
                inner = table_marks(body)
            if not inner:
                continue
            n += 1
            sid = f"p{n}"
            badge = f'<span class="badge">{html.escape(args.date + " " if args.date else "")}追加</span> ' if is_new else ""
            lead = first_line(body)
            bands.append(
                f'<section class="band" id="{sid}"><div class="in">{badge}<span class="tag">{group}</span>'
                f"<h2>{html.escape(title)}</h2>"
                + (f'<p class="note">{html.escape(lead)}</p>' if lead else "")
                + f"{inner}</div></section>"
            )
            nav.append(f'<a href="#{sid}">{html.escape(title)}</a>')

    syms = re.findall(r'<symbol id="([^"]+)" viewBox="([^"]+)"', head)
    cells = ""
    for sid, vb in syms:
        if sid in shelf:
            kind, label = shelf[sid][0], shelf[sid][1]
        else:
            m = re.search(rf'<symbol id="{re.escape(sid)}"[^>]*data-label="([^"]*)"', head)
            kind, label = "標準", html.unescape(m.group(1)) if m else ""
        cells += (f'<div><svg viewBox="{vb}" aria-hidden="true"><use href="#{sid}"/></svg><code class="p">#{html.escape(sid)}</code>'
                  + (f"<span>{html.escape(label)}</span>" if label else "")
                  + (f'<span class="tag">{html.escape(kind)}</span>' if kind != "標準" else "") + "</div>")
    n_icons = len(syms)
    bands.append(
        '<section class="band" id="icons"><div class="in"><span class="tag">絵</span>'
        f"<h2>入っている絵は {n_icons} 種類。毎回描かずに、ここから使う</h2>"
        '<p class="note">使い方は &lt;use href="#名前"/&gt;。新しく描いた絵は棚（~/.zukai/icons か案件の .zukai/icons）に SVG で置くと、次から使える。札は「標準」以外の棚。</p>'
        f'<div class="icons" role="img" aria-label="ページに入っている絵 {n_icons} 種類の一覧">{cells}</div></div></section>'
    )
    nav.append('<a href="#icons">絵の一覧</a>')

    page = (
        head
        + '<header class="band"><div class="in">' + brand + '<div class="top"><div>'
        + "<h1>図解の部品見本</h1>"
        + f'<p class="lead">説明ページに使える部品 {n} 種類。中身に合うものを選んで写す</p>'
        + '<p class="meta">zukai の部品集から作ったページ（例の名前・数は説明のための架空のもの）</p>'
        + '</div><div class="bar" aria-label="色の見方">'
        + f'<div class="sw-c">自分の側<b>{html.escape(names[0])}</b></div><div class="sw-m">相手<b>{html.escape(names[1])}</b></div>'
        + f'<div class="sw-y">ファイル・変わる所<b>{html.escape(names[2])}</b></div><div class="sw-k">気をつける<b>{html.escape(names[3])}</b></div>'
        + "</div></div></div></header>"
        + '<nav class="nav" aria-label="部品へ移動">' + "".join(nav) + "</nav>"
        + "".join(bands)
        + '<footer class="band"><div class="in foot"><p>部品の HTML は references の parts.md・parts-dev.md、CSS と絵は assets/base.html。</p>'
        + '<p>作り直し: <code class="p">scripts/gallery.py 出力.html</code></p></div></footer>'
        + "</body>\n</html>\n"
    )
    pathlib.Path(args.out).write_text(page, encoding="utf-8")
    print(f"{args.out}: 部品 {n} 種類")


if __name__ == "__main__":
    sys.exit(main())
