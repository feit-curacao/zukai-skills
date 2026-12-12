"""Run with python3 -m unittest discover -s tests."""
import base64
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills" / "zukai"
SCRIPTS = SKILL / "scripts"
sys.path.insert(0, str(SCRIPTS))
from authors import agent_identity
import assets
import page
import zsettings
from check_explainer import Checker


class Zukai(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.home = self.root / "home"
        self.repo = self.root / "project"
        self.local = self.repo / ".zukai"
        self.local.mkdir(parents=True)
        self.personal = self.home / ".zukai"
        self.personal.mkdir(parents=True)
        env = patch.dict(os.environ, HOME=str(self.home), USERPROFILE=str(self.home))
        env.start()
        self.addCleanup(env.stop)
        self.addCleanup(os.chdir, os.getcwd())
        os.chdir(self.repo)

    def run_tool(self, name, *args, code=0):
        result = subprocess.run([sys.executable, SCRIPTS / name, *args],
                                text=True, capture_output=True)
        self.assertEqual(result.returncode, code, result.stderr + result.stdout[-500:])
        return result.stdout

    def test_attribution(self):
        self.assertTrue(agent_identity("Claude Opus <noreply@anthropic.com>"))
        self.assertTrue(agent_identity("Codex <noreply@openai.com>"))
        self.assertFalse(agent_identity("Claude <person@example.org>"))
        self.assertFalse(agent_identity("dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>"))

    def test_one_entry(self):
        self.assertEqual(list((ROOT / "skills").glob("*/SKILL.md")), [SKILL / "SKILL.md"])
        text = (SKILL / "SKILL.md").read_text(encoding="utf-8")
        self.assertEqual(text.count("$ARGUMENTS"), 1)
        self.assertNotIn("user-invocable: false", text)
        for ref in re.findall(r"\((references/[^)]+)\)", text):
            self.assertTrue((SKILL / ref).is_file(), ref)
        self.assertEqual(json.loads((ROOT / ".claude/settings.json").read_text())["attribution"]["commit"], "")

    def test_presets_without_setup(self):
        for scope in [self.personal, self.local]:
            (scope / "presets").mkdir()
            (scope / "presets/海.md").write_text("## 読む人\n指定なし\n", encoding="utf-8")
        self.assertIn("候補が 2", self.run_tool("zsettings.py", "find", "海", "--exact", code=1))
        self.assertIn("近い名前", self.run_tool("zsettings.py", "find", "海辺", "--exact", code=1))
        self.assertIn(str(self.local), self.run_tool("zsettings.py", "list", "--dir", "sub"))

    def test_custom_shelves(self):
        for scope in [self.personal, self.local]:
            (scope / "patterns").mkdir()
            (scope / "patterns/変更.md").write_text("# 変更\n<例>\n", encoding="utf-8")
        (self.local / "icons").mkdir()
        (self.local / "icons/van.svg").write_text('<svg viewBox="0 0 32 32"><title>車</title></svg>', encoding="utf-8")
        self.assertIn("案件", self.run_tool("zsettings.py", "patterns"))
        self.run_tool("gallery.py", "out.html")
        output = Path("out.html").read_text(encoding="utf-8")
        self.assertIn('id="van"', output)
        self.assertIn('&lt;例&gt;', output)
        self.run_tool("check_explainer.py", "out.html")

    def test_layering_and_no_clobber(self):
        project = self.local / "settings.md"
        project.write_text("動き: 静止\n社名・部署: A\n止める言葉: cat\n", encoding="utf-8")
        preset = self.personal / "海.md"
        preset.write_text("動き: 手動\n社名・部署: B & C\n止める言葉: dog\n```css\n:root{--c:#111}\n```", encoding="utf-8")
        self.assertEqual(zsettings.read([project, preset])["stop"], ["cat", "dog"])
        for script in ("page.py", "gallery.py"):
            path = Path(script + ".html")
            self.run_tool(script, path, "--settings", preset)
            s = path.read_text(encoding="utf-8")
            self.assertIn('data-motion="manual"', s)
            self.assertIn('--c:#111', s)
            self.assertIn('B &amp; C', s)
            self.assertNotIn('〈社名', s)
        self.run_tool("page.py", "page.py.html", code=2)
        self.assertIn('data-motion="off"', page.template("file.html")[0])

    def test_evidence(self):
        image = Path("shot.png")
        image.write_bytes(base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="))
        snippet = self.run_tool("assets.py", "evidence", image, "--case", "T1", "--alt", "A & B",
                                "--expected", "1", "--actual", "<2>", "--status", "未確認")
        self.assertIn("data:image/png;base64,", snippet)
        self.assertIn("&lt;2&gt;", snippet)
        self.assertIn("A &amp; B", snippet)
        self.assertNotIn("合格", snippet)
        checker = Checker()
        checker.feed(snippet)
        self.assertFalse(checker.errors)
        checker.feed('<img src="missing.png"/><img src="data:image/png;base64,!" alt="画像">')
        self.assertEqual(len(checker.errors), 3)
        image.write_text("plain text")
        with self.assertRaises(ValueError):
            assets.evidence(image, "T1", "画像", "1", "1", "合格")

    def test_failed_measurement_is_not_a_pass(self):
        if os.name == "nt":
            self.skipTest("POSIX stub")
        fake = self.root / "fake-chrome"
        fake.write_text("#!/bin/sh\nexit 1\n")
        fake.chmod(0o700)
        self.assertIn("測れなかった", self.run_tool("snap.py", page.BASE, "--browser", fake,
                                                     "--widths", "400", "--out", "test", code=1))


if __name__ == "__main__":
    unittest.main()
