"""新しいコミットの著者と共同著者だけを検査する。氏名や一般の Bot は制限しない。"""
from email.utils import parseaddr
import re
import subprocess
import sys

AGENT_EMAILS = {"noreply@anthropic.com", "noreply@openai.com"}
AGENT_ACCOUNTS = re.compile(r"(?:\d+\+)?(?:claude|codex|claude-code|chatgpt-codex-connector)(?:\[bot\])?@users\.noreply\.github\.com")


def agent_identity(line):
    _, email = parseaddr(line)
    email = email.lower()
    return email in AGENT_EMAILS or bool(AGENT_ACCOUNTS.fullmatch(email))


def main(base, head):
    for ref in (base, head):
        if not re.fullmatch(r"[0-9a-f]{40}", ref):
            sys.exit("コミット ID を取得できません")
    revision = head if base == "0" * 40 else f"{base}..{head}"
    fmt = "%H%x00%an <%ae>%n%cn <%ce>%n%(trailers:key=Co-authored-by,valueonly,unfold)%x00"
    log = subprocess.check_output(["git", "log", "--format=" + fmt, revision], encoding="utf-8")
    fields = log.split("\0")
    bad = [sha.strip() for sha, authors in zip(fields[::2], fields[1::2])
           if any(agent_identity(line) for line in authors.splitlines())]
    if bad:
        sys.exit("生成 AI の名義を確認してください " + ", ".join(bad))


if __name__ == "__main__":
    main(*sys.argv[1:])
