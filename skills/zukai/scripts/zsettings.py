"""案件の設定（.zukai/settings.md）と見せ方のプリセット（presets/<名前>.md）を読む。check_explainer.py と gallery.py が使う。

読む行（行の書き方を変えない）:
  最初の ```css のかたまり / バーの色の名前: / 止める言葉: / ロゴ: / ロゴの地: / 社名・部署: / 絵のフォルダ:
あとに渡したファイルが勝つ（止める言葉だけは全部を足す）。「なし」「案件のまま」は書いていないのと同じ。
"""
import pathlib
import re

EMPTY = ("", "なし", "案件のまま")


def project_dir(start):
    """設定がなくても案件の棚を探す。外側の別リポジトリへは出ない。"""
    start = pathlib.Path(start).resolve()
    for d in [start, *start.parents]:
        if d == pathlib.Path.home():
            break
        if (d / ".zukai").is_dir():
            return d / ".zukai"
        if (d / ".git").exists():
            break
    return None


def find_project(start):
    """start から上へたどって .zukai/settings.md を探す（無ければ None）。"""
    d = project_dir(start)
    if d and (d / "settings.md").is_file():
        return d / "settings.md"
    return None


def _line(text, key):
    m = re.search(rf"^[* \t-]*{re.escape(key)}[ \t]*[:：][ \t]*(.*)$", text, flags=re.M)
    if not m:
        return ""
    v = re.sub(r"[（(][^）)]*[）)]", "", m.group(1)).strip().strip("`")
    return "" if v in EMPTY else v


def _path(v, base):
    if not v:
        return None
    p = pathlib.Path(v).expanduser()
    return p if p.is_absolute() else (base / p)


def read(paths):
    out = {"motion": "auto", "css": [], "names": None, "stop": [], "logo": None, "plate": False, "org": "", "icons": [], "files": []}
    for f in paths:
        if not f:
            continue
        f = pathlib.Path(f).expanduser()
        if not f.is_file():
            continue
        out["files"].append(f)
        t = f.read_text(encoding="utf-8")
        m = re.search(r"```css\n(.*?)```", t, flags=re.S)
        if m:
            css = re.sub(r"/\*.*?\*/", "", m.group(1), flags=re.S).strip()
            if css:
                out["css"].append(css)
        motion = _line(t, "動き")
        if motion:
            modes = {"自動": "auto", "手動": "manual", "静止": "off"}
            if motion not in modes:
                raise SystemExit(f"{f} の動きは 自動 / 手動 / 静止 から選ぶ")
            out["motion"] = modes[motion]
        v = _line(t, "バーの色の名前")
        got = [x.strip() for x in re.split(r"[/／]", v) if x.strip()]
        if len(got) == 4:
            out["names"] = got
        v = re.search(r"^[* \t-]*止める言葉[ \t]*[:：][ \t]*(.*)$", t, flags=re.M)
        if v:
            for w in re.split(r"[、,，/／]", re.sub(r"[（(][^）)]*[）)]", "", v.group(1))):
                w = w.strip().strip("「」`")
                if w and w not in EMPTY and w not in out["stop"]:
                    out["stop"].append(w)
        lg = _path(_line(t, "ロゴ"), f.parent)
        if lg:
            out["logo"] = lg
        if _line(t, "ロゴの地") == "白":
            out["plate"] = True
        org = _line(t, "社名・部署")
        if org:
            out["org"] = org
        ic = _path(_line(t, "絵のフォルダ"), f.parent)
        if ic:
            out["icons"].append(ic)
    return out


def preset_dirs(project_settings=None):
    """プリセットを探すフォルダ（案件のものが先、次に自分のもの）。"""
    dirs = []
    d = pathlib.Path(project_settings).parent if project_settings else project_dir(".")
    if d and d != pathlib.Path.home() / ".zukai":
        dirs.append(("案件", d / "presets"))
    dirs.append(("自分", pathlib.Path("~/.zukai/presets").expanduser()))
    return dirs


