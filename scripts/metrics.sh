#!/usr/bin/env bash
# 記録から指標を数えて表示する（AI の判断を入れない。Apps Script の countMetrics_ と同じ規則）。
#   施策・機能・レビュー・リリース後の意見・受付・仮説・実験・todo の件数、ルーブリックの版、GitHub の直近7日の閉じた Issue・マージした PR。
#   毎日の推移は Apps Script が settings/metrics.csv とシートの「指標の推移」タブにためる。
# 使い方: scripts/metrics.sh [slug]（slug を省くとワークスペースのPJ）
#   出力: 指標<TAB>値
AIPDM_ROOT="${AIPDM_ROOT:-${PM_ROOT:-}}"
ROOT="${AIPDM_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
slug="${1:-}"
if [ -z "$slug" ]; then
  for d in "$ROOT"/projects/*/; do n="$(basename "$d")"; case "$n" in _*|.*) continue;; esac; [ -f "$d/project.md" ] && { slug="$n"; break; }; done
fi
[ -n "$slug" ] || { echo "使い方: $0 [slug]" >&2; exit 1; }
PJ="$ROOT/projects/$slug"

# Google ドキュメントで付いた \ と &nbsp; を外す
clean() { sed -e 's/&nbsp;/ /g' -e 's/\\\([][`*_{}()#+.!:<>~-]\)/\1/g' "$1" 2>/dev/null; }
# 見出し行の1マス目が $2 の最初の表を、1行1行タブ区切りで出す（見出し行も含む。区切り行と空行は除く）
table() {
  clean "$1" | awk -v head="$2" '
    function cells(l,   n, i) { sub(/^[ \t]*\|/, "", l); sub(/\|[ \t]*$/, "", l); n = split(l, C, "|"); for (i = 1; i <= n; i++) gsub(/^[ \t]+|[ \t]+$/, "", C[i]); return n }
    /^[ \t]*\|/ { if (done) next
      n = cells($0)
      if (!on) { if (C[1] == head) { on = 1; out(n) } ; next }
      if (C[1] ~ /^:?-+:?$/) next
      blank = 1; for (i = 1; i <= n; i++) if (C[i] != "") blank = 0
      if (!blank) out(n); next }
    { if (on) done = 1 }
    function out(n,   i, s) { s = C[1]; for (i = 2; i <= n; i++) s = s "\t" C[i]; print s }'
}
rows() { table "$1" "$2" | sed -n '2,$p' | grep -c . ; }
# 状態の列（見出しが「状態」）の値を1行ずつ
states() { table "$1" "$2" | awk -F'\t' 'NR==1 { for (i=1;i<=NF;i++) if ($i=="状態") k=i; next } k { print $k }'; }

ver="$(clean "$PJ/rubric.md" | sed -nE 's/^- *版 *[:：] *(v[0-9.]+).*/\1/p' | head -1)"
prop="$(clean "$PJ/proposals.md" | sed '/^## /,$d' | awk -F'|' '/^\|/ { n++; if (n>2) { gsub(/^ +| +$/,"",$7); print $7 } }')"
popen="$(printf '%s\n' "$prop" | grep -cx '提案')"
padopt="$(printf '%s\n' "$prop" | grep -cxE '採用|実施中|結果確認|完了')"
rel=0; rev=0; fb=0
for f in "$PJ"/features/*/; do
  [ -d "$f" ] || continue
  st="$(clean "$f/feature.md" | sed -nE 's/^- *状態 *[:：] *([^ <]+).*/\1/p' | head -1)"
  case "$st" in リリース済み|完了) rel=$((rel+1));; esac
  rev=$((rev + $(rows "$f/reviews.md" '回')))
  fb=$((fb + $(rows "$f/feedback.md" '日付')))
done
iv="$(clean "$PJ/intake.md" | sed -n '/^## 受付/,/^## /p' | awk -F'|' '/^\|/ { n++; if (n>2) { gsub(/^ +| +$/,"",$2); gsub(/^ +| +$/,"",$11); if ($2!="") print ($11==""?"未対応":$11) } }')"
iopen="$(printf '%s\n' "$iv" | grep -cx '未対応')"; itotal="$(printf '%s\n' "$iv" | grep -c .)"
hs="$(states "$PJ/hypotheses.md" 'ID')"
hdec="$(printf '%s\n' "$hs" | grep -cxE '支持|棄却')"; htotal="$(table "$PJ/hypotheses.md" 'ID' | sed -n '2,$p' | grep -c .)"
edone="$(states "$PJ/research/experiments.md" 'ID' | grep -cx '完了')"
today="$(date +%Y-%m-%d)"
td="$("$(dirname "$0")/todo.sh" "$slug" 2>/dev/null)"
topen="$(printf '%s\n' "$td" | grep -c .)"
tover="$(printf '%s\n' "$td" | awk -F'\t' -v t="$today" '$1 ~ /^[0-9]{4}-/ && $1 < t' | grep -c .)"

# GitHub の直近7日（settings/projects.csv の repos 列。gh があれば gh、無ければ公開 API。数えられなければ空）
repos="$(awk -F',' -v s="$slug" 'NR==1 { for (i=1;i<=NF;i++) if ($i=="repos") k=i; next } k && $1==s { print $k }' "$ROOT/settings/projects.csv" 2>/dev/null \
  | tr ' ;' '\n\n' | sed -nE 's#.*github\.com/([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+[A-Za-z0-9_-]).*#repo:\1#p' | sed 's/\.git$//' | tr '\n' ' ')"
since="$(date -v-7d +%Y-%m-%d 2>/dev/null || date -d '7 days ago' +%Y-%m-%d)"
ghcount() {
  [ -n "$repos" ] || return 0
  q="$repos$1"
  if command -v gh >/dev/null 2>&1 && gh api -X GET search/issues -f q="$q" -f per_page=1 --jq .total_count 2>/dev/null; then return 0; fi
  command -v curl >/dev/null 2>&1 || return 0
  curl -fsG https://api.github.com/search/issues --data-urlencode "q=$q" --data-urlencode per_page=1 2>/dev/null | sed -nE 's/^ *"total_count": *([0-9]+).*/\1/p'
}
gissues="$(ghcount "is:issue is:closed closed:>=$since")"
gprs="$(ghcount "is:pr is:merged merged:>=$since")"

printf '%s\t%s\n' \
  'ルーブリック版' "$ver" '施策（提案中）' "$popen" '施策（採用後）' "$padopt" \
  '機能（リリース済み）' "$rel" 'レビュー回数' "$rev" 'リリース後の意見' "$fb" \
  '受付（未対応）' "$iopen" '受付（全件）' "$itotal" '仮説（判定済み）' "$hdec" '仮説（全件）' "$htotal" \
  '実験（完了）' "$edone" 'todo（未完了）' "$topen" 'todo（期限切れ）' "$tover" \
  '閉じた Issue（直近7日）' "$gissues" 'マージした PR（直近7日）' "$gprs"
