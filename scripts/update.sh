#!/usr/bin/env bash
# テンプレートの「型」だけをワークスペースへ反映する（PJの記録は上書きしない）。
#   bash "$HOME/.cache/ai-pdm-template/scripts/update.sh" <ワークスペースのパス>
# 先にテンプレートを最新にする: git -C "$HOME/.cache/ai-pdm-template" pull --ff-only
set -e
TEMPLATE="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="${1:?ワークスペースのパスを指定してください}"

# 型（毎回テンプレートで上書きするもの）
HARNESS="AGENTS.md CLAUDE.md README.md .agents .kiro templates scripts docs harness tools members/_template members/README.md settings/README.md projects/_example"
# ワークスペースごとの .clasp.json（メンバー管理シートの紐づけ）は退避して戻す
clasp_keep=""
[ -f "$TARGET/tools/apps-script/.clasp.json" ] && clasp_keep="$(cat "$TARGET/tools/apps-script/.clasp.json")"
for p in $HARNESS; do
  [ -e "$TEMPLATE/$p" ] || continue
  mkdir -p "$TARGET/$(dirname "$p")"
  rm -rf "$TARGET/$p"
  cp -R "$TEMPLATE/$p" "$TARGET/$p"
done
rm -f "$TARGET/tools/apps-script/.clasp.json"
[ -n "$clasp_keep" ] && printf '%s\n' "$clasp_keep" > "$TARGET/tools/apps-script/.clasp.json"

# 初回だけ作るもの（既にあれば触らない）
init_copy() { [ -e "$TARGET/$1" ] || { mkdir -p "$TARGET/$(dirname "$1")"; cp -R "$TEMPLATE/$1" "$TARGET/$1"; }; }
init_copy settings/projects.csv
init_copy settings/members.csv
init_copy feedback/lessons.md
mkdir -p "$TARGET/projects" "$TARGET/members"

# どの版の型か記録
ver="$(git -C "$TEMPLATE" rev-parse --short HEAD 2>/dev/null || echo unknown)"
echo "ikrfun/ai-pdm@$ver $(date +%Y-%m-%d)" > "$TARGET/harness/TEMPLATE_VERSION"
echo "harness updated: $TARGET (ai-pdm@$ver)"
