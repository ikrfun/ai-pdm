#!/usr/bin/env bash
# 全体の todo を決定論的に作って表示する（Apps Script の mergeTodo_ / intakeTodos_ と同じ規則）。
#   projects/<slug>/todo.md（管理者が割り振り）＋ members/<id>/todo.md（本人が状態を更新）を ID でつなぎ、
#   受付リスト（intake.md）の未対応を、機能の担当者の「受付 n件を判定する」1行にまとめて足す。
#   完了・見送りは出さない。期限 → 担当 → ID の順。
# 使い方: scripts/todo.sh [slug] [担当のid]（slug を省くとワークスペースのPJ）
#   出力: 期限<TAB>担当<TAB>ID<TAB>タイトル<TAB>状態
# 旧名（PM_MEMBER など）からの移行: 新しい名前が無ければ古い名前を使う
AIPDM_MEMBER="${AIPDM_MEMBER:-${PM_MEMBER:-}}"; AIPDM_MACHINE="${AIPDM_MACHINE:-${PM_MACHINE:-}}"; AIPDM_ROOT="${AIPDM_ROOT:-${PM_ROOT:-}}"
ROOT="${AIPDM_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
slug="${1:-}"; who="${2:-}"
if [ -z "$slug" ]; then
  for d in "$ROOT"/projects/*/; do n="$(basename "$d")"; case "$n" in _*|.*) continue;; esac; [ -f "$d/project.md" ] && { slug="$n"; break; }; done
fi
[ -n "$slug" ] || { echo "使い方: $0 [slug] [id]" >&2; exit 1; }
PJ="$ROOT/projects/$slug"
trim='{for(i=1;i<=NF;i++) gsub(/^ +| +$/,"",$i)}'
# Google ドキュメントで編集されると記号の前に \ が付く（T\-001、FEAT\_001 など）ので外してから読む
section() { sed -e 's/&nbsp;/ /g' -e 's/\\\([][`*_{}()#+.!:<>~-]\)/\1/g' "$1" 2>/dev/null | sed -n "/^## $2/,/^## /p" | grep -E '^\| ' | grep -vE '^\| *:?-{3,}' | sed -n '2,$p'; }

states() {  # id<TAB>ID<TAB>状態
  for f in "$ROOT"/members/*/todo.md; do
    [ -f "$f" ] || continue; id="$(basename "$(dirname "$f")")"
    section "$f" '割り振られたタスク' | awk -F'|' -v id="$id" "$trim"' $2!="" {print id "\t" $2 "\t" ($3==""?"未着手":$3)}'
  done
}
own() {
  for f in "$ROOT"/members/*/todo.md; do
    [ -f "$f" ] || continue; id="$(basename "$(dirname "$f")")"
    section "$f" '自分で足したタスク' | awk -F'|' -v id="$id" "$trim"' $2!="" {print ($5==""?"9999-99-99":$5) "\t" id "\t~\t" $2 "\t" ($7==""?"未着手":$7)}'
  done
}
intake() {  # 未対応の受付を機能ごとに1行
  [ -f "$PJ/intake.md" ] || return 0
  feats="$(for ff in "$PJ"/features/FEAT_*/feature.md; do [ -f "$ff" ] || continue
    fid="$(head -1 "$ff" | sed -E 's/^# *(FEAT_[0-9]+).*/\1/')"; fname="$(head -1 "$ff" | sed -E 's/^# *FEAT_[0-9]+ *[:：] *//')"
    fown="$(grep -m1 -E '^- 担当' "$ff" | sed -E 's/^- 担当[^:：]*[:：][[:space:]]*([a-z0-9-]*).*/\1/')"
    printf '%s\t%s\t%s\n' "$fid" "$fname" "$fown"; done)"
  mgr="$(grep -m1 -E '^- 管理者' "$PJ/project.md" 2>/dev/null | sed -E 's/^- 管理者[^:：]*[:：][[:space:]]*([a-z0-9-]*).*/\1/')"
  section "$PJ/intake.md" '受付' | awk -F'|' -v feats="$feats" -v mgr="$mgr" "$trim"'
    BEGIN { n=split(feats, L, "\n"); for (i=1;i<=n;i++) { split(L[i], c, "\t"); NAME[c[1]]=c[2]; OWN[c[1]]=c[3] } }
    $2!="" && ($11=="" || $11=="未対応") { k=$9; C[k]++; if ($10!="" && !(k in O)) O[k]=$10 }
    END { for (k in C) {
      if (k!="" && (k in NAME)) print "9999-99-99\t" ((k in O)?O[k]:OWN[k]) "\tIN:" k "\t「" NAME[k] "」の受付 " C[k] "件を判定する\t未着手";
      else print "9999-99-99\t" mgr "\tIN:\t機能のない受付 " C[k] "件を全員会議で判定する\t未着手" } }'
}
{
  if [ -f "$PJ/todo.md" ]; then
    st="$(states)"
    section "$PJ/todo.md" 'タスクと担当' | awk -F'|' -v st="$st" "$trim"'
      BEGIN { n=split(st, L, "\n"); for (i=1;i<=n;i++) { split(L[i], c, "\t"); S[c[1] SUBSEP c[2]]=c[3] } }
      $2!="" && $3!="" { s=S[$6 SUBSEP $2]; if (s=="") s="未着手"; print ($7==""?"9999-99-99":$7) "\t" $6 "\t" $2 "\t" $3 "\t" s }'
  fi
  own
  intake
} | awk -F'\t' -v who="$who" '$5!="完了" && $5!="見送り" && (who=="" || $2==who)' \
  | LC_ALL=C sort -t "$(printf '\t')" -k1,1 -k2,2 -k3,3 -k4,4 | sed "s/9999-99-99/期限なし/; s/	~	/		/"
