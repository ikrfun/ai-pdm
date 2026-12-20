#!/usr/bin/env bash
# 新しいワークスペース（PJごとの Google Drive フォルダ）を ai-pdm テンプレートから立ち上げる。
# 使い方（ふつうはエージェントが実行する。README の「エージェントへ」）:
#   gh repo clone ikrfun/ai-pdm "$HOME/.cache/ai-pdm-template" -- --depth 1 2>/dev/null || git -C "$HOME/.cache/ai-pdm-template" pull --ff-only
#   bash "$HOME/.cache/ai-pdm-template/scripts/startup.sh" "$PWD"
# Drive の中には .git を作らない（同期で壊れるため）。テンプレートは ~/.cache に置き、型のファイルだけコピーする。
set -e
TEMPLATE="$(cd "$(dirname "$0")/.." && pwd)"
# --no-launch: エージェントの中から実行するとき（展開と準備だけして、エージェントは起動しない）
LAUNCH=1; [ "${1:-}" = "--no-launch" ] && { LAUNCH=0; shift; }
[ -n "${CLAUDECODE:-}" ] && LAUNCH=0
TARGET="${1:-$PWD}"
[ -d "$TARGET" ] || { echo "フォルダがありません: $TARGET"; exit 1; }
[ "$TEMPLATE" = "$(cd "$TARGET" && pwd)" ] && { echo "テンプレート自体には実行できません。新しいPJのフォルダを指定してください。"; exit 1; }

# 1) 型（ハーネス）をコピー。PJの記録（projects/<slug>, members/<id>, settings の中身）には触らない。
bash "$TEMPLATE/scripts/update.sh" "$TARGET"

# 2) 実行権限・.claude/ の用意
bash "$TARGET/scripts/setup.sh"

# 3) coding agent を起動して、聞き取りながら立ち上げる
cd "$TARGET"
[ "$LAUNCH" = 1 ] || { echo "展開しました: $TARGET（エージェントへ: AGENTS.md を読み、scripts/hooks/pm-context.sh の出力に沿って ai-pdm-setup と ws-init を進めること）"; exit 0; }
PROMPT="このフォルダは ai-pdm テンプレートから作った新しいワークスペースです。ws-init スキルの手順で、ワークスペースとプロジェクトの初期設定を、私に質問しながら進めてください。"
if command -v claude >/dev/null 2>&1; then
  exec claude "$PROMPT"
elif command -v codex >/dev/null 2>&1; then
  exec codex "$PROMPT"
else
  echo "Claude Code / Codex が見つかりません。このフォルダで coding agent を起動し、次のように話しかけてください:"
  echo "  $PROMPT"
fi
