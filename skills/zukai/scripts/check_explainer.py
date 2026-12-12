#!/usr/bin/env python3
"""図解ページ（HTML）を、公開する前に点検する（ブラウザーを使わない速い点検）。

  python3 <このスキル>/scripts/check_explainer.py <page.html> [--long 90] [--settings <プリセット.md>]

見ること:
  ✕（直してから公開）: タグの閉じ忘れ・閉じすぎ、同じ id が 2 つ、#id の行き先が無い、
      <title>・viewport・claude:search が無い、動くのに prefers-reduced-motion が無い、
      設定（.zukai/settings.md）とプリセットの「止める言葉」・パスワードや接続文字列らしきもの
  △（見直す）: 長い文（--long 字より長い 1 かたまり）、図の無い区切り、見出しが結論になっていない、
      説明（aria-label）の無い SVG、ページの中で style= で足した余白
  一覧: 区切りの見出し（＝目次。これだけ読んで話が通じるか確かめる）と、区切りごとの字数
"""
import argparse
import base64
import binascii
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import zsettings  # noqa: E402
from html.parser import HTMLParser

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}
# 文のかたまりとして長さを見る要素・クラス
TEXT_TAGS = {"p", "li", "figcaption", "td", "th", "dd", "dt"}
TEXT_CLASSES = {"note", "lead", "warn", "done", "chk", "cap", "step", "best", "sc", "meta"}
# 図とみなす要素・クラス（区切りに 1 つも無ければ「図の無い区切り」）
GRAPHIC_CLASSES = {
    "seq", "two", "three", "four", "panel", "grid4", "six", "cards", "fstrip", "papers", "paper", "sched",
    "flow", "bins", "hb", "enc", "cau", "tiles", "vs", "tline", "steps", "files", "sq", "loop", "swrow",
    "mbox", "out", "checks", "ask", "scroll",
    # parts-dev.md の部品
    "cmp", "tcmp", "flip", "zm", "pipe", "arch", "lanes", "chl", "diff", "tree", "ring", "cause", "shot", "win",
    "evidence", "sheet", "stm", "dec", "mx", "er", "trace", "dt", "qry", "run", "stage", "time", "gantt", "choose", "quad", "gloss", "icons",
}


SECRET_PATTERNS = [
    r"(?i)password\s*[=:]", r"(?i)pwd\s*=", r"(?i)user id\s*=", r"(?i)data source\s*=", r"パスワード\s*[:：=]",
]
WEAK_HEADING = re.compile(r"(について|の説明|の概要|の詳細|まとめ|一覧)$")


