#!/usr/bin/env python3
"""図解ページを Chrome か Edge の画面なしモードで開き、見た目を確かめる。

  python3 <このスキル>/scripts/snap.py <page.html> [--widths 1280,400] [--out DIR] [--dark] [--browser PATH]
  python3 <このスキル>/scripts/snap.py <page.html> --pdf <出力.pdf>     （印刷の見た目で PDF にする。ナビと動きは消える）

すること（幅ごと）:
  1. ページを開いて測る: 横にはみ出した要素（横スクロールの原因・切れて見えない部分）、
     13px より小さい文字、縮んで読めなくなる SVG の文字、ページの高さ、
     同じ段なのに間がそろわない所（縦に並ぶ同じ形の部品 3 つ以上、箇条・木の項目は入れ子をまたいで）
  2. 上から順に区切ってスクリーンショットを撮る（PNG。開いて目で見る）

ブラウザー: --browser か環境変数 ZUKAI_BROWSER で指定。無ければ macOS・Linux・Windows の Chrome・Edge・Chromium を探し、
WSL では Windows の Edge・Chrome も使う。プロファイルはふだんのものとは別（一時フォルダの zukai-snap）。
画面なしモードは窓を 500px より狭くできないので、ページを指定の幅の iframe に入れて開く（スマホ幅も正しく測れる）。
ページの写しは --out のフォルダに置く（元のファイルは書き換えない）。
"""
import argparse
import html
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

MAC_BROWSERS = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
]
WIN_BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]
LINUX_NAMES = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "microsoft-edge-stable"]
WSL_BROWSERS = [
    "/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/mnt/c/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe",
]

