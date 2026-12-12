#!/usr/bin/env python3
"""ロゴと絵（SVG）を、図解のページに入れられる形にする。ページは 1 枚の HTML で完結させるので、画像も中に埋め込む。

  python3 <このスキル>/scripts/assets.py apply <ページ.html> [--settings <プリセット.md>]...
      絵の棚（下）の絵を、ページの絵の束（最初の <defs>）に入れる。同じ名前の絵は棚のもので置き換える。
      ページを base.html から写したら、まずこれを 1 回かける
  python3 <このスキル>/scripts/assets.py list [--page <ページ.html>] [--settings <プリセット.md>]...
      使える絵の一覧（名前・何の絵か・どこの棚か）。毎回描く前に、ここに無いか見る
  python3 <このスキル>/scripts/assets.py logo <画像> [--alt 社名]
      ロゴの <img>（data: URI で中に埋め込んだもの）を出す。ヘッダーの .brand に入れる。SVG・PNG・JPEG・WebP
  python3 <このスキル>/scripts/assets.py preview <SVG> <出力.html>
      描いた絵を、いろいろな大きさと色・部品の中に置いた確かめ用のページにする（snap.py で撮って見る）
  python3 <このスキル>/scripts/assets.py icons <SVG かフォルダ>...
      SVG を <symbol> に直して出す（手で足したいとき）

絵の棚（あとのものが勝つ。同じ名前なら置き換わる）:
  1. 標準: assets/base.html の絵の束（プラグインに入っている。直さない）
  2. 自分: ~/.zukai/icons/*.svg（どの案件でも使う絵）
  3. 案件: <案件>/.zukai/icons/*.svg（その案件だけの絵。git に入れれば同じ案件の人も使える）
  4. 設定・プリセットの「絵のフォルダ:」
棚の SVG の名前（ファイル名）が絵の名前になる（英数字と - だけ）。<title> に書いた言葉が「何の絵か」になる。
"""
import argparse
import base64
import html
import mimetypes
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(HERE / "scripts"))
import zsettings  # noqa: E402

SYM = re.compile(r'<symbol id="([^"]+)"[^>]*>.*?</symbol>', flags=re.S)


def logo(path, alt):
    p = pathlib.Path(path).expanduser()
    if not p.is_file():
        sys.exit(f"ロゴが見つからない: {p}")
    mime = mimetypes.guess_type(p.name)[0] or ("image/svg+xml" if p.suffix.lower() == ".svg" else "")
    if not mime.startswith("image/"):
        sys.exit(f"画像ではない: {p}")
    data = base64.b64encode(p.read_bytes()).decode()
    return f'<img class="logo" src="data:{mime};base64,{data}" alt="{html.escape(alt or p.stem)}">'


def evidence(path, case, alt, expected, actual, status):
    """確認済みの静止画をケース単位で埋め込む。判定は入力値をそのまま使う。"""
    data = pathlib.Path(path).expanduser().read_bytes()
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        mime = "png"
    elif data.startswith(b"\xff\xd8\xff"):
        mime = "jpeg"
    elif data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        mime = "webp"
    else:
        raise ValueError("テスト画像は PNG / JPEG / WebP を指定してください")
    values = [case, alt, expected, actual, status]
    if any(not value.strip() for value in values):
        raise ValueError("ケース、代替文、期待、実際、判定は省略できません")
    case, alt, expected, actual, status = map(html.escape, values)
    payload = base64.b64encode(data).decode("ascii")
    return (f'<figure class="evidence"><figcaption><b>{case}</b><strong>{status}</strong>'
            f'<span>期待　{expected}</span><span>実際　{actual}</span></figcaption>'
            f'<img src="data:image/{mime};base64,{payload}" alt="{alt}"></figure>')


def safe_id(name):
    return re.sub(r"[^A-Za-z0-9_-]+", "-", name).strip("-").lower() or "icon"