def patterns(start="."):
    """同名は案件優先。見本帳に任意の HTML を混ぜない。"""
    found = {}
    for kind, folder in [("自分", pathlib.Path.home() / ".zukai"), ("案件", project_dir(start))]:
        if not folder or (kind == "案件" and folder == pathlib.Path.home() / ".zukai"):
            continue
        for path in sorted((folder / "patterns").glob("*.md")):
            lines = path.read_text(encoding="utf-8").splitlines()
            lead = next((x.strip() for x in lines if x.strip() and not x.startswith("#")), "")
            found[path.stem] = (kind, lead[:90], path)
    return found


def _section(text, head):
    m = re.search(rf"^## {head}\s*\n(.+?)(?:\n## |\Z)", text, flags=re.S | re.M)
    return m.group(1).strip().splitlines()[0].strip() if m else ""


def list_presets(project_settings=None):
    """[(名前, 置き場所の種類, パス, 読む人の 1 行, ロゴ（無し・あり・見つからない）)]"""
    out = []
    for kind, d in preset_dirs(project_settings):
        if not d.is_dir():
            continue
        for f in sorted(d.glob("*.md")):
            t = f.read_text(encoding="utf-8")
            lg = _path(_line(t, "ロゴ"), f.parent)
            logo = "なし" if not lg else ("あり" if lg.is_file() else f"見つからない（{lg}）")
            out.append((f.stem, kind, f, _section(t, "読む人"), logo))
    return out


def find_preset(name, project_settings=None, exact=False):
    """名前でプリセットを探す。ぴったり → 前方一致 → 部分一致の順で 1 つに決まれば返す。[(候補)…] も返す。
    exact なら、ぴったりだけを数える。"""
    allp = list_presets(project_settings)
    tests = [lambda n: n == name]
    if not exact:
        tests += [lambda n: n.startswith(name), lambda n: name in n]
    for test in tests:
        hit = [p for p in allp if test(p[0])]
        if len(hit) == 1:
            return hit[0], hit
        if len(hit) > 1:
            return None, hit
    return None, []


def near_presets(name, project_settings=None):
    """ぴったりではないが近い名前（片方がもう片方に含まれる）。"""
    return [p for p in list_presets(project_settings) if p[0] != name and (name in p[0] or p[0] in name)]


def _names(ps):
    return "、".join(f"{p[0]}（{p[1]}）" for p in ps)


def main():
    import argparse
    import sys
    ap = argparse.ArgumentParser(description="案件の設定と見せ方のプリセットを一覧にする・探す")
    ap.add_argument("cmd", choices=["list", "find", "patterns"])
    ap.add_argument("name", nargs="?", default="")
    ap.add_argument("--dir", default=".", help="案件のフォルダ（ここから上へ .zukai/settings.md を探す）")
    ap.add_argument("--exact", action="store_true", help="find で、名前がぴったり合うものだけを当たりにする（近い名前は出すだけ）")
    a = ap.parse_args()
    proj = find_project(a.dir)
    if a.cmd == "patterns":
        for name, (kind, lead, path) in patterns(a.dir).items():
            print(f"{name}（{kind}） {lead}  {path}")
        return 0
    scope = project_dir(a.dir)
    # --dir の案件に設定がなくても、現在のフォルダの棚に切り替えない。
    source = proj or ((scope or pathlib.Path(a.dir).resolve() / ".zukai") / "settings.md")
    if a.cmd == "list":
        print(f"案件の設定: {proj if proj else 'なし（既定で作る。/zukai 案件を設定 で作れる）'}")
        ps = list_presets(source)
        if not ps:
            print("プリセット: なし（/zukai プリセットを登録 で作れる）")
        for name, kind, f, reader, logo in ps:
            print(f"- {name}（{kind}）  読む人: {reader or '書いていない'}  ロゴ: {logo}  {f}")
        return 0
    if not a.name:
        sys.exit("名前を書く")
    hit, cands = find_preset(a.name, source, exact=a.exact)
    if hit:
        print(hit[2])
        return 0
    if cands:
        print("候補が 2 つ以上: " + _names(cands))
        return 1
    if a.exact:
        near = near_presets(a.name, source)
        if near:
            print(f"ぴったりの名前は無い。近い名前: {_names(near)}")
            for p in near:
                print(f"- {p[0]}（{p[1]}）  {p[2]}")
            return 1
    print("見つからない。ある名前: " + (_names(list_presets(source)) or "なし"))
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