MEASURE_JS = r"""
<script>
window.addEventListener('load',function(){(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){
  function sel(e){var s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;var c=e.getAttribute('class');if(c)s+='.'+c.trim().split(/\s+/).join('.');return s}
  function inScroller(e){for(var p=e.parentElement;p&&p!==document.body;p=p.parentElement){var o=getComputedStyle(p).overflowX;if(o==='auto'||o==='scroll'||o==='hidden'||o==='clip')return true}return false}
  function txt(e){var t='';e.childNodes.forEach(function(n){if(n.nodeType===3)t+=n.textContent});return t.replace(/\s+/g,' ').trim()}
  var W=document.documentElement.clientWidth,over=[],small=[],svgsmall=[];
  document.querySelectorAll('body *').forEach(function(e){
    var inSvg=e.closest('svg');
    if(inSvg&&e.tagName.toLowerCase()!=='svg')return;
    var r=e.getBoundingClientRect();
    if(!r.width||!r.height)return;
    if((r.right>W+1||r.left<-1)&&!inScroller(e))over.push(sel(e)+' ('+Math.round(r.left)+'..'+Math.round(r.right)+'px)');
    if(!inSvg){var t=txt(e);if(t){var fs=parseFloat(getComputedStyle(e).fontSize);if(fs<12.5)small.push(sel(e)+' '+fs+'px「'+t.slice(0,20)+'」')}}
  });
  document.querySelectorAll('svg text').forEach(function(t){
    var s=t.ownerSVGElement;while(s&&s.ownerSVGElement)s=s.ownerSVGElement;
    if(!s||!s.viewBox||!s.viewBox.baseVal||!s.viewBox.baseVal.width)return;
    var w=s.getBoundingClientRect().width;if(!w)return;
    var fs=parseFloat(getComputedStyle(t).fontSize)*w/s.viewBox.baseVal.width;
    if(fs<11)svgsmall.push(Math.round(fs*10)/10+'px「'+t.textContent.trim().slice(0,20)+'」')
  });
  // 同じ段の間: 縦に並ぶ同じ形の兄弟（3 つ以上。グリッドの中は gap でそろうので見ない）と、箇条・木の項目（入れ子をまたいで、見えている中身どうし）の間がそろっているか。
  // 箱どうしは 2px、文字の中身どうしは字の高さの測り誤差があるので 4px を超える違いで出す
  var uneven=[];
  function shown(e){var cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||cs.position==='absolute'||cs.position==='fixed')return false;var r=e.getBoundingClientRect();return r.width>0&&r.height>0}
  function sig(e){return e.tagName+'.'+(e.getAttribute('class')||'').trim().split(/\s+/).sort().join('.')}
  function gapsOf(rs){var g=[];for(var i=1;i<rs.length;i++){var a=rs[i-1],b=rs[i];if(b.top>=a.bottom-1&&b.left<a.right&&a.left<b.right)g.push(Math.round(b.top-a.bottom))}return g}
  function judge(where,g,tol){if(g.length<2)return;var lo=Math.min.apply(null,g),hi=Math.max.apply(null,g);if(hi-lo>tol){var u=[];g.forEach(function(x){if(u.indexOf(x)<0)u.push(x)});uneven.push(where+' 間が '+u.join('・')+'px')}}
  function label(li){var r=null;li.childNodes.forEach(function(n){
    if(n.nodeType===1){if(n.tagName==='UL'||n.tagName==='OL'||!shown(n))return}else if(n.nodeType!==3||!n.textContent.trim())return;
    var rg=document.createRange();rg.selectNode(n);var b=rg.getBoundingClientRect();if(!b.width||!b.height)return;
    r=r?{top:Math.min(r.top,b.top),bottom:Math.max(r.bottom,b.bottom),left:Math.min(r.left,b.left),right:Math.max(r.right,b.right)}:{top:b.top,bottom:b.bottom,left:b.left,right:b.right}});return r}
  function laid(e){var d=getComputedStyle(e).display;return /grid|flex/.test(d)}
  document.querySelectorAll('ul,ol').forEach(function(l){
    if(l.closest('svg')||(l.parentElement&&l.parentElement.closest('li'))||!shown(l))return;
    if(laid(l)){judge(sel(l),gapsOf([].filter.call(l.children,shown).map(function(e){return e.getBoundingClientRect()})),2);return}
    var rs=[];l.querySelectorAll('li').forEach(function(li){if(!shown(li))return;var r=label(li);if(r)rs.push(r)});
    judge(sel(l)+'（入れ子も通して）',gapsOf(rs),4);
  });
  document.querySelectorAll('body *').forEach(function(p){
    if(p.closest('svg')||p.tagName==='UL'||p.tagName==='OL'||/grid/.test(getComputedStyle(p).display))return;
    var kids=[].filter.call(p.children,shown),run=[];
    for(var i=0;i<=kids.length;i++){
      if(i<kids.length&&run.length&&sig(kids[i])===sig(run[0])){run.push(kids[i]);continue}
      if(run.length>=3)judge(sel(p)+' の '+sig(run[0]).toLowerCase(),gapsOf(run.map(function(e){return e.getBoundingClientRect()})),2);
      run=i<kids.length?[kids[i]]:[];
    }
  });
  var d=parent.document,o=d.createElement('pre');o.id='__snap';
  o.textContent=JSON.stringify({W:W,H:document.documentElement.scrollHeight,over:over,small:small,svgsmall:svgsmall,uneven:uneven});
  d.body.appendChild(o);
})});
</script>
"""


