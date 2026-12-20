#!/usr/bin/env bash
# 全体の todo を決定論的に作って表示する（Apps Script の mergeTodo_ と同じ規則）。
#   projects/<slug>/todo.md（管理者が割り振り）＋ members/<id>/todo.md（本人が状態を更新）を ID でつなぐ。
#   完了・見送りは出さない。期限 → 担当 → ID の順。
# 使い方: scripts/todo.sh <slug> [担当のid]     出力: 期限<TAB>担当<TAB>ID<TAB>やること<TAB>状態
ROOT="${PM_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
slug="$1"; who="${2:-}"
[ -n "$slug" ] || { echo "使い方: $0 <slug> [id]" >&2; exit 1; }

# 各メンバーの「割り振られたタスク」の状態: id<TAB>ID<TAB>状態
states() {
  for f in "$ROOT"/members/*/todo.md; do
    [ -f "$f" ] || continue
    id="$(basename "$(dirname "$f")")"
    sed -n '/^## 割り振られたタスク/,/^## /p' "$f" | grep -E '^\| *[A-Za-z]' | grep -v '^| *ID *|' \
      | awk -F'|' -v id="$id" '{gsub(/^ +| +$/,"",$2); gsub(/^ +| +$/,"",$3); if ($2!="") print id "\t" $2 "\t" ($3==""?"未着手":$3)}'
  done
}
# 自分で足したタスク: 期限<TAB>担当<TAB><TAB>やること<TAB>状態
own() {
  for f in "$ROOT"/members/*/todo.md; do
    [ -f "$f" ] || continue
    id="$(basename "$(dirname "$f")")"
    sed -n '/^## 自分で足したタスク/,/^## /p' "$f" | grep -E '^\| ' | grep -v -E '^\| *PJ *\||^\|---' \
      | awk -F'|' -v id="$id" -v slug="$slug" '{for(i=2;i<=7;i++) gsub(/^ +| +$/,"",$i); if ($3!="" && ($2=="" || $2==slug)) print ($5==""?"9999-99-99":$5) "\t" id "\t~\t" $3 "\t" ($7==""?"未着手":$7)}'
  done
}
{
  if [ -f "$ROOT/projects/$slug/todo.md" ]; then
    st="$(states)"
    sed -n '/^## タスクと担当/,/^## /p' "$ROOT/projects/$slug/todo.md" | grep -E '^\| *[A-Za-z]' | grep -v '^| *ID *|' \
      | awk -F'|' -v st="$st" '
        BEGIN { n=split(st, L, "\n"); for (i=1;i<=n;i++) { split(L[i], c, "\t"); S[c[1] SUBSEP c[2]]=c[3] } }
        { for(i=2;i<=7;i++) gsub(/^ +| +$/,"",$i); if ($2=="" || $3=="") next;
          s=S[$5 SUBSEP $2]; if (s=="") s="未着手";
          print ($6==""?"9999-99-99":$6) "\t" $5 "\t" $2 "\t" $3 "\t" s }'
  fi
  own
} | awk -F'\t' -v who="$who" '$5!="完了" && $5!="見送り" && (who=="" || $2==who)' | LC_ALL=C sort -t "$(printf '\t')" -k1,1 -k2,2 -k3,3 -k4,4 | sed "s/9999-99-99/期限なし/; s/	~	/		/"
