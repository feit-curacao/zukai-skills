"""Chrome で見本帳の再生・停止・送りと、動きの設定を確認する。"""
from pathlib import Path
import re
import sys
import tempfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "skills/zukai/scripts"))
import snap

CHECK = """
<script>
window.addEventListener("load", () => {
  const diagrams = document.querySelectorAll(".pipe.anim, .sq.anim, figure.loop");
  const mode = document.documentElement.dataset.motion;
  function assert(ok, message) {
    if (!ok) throw Error(message);
  }
  try {
    assert(diagrams.length >= 3, "見本が足りない");
    for (const diagram of diagrams) {
      const bar = diagram.nextElementSibling;
      if (mode === "off") {
        assert(!bar?.classList.contains("playback"), "静止時に操作がある");
        continue;
      }
      const [toggle, back, next] = bar.querySelectorAll("button");
      assert(!diagram.classList.contains("running"), "手動で自動再生された");
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        assert(toggle.hidden, "動きの軽減時に再生ボタンがある");
      } else {
        toggle.click();
        assert(diagram.classList.contains("running"), "再生できない");
        toggle.click();
        assert(!diagram.classList.contains("running"), "停止できない");
      }
      if (!diagram.matches(".loop")) {
        const first = diagram.querySelector(".current");
        next.click();
        assert(first && !first.classList.contains("current"), "進まない");
        back.click();
        assert(first.classList.contains("current"), "戻らない");
      }
    }
    document.body.dataset.test = "ok";
  } catch (e) {
    document.body.dataset.test = e.message;
  }
});
</script>
"""
browser = snap.find_browser()
gallery = Path(sys.argv[1]).read_text(encoding="utf-8")
with tempfile.TemporaryDirectory() as tmp:
    file = Path(tmp) / "check.html"
    for mode, flags in [("manual", []), ("manual", ["--force-prefers-reduced-motion"]), ("off", [])]:
        src = gallery.replace('data-motion="auto"', f'data-motion="{mode}"')
        file.write_text(snap.inject(src, "", CHECK), encoding="utf-8")
        r = browser.run([*flags, "--virtual-time-budget=1000", "--dump-dom", browser.url(file)])
        match = re.search('<body data-test="([^"]*)"', r.stdout)
        if not match or match[1] != "ok":
            sys.exit(match[1] if match else r.stderr[-500:] or "測定できません")
        print(mode, flags, "OK")