class Browser:
    """ブラウザーの場所と、そのブラウザーから見たファイルの場所（WSL から Windows のブラウザーを使うときは道が違う）。"""

    def __init__(self, exe):
        self.exe = exe
        self.wsl = exe.startswith("/mnt/") and exe.lower().endswith(".exe")
        if self.wsl:
            out = subprocess.run(["cmd.exe", "/c", "echo %TEMP%"], capture_output=True, text=True, cwd="/mnt/c").stdout
            self.tmp_win = out.strip().splitlines()[-1].strip()
            self.tmp = Path(subprocess.run(["wslpath", "-u", self.tmp_win], capture_output=True, text=True).stdout.strip())
            self.profile = self.tmp_win + "\\zukai-snap"
        else:
            self.tmp = Path(tempfile.gettempdir())
            self.profile = str(self.tmp / "zukai-snap")

    def url(self, p: Path):
        if self.wsl:
            w = subprocess.run(["wslpath", "-w", str(p)], capture_output=True, text=True).stdout.strip()
            return "file:" + w.replace("\\", "/")
        return p.resolve().as_uri()

    def shot(self, name):
        """（ブラウザーに渡す PNG の場所, こちらから見た場所）"""
        if self.wsl:
            return f"{self.tmp_win}\\{name}", self.tmp / name
        return str(self.tmp / name), self.tmp / name

    def run(self, args):
        base = [self.exe, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
                "--no-default-browser-check", f"--user-data-dir={self.profile}"]
        if not self.wsl and hasattr(os, "geteuid") and os.geteuid() == 0:
            base.append("--no-sandbox")
        return subprocess.run(base + args, capture_output=True, text=True, timeout=120,
                              cwd="/mnt/c" if self.wsl else None)


def find_browser(given=None):
    given = given or os.environ.get("ZUKAI_BROWSER")
    if given:
        if not (os.path.exists(given) or shutil.which(given)):
            sys.exit(f"ブラウザーが見つからない: {given}")
        return Browser(given if os.path.exists(given) else shutil.which(given))
    if sys.platform == "darwin":
        cands = MAC_BROWSERS
    elif sys.platform == "win32":
        cands = WIN_BROWSERS
    else:
        cands = [shutil.which(n) for n in LINUX_NAMES] + WSL_BROWSERS
    for b in cands:
        if b and os.path.exists(b):
            return Browser(b)
    sys.exit("Chrome・Edge・Chromium が見つからない。--browser <パス> か環境変数 ZUKAI_BROWSER で指定する"
             "（WSL なら Windows の Edge を /mnt/c から使う）")


def to_pdf(browser, page: Path, dst: Path):
    arg, got = browser.shot("zukai-print.pdf")
    if got.exists():
        got.unlink()
    r = browser.run(["--virtual-time-budget=8000", "--no-pdf-header-footer", "--print-to-pdf-no-header",
                     f"--print-to-pdf={arg}", browser.url(page)])
    if not got.exists():
        sys.exit("PDF を作れなかった（ブラウザーの出力: " + r.stderr.strip()[-300:] + "）")
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(got), dst)
    print(f"PDF: {dst}（{dst.stat().st_size // 1024} KB）。開いて、切れ・はみ出し・白い字の消えを目で見る")


def inject(src: str, head_extra: str = "", body_extra: str = "") -> str:
    if head_extra:
        src = re.sub(r"</head>", lambda m: head_extra + "</head>", src, count=1, flags=re.I)
    if body_extra:
        i = src.lower().rfind("</body>")
        src = src[:i] + body_extra + src[i:] if i >= 0 else src + body_extra
    return src