def to_symbol(p):
    """SVG ファイル → (名前, 何の絵か, <symbol>)。読めなければ None。"""
    src = p.read_text(encoding="utf-8")
    src = re.sub(r"<\?xml.*?\?>|<!DOCTYPE.*?>|<!--.*?-->", "", src, flags=re.S)
    m = re.search(r"<svg\b([^>]*)>(.*)</svg>", src, flags=re.S | re.I)
    if not m:
        return None
    attrs, inner = m.group(1), m.group(2)
    vb = re.search(r'viewBox="([^"]+)"', attrs)
    if vb:
        viewbox = vb.group(1)
    else:
        w = re.search(r'width="([\d.]+)', attrs)
        h = re.search(r'height="([\d.]+)', attrs)
        viewbox = f"0 0 {w.group(1) if w else 24} {h.group(1) if h else 24}"
    t = re.search(r"<title>(.*?)</title>", inner, flags=re.S)
    label = html.unescape(t.group(1).strip()) if t else ""
    inner = re.sub(r"<title>.*?</title>", "", inner, flags=re.S).strip()
    sid = safe_id(p.stem)
    lab = f' data-label="{html.escape(label)}"' if label else ""
    return sid, label, f'<symbol id="{sid}" viewBox="{viewbox}"{lab}>{inner}</symbol>'


def shelves(page=None, settings=()):
    """[(棚の名前, フォルダ)]（あとのものが勝つ順）"""
    folder = zsettings.project_dir(pathlib.Path(page).resolve().parent) if page else None
    folder = folder or zsettings.project_dir(".")
    out = [("自分", pathlib.Path.home() / ".zukai" / "icons")]
    if folder:
        out.append(("案件", folder / "icons"))
    conf = zsettings.read([folder / "settings.md" if folder else None, *settings])
    for d in conf["icons"]:
        out.append(("設定・プリセット", d))
    return out


def shelf_symbols(page=None, settings=()):
    """{名前: (棚, 何の絵か, <symbol>)}（同じ名前は、あとの棚のもの）"""
    got = {}
    for kind, d in shelves(page, settings):
        if not d.is_dir():
            continue
        for f in sorted(d.glob("*.svg")):
            r = to_symbol(f)
            if r:
                got[r[0]] = (kind, r[1], r[2])
    return got


def apply_to(text, syms):
    """text の最初の <defs> に syms を入れる。(新しい text, 足した名前, 置き換えた名前)"""
    a = text.find("<defs>")
    b = text.find("</defs>", a)
    if a < 0 or b < 0:
        return text, [], []
    defs = text[a:b]
    added, replaced = [], []
    for sid, (_, _, sym) in syms.items():
        pat = re.compile(rf'<symbol id="{re.escape(sid)}"[^>]*>.*?</symbol>', flags=re.S)
        if pat.search(defs):
            defs = pat.sub(lambda m: sym, defs, count=1)
            replaced.append(sid)
        else:
            defs += "    " + sym + "\n"
            added.append(sid)
    return text[:a] + defs + text[b:], added, replaced


