#!/usr/bin/env bash
# ハーネス（型そのもの）を「触っちゃいけないフォルダ」として守る PreToolUse フック。
# 人間がリポジトリ直下に .harness-unlock を置いている間だけ変更を許可する。
# 終了コード2 = ブロック（stderr の内容がエージェントに伝わる）。
# 旧名（PM_MEMBER など）からの移行: 新しい名前が無ければ古い名前を使う
AIPDM_MEMBER="${AIPDM_MEMBER:-${PM_MEMBER:-}}"; AIPDM_MACHINE="${AIPDM_MACHINE:-${PM_MACHINE:-}}"; AIPDM_ROOT="${AIPDM_ROOT:-${PM_ROOT:-}}"
ROOT="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
PROTECTED="AGENTS.md CLAUDE.md .agents/ .claude/ .kiro/ templates/ scripts/ docs/ harness/ tools/ members/_template/ settings/members.csv settings/README.md .harness-unlock"

[ -f "$ROOT/.harness-unlock" ] && exit 0
input="$(cat)"

block() {
  echo "ハーネス（$1）は保護されている。PJの記録なら projects/ か feedback/ に書き直すこと。型の変更が必要なら feedback/lessons.md に記録し、修正案を人間に示して承認を得てから touch .harness-unlock を頼むこと。" >&2
  exit 2
}

# Edit / Write / MultiEdit / NotebookEdit: 対象パスを取り出す
path="$(printf '%s' "$input" | grep -oE '"(file_path|notebook_path)"[[:space:]]*:[[:space:]]*"[^"]*"' | head -1 | sed -E 's/.*:[[:space:]]*"(.*)"/\1/')"
if [ -n "$path" ]; then
  rel="${path#$ROOT/}"; rel="${rel#./}"
  [ "$rel" = "tools/apps-script/.clasp.json" ] && [ ! -f "$ROOT/tools/apps-script/.clasp.json" ] && exit 0  # gas-deploy の新規作成だけ許可
  for p in $PROTECTED; do
    case "$rel" in "$p"|"$p"*) block "$rel" ;; esac
  done
  # 共有部分に絶対パス（このPCでしか通じない情報）を書かせない
  case "$rel" in
    members/*) ;;
    *)
      body="$(printf '%s' "$input" | sed -E 's/"(file_path|notebook_path|cwd|transcript_path)"[[:space:]]*:[[:space:]]*"[^"]*"//g')"
      if printf '%s' "$body" | grep -qE '"(content|new_string|new_source)"' && \
         printf '%s' "$body" | grep -qE '(/Users/[^/" ]+/|/home/[^/" ]+/|[A-Za-z]:\\\\Users\\\\)'; then
        echo "共有ファイル（$rel）に絶対パスが含まれている。人間には頼まず自分で直すこと: 絶対パスは members/${AIPDM_MEMBER:-<id>}/machines/<PC名>.md の「パス」表に名前つきで書き、共有ファイルでは \$AIPDM_ROOT やその名前で参照する。" >&2
        exit 2
      fi ;;
  esac
  # 全体の todo（タスクと割り振り）: 管理者だけが書く。担当者は自分の members/<id>/todo.md で状態を変える
  case "$rel" in
    projects/*/todo.md)
      pj="$(printf '%s' "$rel" | cut -d/ -f2)"
      mgr="$(grep -m1 -E '^- 管理者' "$ROOT/projects/$pj/project.md" 2>/dev/null | sed -E 's/^- 管理者[^:：]*[:：][[:space:]]*([a-z0-9-]*).*/\1/')"
      if [ -n "$mgr" ] && [ "$mgr" != "${AIPDM_MEMBER:-}" ]; then
        echo "projects/$pj/todo.md は管理者（$mgr）だけが書く。作業者（${AIPDM_MEMBER:-AIPDM_MEMBER未設定}）は members/${AIPDM_MEMBER:-<id>}/todo.md で状態を変えるか、「自分で足したタスク」に書くこと。割り振りの変更は管理者に頼む。" >&2
        exit 2
      fi ;;
  esac
  # 個人領域: 本人のフォルダ以外には書かない
  case "$rel" in
    members/*/*)
      owner="$(printf '%s' "$rel" | cut -d/ -f2)"
      if [ "$owner" != "${AIPDM_MEMBER:-}" ]; then
        echo "members/$owner/ は作業者（${AIPDM_MEMBER:-AIPDM_MEMBER未設定}）の領域ではないので書けない。他人の領域は読むだけ。PJに関わる内容なら projects/ に書くこと。" >&2
        exit 2
      fi ;;
  esac
  exit 0
fi

# Bash: 保護対象に書き込みそうなコマンドを止める（簡易チェック）
cmd="$(printf '%s' "$input" | grep -oE '"command"[[:space:]]*:[[:space:]]*"([^"\\]|\\.)*"' | head -1)"
if [ -n "$cmd" ] && printf '%s' "$cmd" | grep -qE '(>|\brm\b|\bmv\b|\bcp\b|sed[[:space:]]+-i|\btee\b|\btouch\b|\bchmod\b)'; then
  for p in $PROTECTED; do
    printf '%s' "$cmd" | grep -qF "$p" && block "$p"
  done
fi
exit 0
