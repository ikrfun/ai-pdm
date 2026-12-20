#!/usr/bin/env bash
# このPCの初期設定が終わっているかを調べる（macOS の bash 3.2 と、Windows の Git Bash で動く書き方）。
# 足りないものを「- 項目: 直し方の手がかり」の形で1行ずつ出す。全部そろっていれば何も出さず終了コード0。
# pm-context.sh（起動時のフック）から呼ばれ、足りなければエージェントが ai-pdm-setup スキルで設定する。
AIPDM_MEMBER="${AIPDM_MEMBER:-${PM_MEMBER:-}}"; AIPDM_MACHINE="${AIPDM_MACHINE:-${PM_MACHINE:-}}"; AIPDM_ROOT="${AIPDM_ROOT:-${PM_ROOT:-}}"
ROOT="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/.." && pwd)}"
case "$(uname -s 2>/dev/null)" in
  Darwin) os=mac ;;
  MINGW*|MSYS*|CYGWIN*) os=windows ;;
  *) os=other ;;
esac
miss=0
say() { echo "- $1"; miss=1; }

[ -n "${PM_MEMBER:-}${PM_MACHINE:-}${PM_ROOT:-}" ] && say "古い環境変数名（PM_MEMBER など）: AIPDM_ に書き換える"
[ -n "$AIPDM_MEMBER" ] || say "AIPDM_MEMBER（自分の id）が未設定"
[ -n "$AIPDM_MACHINE" ] || say "AIPDM_MACHINE（このPCの名前）が未設定"
if [ -z "$AIPDM_ROOT" ]; then
  say "AIPDM_ROOT（このワークスペースのフォルダ）が未設定: $ROOT"
elif [ "$(cd "$AIPDM_ROOT" 2>/dev/null && pwd)" != "$(cd "$ROOT" && pwd)" ]; then
  say "AIPDM_ROOT が別のフォルダを指している（いま: $AIPDM_ROOT / このワークスペース: $ROOT）。複数のワークスペースを使うなら問題ない"
fi
if [ -n "$AIPDM_MEMBER" ]; then
  [ -d "$ROOT/members/$AIPDM_MEMBER" ] || say "members/$AIPDM_MEMBER/ がない: メンバー管理シートに自分の行を足す（Drive の同期待ちのこともある）"
  m="${AIPDM_MACHINE:-$(hostname -s 2>/dev/null || hostname)}"
  [ -f "$ROOT/members/$AIPDM_MEMBER/machines/$m.md" ] || say "members/$AIPDM_MEMBER/machines/$m.md（このPCの設定）がない"
fi
command -v git >/dev/null 2>&1 || say "git がない"
command -v gh >/dev/null 2>&1 || say "gh（GitHub CLI）がない: GitHub の Issue・PR に使う"
[ -f "$ROOT/.claude/settings.json" ] || say ".claude/settings.json（Claude Code のフック）がない: scripts/setup.sh を実行する"
[ -d "$ROOT/.claude/skills/ai-pdm-setup" ] || say ".claude/skills/ がない・古い: scripts/setup.sh を実行する"
[ "$miss" -eq 0 ] && exit 0
echo "（OS: $os）"
exit 1
