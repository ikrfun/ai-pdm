#!/usr/bin/env bash
# 初回セットアップ（各PCで1回）。Claude Code 用の .claude/ を作り、スクリプトに実行権限を付ける。
# Google Drive 経由だと実行権限や .claude/ が失われることがあるため、うまく動かないときも再実行してよい。
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
chmod +x "$ROOT"/scripts/*.sh "$ROOT"/scripts/hooks/*.sh
mkdir -p "$ROOT/.claude"
cat > "$ROOT/.claude/settings.json" <<'JSON'
{
  "hooks": {
    "SessionStart": [
      { "hooks": [ { "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/scripts/hooks/pm-context.sh" } ] }
    ],
    "PreToolUse": [
      { "matcher": "Edit|Write|MultiEdit|NotebookEdit|Bash",
        "hooks": [ { "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/scripts/hooks/harness-guard.sh" } ] }
    ],
    "Stop": [
      { "hooks": [ { "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/scripts/hooks/log-reminder.sh" } ] }
    ]
  }
}
JSON
"$ROOT/scripts/sync-skills.sh"
echo "setup done: $ROOT"
