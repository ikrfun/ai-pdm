#!/usr/bin/env bash
# スキルの正本は .agents/skills/（Codex等が読む場所）。Claude Code 用に .claude/skills/ へ複製する。
# Google Drive はシンボリックリンクを正しく同期しないため、リンクではなくコピーにしている。
# 削除が許可されない環境でも動くよう、上書きコピーのみ行う（消えたスキルは手で消す）。
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$ROOT/.claude/skills"
cp -R "$ROOT/.agents/skills/." "$ROOT/.claude/skills/"
echo "synced: .agents/skills -> .claude/skills"