def frame(page_src: str, w: int, h: int) -> str:
    """ページを幅 w・高さ h の iframe（srcdoc）に入れた外側のページ。iframe の中の幅でメディアクエリが効く。"""
    inner = inject(page_src, "<style>html{scrollbar-width:none}</style>")
    return ("<!DOCTYPE html><html><head><meta charset=\"utf-8\"><style>html,body{margin:0;background:#fff}"
            "iframe{display:block;border:0}</style></head><body>"
            f"<iframe width=\"{w}\" height=\"{h}\" srcdoc=\"{html.escape(inner, quote=True)}\"></iframe></body></html>")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("html")
    ap.add_argument("--widths", default="1280,400", help="幅（px）をカンマで。既定 1280,400。チャットの横なら 720 も")
    ap.add_argument("--tile", type=int, default=1400, help="1 枚の高さ（px）")
    ap.add_argument("--max-tiles", type=int, default=8, help="幅ごとの最大枚数")
    ap.add_argument("--out", help="PNG と写しを置くフォルダ（既定: 一時フォルダ）")
    ap.add_argument("--dark", action="store_true", help="暗い見た目（data-theme=dark）で撮る")
    ap.add_argument("--pdf", help="印刷の見た目で PDF に書き出す先（これを付けると撮影はしない）")
    ap.add_argument("--browser", help="Chrome・Edge・Chromium の場所（既定: 環境変数 ZUKAI_BROWSER か、よくある場所を探す）")
    a = ap.parse_args()

    page = Path(a.html).resolve()
    src = page.read_text(encoding="utf-8")
    out = Path(a.out).resolve() if a.out else Path(tempfile.mkdtemp(prefix="explainer-snap-"))
    out.mkdir(parents=True, exist_ok=True)
    browser = find_browser(a.browser)
    if a.pdf:
        to_pdf(browser, page, Path(a.pdf).resolve())
        return 0
    theme = "<script>document.documentElement.dataset.theme='dark'</script>" if a.dark else ""
    stem = page.stem.encode("ascii", "ignore").decode().strip("_-. ") or "page"
    suffix = "-dark" if a.dark else ""
    problems = 0

    for w in [int(x) for x in a.widths.split(",") if x.strip()]:
        m = out / f"_measure_{w}.html"
        m.write_text(frame(inject(src, theme, MEASURE_JS), w, 1000), encoding="utf-8")
        r = browser.run([f"--window-size={max(w, 520)},1000", "--virtual-time-budget=8000", "--dump-dom", browser.url(m)])
        mm = re.search(r'<pre id="__snap">(.*?)</pre>', r.stdout, re.S)
        if not mm:
            problems += 1
            print(f"== {w}px: 測れなかった（ブラウザーの出力: {r.stderr.strip()[-300:]}）")
            continue
        info = json.loads(html.unescape(mm.group(1)))
        print(f"== {w}px（測った幅 {info['W']}px・ページの高さ {info['H']}px）")
        for key, label in (("over", "横にはみ出す"), ("small", "13px より小さい文字"), ("svgsmall", "縮んで 11px 未満になる図の文字"),
                           ("uneven", "同じ段なのに間がそろわない")):
            items = info[key]
            if items:
                problems += len(items)
                print(f"  ✕ {label}: {len(items)} 件")
                for it in items[:12]:
                    print(f"      {it}")
                if len(items) > 12:
                    print(f"      ほか {len(items) - 12} 件")
            else:
                print(f"  ✓ {label}: なし")
        n = min(math.ceil(info["H"] / a.tile), a.max_tiles)
        shots = []
        for k in range(n):
            t = out / f"_tile_{w}_{k}.html"
            page_k = inject(src, theme + f"<style>body{{margin-top:-{k * a.tile}px!important}}</style>")
            t.write_text(frame(page_k, w, a.tile), encoding="utf-8")
            png_arg, got = browser.shot(f"zukai-snap-{w}-{k}.png")
            if got.exists():
                got.unlink()
            browser.run([f"--window-size={max(w, 520)},{a.tile}", "--virtual-time-budget=6000", f"--screenshot={png_arg}", browser.url(t)])
            if got.exists():
                dst = out / f"{stem}-{w}{suffix}-{k + 1}.png"
                shutil.move(str(got), dst)
                shots.append(dst)
            else:
                problems += 1
                print(f"  ✕ {w}px の {k + 1} 枚目を撮れなかった")
        if info["H"] > a.tile * a.max_tiles:
            print(f"  （{a.max_tiles} 枚で打ち切り。続きは --max-tiles を増やす）")
        for s in shots:
            print(f"  画像: {s}")
    print(f"\n問題 {problems} 件" + ("" if problems else "（はみ出し・小さい文字・そろわない間なし）"))
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