class Checker(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []          # [tag, line, attrs, text_start, is_text_block]
        self.texts = []          # 本文の断片（style・script・svg の中を除く）
        self.errors, self.warns = [], []
        self.ids, self.refs = {}, []
        self.title = ""
        self.meta = {}
        self.in_skip = 0
        self.svg_depth = 0
        self.sections = []       # [見出し, 字数, 図があるか, 行]
        self.cur = None
        self.h_cap = None
        self.long_blocks = []
        self.svgs_without_label = []
        self.svg_open = None
        self.long_limit = 90
        self.inline_space = []   # style= で余白を足した行（図の SVG の中は除く）

    def check_image(self, attrs, line):
        if not (attrs.get("alt") or "").strip():
            self.errors.append(f"{line} 行: 画像の代替文が無い")
        src = attrs.get("src") or ""
        prefix, _, payload = src.partition(",")
        if not re.fullmatch(r"data:image/(?:png|jpeg|webp|svg\+xml);base64", prefix):
            self.errors.append(f"{line} 行: 画像を埋め込む（外部 URL・ローカルパス不可）")
            return
        try:
            if not base64.b64decode(payload, validate=True):
                raise ValueError()
        except (ValueError, binascii.Error):
            self.errors.append(f"{line} 行: 埋め込んだ画像のデータが空か不正")

    # ---- タグ ----
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        line = self.getpos()[0]
        if tag == "img":
            self.check_image(a, line)
        if "id" in a and a["id"]:
            if a["id"] in self.ids:
                self.errors.append(f"{line} 行: id「{a['id']}」が 2 つある（{self.ids[a['id']]} 行にも）")
            else:
                self.ids[a["id"]] = line
        for k in ("href", "xlink:href"):
            v = a.get(k) or ""
            if v.startswith("#") and len(v) > 1:
                self.refs.append((v[1:], line))
        for v in a.values():
            for m in re.finditer(r"url\(#([^)]+)\)", v or ""):
                self.refs.append((m.group(1), line))
        if tag == "meta":
            if a.get("name"):
                self.meta[a["name"]] = a.get("content", "")
        if tag in ("style", "script"):
            self.in_skip += 1
        if self.svg_depth == 0 and tag != "svg" and re.search(r"(?:^|;)\s*(?:margin|padding|gap|row-gap|column-gap)[\w-]*\s*:", a.get("style") or ""):
            self.inline_space.append(line)
        if tag == "svg":
            if self.svg_depth == 0:
                # 文字の入った図だけ説明を求める（文字の無い小さなアイコンは飾り）
                self.svg_open = [line, bool(a.get("aria-label")) or a.get("aria-hidden") == "true", False]
            self.svg_depth += 1
        if tag == "text" and self.svg_depth and self.svg_open:
            self.svg_open[2] = True
        if tag == "section" or tag == "header":
            self.cur = ["（見出しなし）" if tag == "section" else "（ページの頭）", 0, False, line]
            self.sections.append(self.cur)
        cls = set((a.get("class") or "").split())
        if self.cur is not None and (cls & GRAPHIC_CLASSES or (tag == "svg" and a.get("aria-hidden") != "true") or tag == "table"):
            self.cur[2] = True
        if tag in ("h2",) and self.cur is not None:
            self.h_cap = len(self.texts)
        if tag in VOID:
            return
        is_block = tag in TEXT_TAGS or bool(cls & TEXT_CLASSES)
        self.stack.append([tag, line, a, len(self.texts), is_block])

    def handle_startendtag(self, tag, attrs):
        # <path .../> など。開いて閉じたことにする
        a = dict(attrs)
        line = self.getpos()[0]
        if tag == "img":
            self.check_image(a, line)
        if "id" in a and a["id"]:
            if a["id"] in self.ids:
                self.errors.append(f"{line} 行: id「{a['id']}」が 2 つある")
            else:
                self.ids[a["id"]] = line
        for k in ("href", "xlink:href"):
            v = a.get(k) or ""
            if v.startswith("#") and len(v) > 1:
                self.refs.append((v[1:], line))
        for v in a.values():
            for m in re.finditer(r"url\(#([^)]+)\)", v or ""):
                self.refs.append((m.group(1), line))
        if tag == "meta" and a.get("name"):
            self.meta[a["name"]] = a.get("content", "")

    def handle_endtag(self, tag):
        line = self.getpos()[0]
        if tag in VOID:
            return
        if not self.stack:
            self.errors.append(f"{line} 行: </{tag}> に対応する開きタグが無い")
            return
        if self.stack[-1][0] != tag:
            names = [s[0] for s in self.stack]
            if tag in names:
                while self.stack and self.stack[-1][0] != tag:
                    t = self.stack.pop()
                    self.errors.append(f"{t[1]} 行: <{t[0]}> が閉じていない（{line} 行の </{tag}> の前）")
            else:
                self.errors.append(f"{line} 行: </{tag}> に対応する開きタグが無い（いま開いているのは <{self.stack[-1][0]}>）")
                return
        t = self.stack.pop()
        if tag in ("section", "header"):
            self.cur = None
        if tag in ("style", "script"):
            self.in_skip -= 1
        if tag == "svg":
            self.svg_depth -= 1
            if self.svg_depth == 0 and self.svg_open:
                if self.svg_open[2] and not self.svg_open[1]:
                    self.svgs_without_label.append(self.svg_open[0])
                self.svg_open = None
        if tag == "h2" and self.cur is not None and self.h_cap is not None:
            self.cur[0] = re.sub(r"\s+", " ", "".join(self.texts[self.h_cap:])).strip()
            self.h_cap = None
        if t[4] and not any(s[4] for s in self.stack):
            body = re.sub(r"\s+", "", "".join(self.texts[t[3]:]))
            if len(body) > self.long_limit:
                self.long_blocks.append((t[1], len(body), body[:40]))

    def handle_data(self, data):
        if self.in_skip:
            return
        if not self.svg_depth and self.stack and self.stack[-1][0] == "title":
            self.title += data
            return
        if self.svg_depth:
            # 図の中の文字は字数に数えない（図のラベル）
            return
        self.texts.append(data)
        if self.cur is not None:
            self.cur[1] += len(re.sub(r"\s+", "", data))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("html")
    ap.add_argument("--long", type=int, default=90, help="長い文とみなす字数（空白を除く）。既定 90")
    ap.add_argument("--dense", type=int, default=300, help="文字が多い区切りとみなす字数（図のラベルを除く）。既定 300")
    ap.add_argument("--settings", action="append", default=[],
                    help="設定・プリセットのファイル（何度でも）。案件の .zukai/settings.md はページのフォルダから上へ探して自動で足す")
    a = ap.parse_args()
    src = open(a.html, encoding="utf-8").read()
    project = zsettings.find_project(pathlib.Path(a.html).resolve().parent) or zsettings.find_project(pathlib.Path.cwd())
    for setting in a.settings:
        if not pathlib.Path(setting).expanduser().is_file():
            ap.error(f"設定が見つかりません: {setting}")
    conf = zsettings.read([project, *a.settings])
    c = Checker()
    c.long_limit = a.long
    c.feed(src)
    c.close()
    for t in c.stack:
        c.errors.append(f"{t[1]} 行: <{t[0]}> が最後まで閉じていない")

    if not c.title.strip():
        c.errors.append("<title> が無い")
    if "viewport" not in c.meta:
        c.errors.append('<meta name="viewport"> が無い（スマホで崩れる）')
    cs = c.meta.get("claude:search")
    if cs is None:
        c.errors.append('<meta name="claude:search"> が無い（Artifact の決まり。<title> のすぐ後に 2〜4 文）')
    elif len(cs) > 600 or "〈" in cs:
        c.errors.append("claude:search が 600 字を超えている、または〈〉の書きかけが残っている")
    for name, line in c.refs:
        if name not in c.ids:
            c.errors.append(f"{line} 行: #{name} への参照があるのに、その id が無い")
    if re.search(r"<animate|@keyframes|animation\s*:", src) and "prefers-reduced-motion" not in src:
        c.errors.append("動きがあるのに prefers-reduced-motion で止める指定が無い")
    for w in conf["stop"]:
        for m in re.finditer(re.escape(w), src):
            c.errors.append(f"{src.count(chr(10), 0, m.start()) + 1} 行: 「{w}」は設定の止める言葉")
    for pat in SECRET_PATTERNS:
        for m in re.finditer(pat, src):
            c.errors.append(f"{src.count(chr(10), 0, m.start()) + 1} 行: パスワード・接続文字列らしきもの（{m.group(0)}）。資料に書かない")
    left = re.findall(r"〈[^〉]{0,40}〉", re.sub(r"<style>.*?</style>", "", src, flags=re.S))
    if left:
        c.errors.append(f"テンプレートの〈〉が {len(left)} か所残っている（例: {left[0]}）")

    for line in c.svgs_without_label:
        c.warns.append(f"{line} 行: 文字の入った <svg> に role=\"img\" と aria-label（図が言っていることを 1 文で）が無い")
    if c.inline_space:
        c.warns.append(f"{'・'.join(map(str, c.inline_space[:8]))} 行: style= で余白を足している → 部品の余白（--gap-fig・--gap-note）にまかせる。合わないなら部品の CSS を直す（同じ段の間がばらばらになる）")
    for line, n, head in c.long_blocks:
        c.warns.append(f"{line} 行: 長い文（{n} 字）「{head}…」→ 図に分けるか、根拠の md に回す")
    for h, n, g, line in c.sections:
        if h.startswith("（"):
            continue
        if not g:
            c.warns.append(f"{line} 行: 区切り「{h}」に図が無い")
        if n > a.dense:
            c.warns.append(f"{line} 行: 区切り「{h}」の文字が多い（{n} 字）→ 区切りを分けるか、細かいことは .more か md へ")
        if WEAK_HEADING.search(h):
            c.warns.append(f"{line} 行: 見出し「{h}」が結論になっていない（「〜について」ではなく、言いたいことを一文で）")

    print("■ 目次（区切りの見出し・本文の字数。図のラベルは数えない）")
    total = 0
    for h, n, g, line in c.sections:
        total += n
        print(f"  {n:>5} 字  {'図あり' if g else '図なし'}  {h}")
    print(f"  合計 {total} 字")
    for label, items in (("✕ 直してから公開", c.errors), ("△ 見直す", c.warns)):
        if items:
            print(f"\n■ {label}（{len(items)} 件）")
            for it in items:
                print(f"  {it}")
    if not c.errors and not c.warns:
        print("\n問題なし")
    return 1 if c.errors else 0


if __name__ == "__main__":
    sys.exit(main())
