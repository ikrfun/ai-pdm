#!/usr/bin/env bash
# Stop フック: PJの記録を触ったのに今日の作業ログがなければ、終了前にエージェント自身に書かせる。
# 人間には何も頼まない。1回だけ促す（stop_hook_active なら何もしない）。
ROOT="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
input="$(cat)"
printf '%s' "$input" | grep -qE '"stop_hook_active"[[:space:]]*:[[:space:]]*true' && exit 0
[ -n "$PM_MEMBER" ] || exit 0
dir="$ROOT/members/$PM_MEMBER"
[ -d "$dir" ] || exit 0
log="$dir/log/$(date +%Y-%m-%d).md"
# 直近2時間に projects/ が更新され、そのあと今日のログが更新されていなければ促す
recent="$(find "$ROOT/projects" -type f -mmin -120 ! -path '*/_*' 2>/dev/null | head -1)"
[ -n "$recent" ] || exit 0
if [ ! -f "$log" ] || [ "$recent" -nt "$log" ]; then
  echo "（エージェントへ）PJの記録を更新したが、今日の作業ログ（members/$PM_MEMBER/log/$(date +%Y-%m-%d).md）に反映されていない。pm-now の「区切り・終わるとき」の手順で log と now.md を更新してから終えること。人間への確認は不要。" >&2
  exit 2
fi
exit 0