def preview(svg, out):
    r = to_symbol(pathlib.Path(svg).expanduser())
    if not r:
        sys.exit(f"SVG として読めない: {svg}")
    sid, label, sym = r
    base = (HERE / "assets" / "base.html").read_text(encoding="utf-8")
    head = base[: base.index("<header")]
    head = re.sub(r"<title>.*?</title>", f"<title>絵の見本 {sid}</title>", head, count=1)
    head, _, _ = apply_to(head, {sid: ("", label, sym)})
    vb = re.search(r'viewBox="([^"]+)"', sym).group(1)
    use = f'<svg viewBox="{vb}" style="width:{{w}}px;height:{{w}}px" aria-hidden="true"><use href="#{sid}"/></svg>'
    sizes = "".join(f'<div style="display:flex;flex-direction:column;align-items:center;gap:6px">{use.format(w=w)}<span class="note">{w}px</span></div>'
                    for w in (24, 40, 56, 120))
    colors = "".join(f'<div style="color:{c};display:flex;flex-direction:column;align-items:center;gap:6px">{use.format(w=56)}<span class="note">{n}</span></div>'
                     for c, n in (("var(--ink)", "字の色"), ("var(--c)", "1 つ目の色"), ("var(--m)", "2 つ目の色"), ("var(--sub)", "薄い")))
    inparts = (f'<span class="nd"><svg class="ic"><use href="#{sid}"/></svg>ふつうの箱</span> '
               f'<span class="nd c"><svg class="ic"><use href="#{sid}"/></svg>自分の側</span> '
               f'<span class="nd m"><svg class="ic"><use href="#{sid}"/></svg>相手</span>')
    page = (head + f'<section class="band"><div class="in"><h2>#{html.escape(sid)}　{html.escape(label)}</h2>'
            f'<div style="display:flex;gap:32px;align-items:end;flex-wrap:wrap;margin-top:20px">{sizes}</div>'
            f'<div style="display:flex;gap:32px;flex-wrap:wrap;margin-top:28px">{colors}</div>'
            f'<div style="margin-top:28px">{inparts}</div></div></section></body></html>\n')
    pathlib.Path(out).write_text(page, encoding="utf-8")
    print(f"{out}: snap.py で 1280 と --dark を撮って、小さくても形がわかるか・色が変わるか・線の太さがほかの絵とそろうかを見る")


def listing(page, settings):
    rows = {}
    for m in SYM.finditer((HERE / "assets" / "base.html").read_text(encoding="utf-8")):
        lab = re.search(r'data-label="([^"]*)"', m.group(0))
        rows[m.group(1)] = ("標準", html.unescape(lab.group(1)) if lab else "")
    for sid, (kind, label, _) in shelf_symbols(page, settings).items():
        rows[sid] = (kind + ("（標準を置き換え）" if sid in rows else ""), label)
    for sid, (kind, label) in rows.items():
        print(f"#{sid}\t{kind}\t{label}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("apply")
    p.add_argument("page")
    p.add_argument("--settings", action="append", default=[])
    p = sub.add_parser("list")
    p.add_argument("--page")
    p.add_argument("--settings", action="append", default=[])
    p = sub.add_parser("evidence", help="確認した画像と結果を埋め込む")
    p.add_argument("file")
    for key in ("case", "alt", "expected", "actual", "status"):
        p.add_argument("--" + key, required=True)
    p = sub.add_parser("logo")
    p.add_argument("file")
    p.add_argument("--alt", default="")
    p = sub.add_parser("preview")
    p.add_argument("svg")
    p.add_argument("out")
    p = sub.add_parser("icons")
    p.add_argument("paths", nargs="+")
    a = ap.parse_args()
    if a.cmd == "apply":
        page = pathlib.Path(a.page)
        text, added, replaced = apply_to(page.read_text(encoding="utf-8"), shelf_symbols(page, a.settings))
        page.write_text(text, encoding="utf-8")
        print(f"棚の絵: 足した {len(added)}（{'・'.join(added) or 'なし'}）、置き換えた {len(replaced)}（{'・'.join(replaced) or 'なし'}）")
    elif a.cmd == "list":
        listing(a.page, a.settings)
    elif a.cmd == "preview":
        preview(a.svg, a.out)
    elif a.cmd == "evidence":
        try:
            print(evidence(a.file, a.case, a.alt, a.expected, a.actual, a.status))
        except (ValueError, OSError) as exc:
            ap.error(str(exc))
    elif a.cmd == "logo":
        print(logo(a.file, a.alt))
    else:
        for x in a.paths:
            q = pathlib.Path(x).expanduser()
            for f in (sorted(q.glob("*.svg")) if q.is_dir() else [q]):
                r = to_symbol(f)
                print(f"    {r[2]}" if r else f"<!-- SVG として読めない: {html.escape(f.name)} -->")
    return 0


if __name__ == "__main__":
    sys.exit(main())
