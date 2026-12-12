#!/usr/bin/env python3
"""案件・プリセットの見た目を実際のひな形と見本帳に同じ順序で反映する。"""
import argparse
import html
from pathlib import Path
import re

import assets
import zsettings

BASE = Path(__file__).resolve().parent.parent / "assets" / "base.html"
DEFAULT_NAMES = ["シアン", "マゼンタ", "イエロー", "黒×黄"]


def template(out, settings=()):
    project = zsettings.find_project(Path(out).resolve().parent) or zsettings.find_project(".")
    for f in settings:
        if not Path(f).expanduser().is_file():
            raise SystemExit(f"設定が見つかりません: {f}")
    conf = zsettings.read([project, *settings])
    source = BASE.read_text(encoding="utf-8")
    source = source.replace('<html lang="ja">', f'<html lang="ja" data-motion="{conf["motion"]}">', 1)
    css = "\n".join(conf["css"])
    source = source.replace("</style>", css + "\n</style>", 1)
    names = conf["names"] or DEFAULT_NAMES
    labels = dict(zip(DEFAULT_NAMES, names))
    source = re.sub(r"<b>(シアン|マゼンタ|イエロー|黒×黄)</b>",
                    lambda m: f"<b>{html.escape(labels[m[1]])}</b>", source)
    brand = ""
    if conf["logo"] or conf["org"]:
        img = assets.logo(conf["logo"], conf["org"] or "ロゴ") if conf["logo"] else ""
        org = html.escape(conf["org"])
        plate = " plate" if conf["plate"] else ""
        brand = f'<div class="brand{plate}">{img}<span class="org">{org}</span></div>'
    source = re.sub(r'    <!-- 見せ方のプリセット.*?\n    <div class="brand">.*?</div>',
                    lambda m: brand, source, count=1)
    shelf = assets.shelf_symbols(out, settings)
    source, _, _ = assets.apply_to(source, shelf)
    return source, names, brand, shelf


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    parser.add_argument("--settings", action="append", default=[])
    args = parser.parse_args()
    source, _, _, _ = template(args.out, args.settings)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    try:
        with args.out.open("x", encoding="utf-8") as f:
            f.write(source)
    except FileExistsError:
        parser.error("同じ名前のファイルがあります。別の出力先を指定してください")
    print(args.out)
