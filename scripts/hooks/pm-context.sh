#!/usr/bin/env bash
# セッション開始時に、このワークスペースのPJ（1ワークスペース＝1PJ）の現在地を短く表示する（macOS標準bash 3.2でも動く書き方）。
# Claude Code: SessionStart フック。Codex/Kiro: 会話の最初に実行する（AGENTS.md 参照）。
# 旧名（PM_MEMBER など）からの移行: 新しい名前が無ければ古い名前を使う
AIPDM_MEMBER="${AIPDM_MEMBER:-${PM_MEMBER:-}}"; AIPDM_MACHINE="${AIPDM_MACHINE:-${PM_MACHINE:-}}"; AIPDM_ROOT="${AIPDM_ROOT:-${PM_ROOT:-}}"
ROOT="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
cd "$ROOT" || exit 0

to_epoch() {  # YYYY-MM-DD -> epoch秒（macOS / Linux 両対応）
  date -j -f %Y-%m-%d "$1" +%s 2>/dev/null || date -d "$1" +%s 2>/dev/null
}
today="$(date +%Y-%m-%d)"
now="$(to_epoch "$today")"

# --- ワークスペースの初期設定がまだなら ws-init を促す ---
if [ ! -f settings/workspace.md ]; then
  echo "## ワークスペース未設定"
  echo "（エージェントへ）settings/workspace.md がない。ws-init スキルの手順で、人間に質問しながら初期設定を進めること。"
  echo
else
  echo "## ワークスペース: $(grep -m1 '^- 名前:' settings/workspace.md | sed 's/^- 名前:[[:space:]]*//') / 型 $(cat harness/TEMPLATE_VERSION 2>/dev/null || echo 版不明)"
  echo
fi

# --- 誰が作業しているか（個人設定の読み込み） ---
if [ -n "${PM_MEMBER:-}${PM_MACHINE:-}${PM_ROOT:-}" ]; then
  echo "（エージェントへ）環境変数の名前が変わった（PM_MEMBER → AIPDM_MEMBER、PM_MACHINE → AIPDM_MACHINE、PM_ROOT → AIPDM_ROOT）。いまは古い名前でも動く。人間に1行で知らせ、許可を得てシェルの設定（macOS: ~/.zshrc、Windows: 環境変数）の名前を自分で書き換えること"
fi
if [ -z "$AIPDM_MEMBER" ]; then
  echo "## メンバー未設定"
  echo "（エージェントへ）AIPDM_MEMBER が未設定。人間に settings/members.csv のどの id か聞き、~/.zshrc への export AIPDM_MEMBER=<id> の追記を提案すること。"
elif [ -f "members/$AIPDM_MEMBER/personal.md" ]; then
  echo "## 作業者: $AIPDM_MEMBER（以下の個人設定を、全体ルールとPJルールの範囲内で反映すること）"
  cat "members/$AIPDM_MEMBER/personal.md"
else
  echo "## 作業者: $AIPDM_MEMBER"
  echo "（エージェントへ）members/$AIPDM_MEMBER/personal.md がない。人間に「メンバー管理シートに自分の行を足す」ことだけ頼むこと（Driveの同期待ちの可能性もある）。"
fi
echo

# --- このPCの設定（絶対パスなどPC固有の情報） ---
machine="${AIPDM_MACHINE:-$(hostname -s 2>/dev/null)}"
if [ -n "$AIPDM_MEMBER" ]; then
  mfile="members/$AIPDM_MEMBER/machines/$machine.md"
  if [ -f "$mfile" ]; then
    echo "## このPC: $machine（絶対パスやPC固有の設定は $mfile を参照すること）"
    sed -n '/^## パス/,/^## ツール/p' "$mfile" | grep '^|' 
  else
    echo "## このPC: $machine"
    echo "（エージェントへ）$mfile がない。pm-now の手順で環境を調べて自分で作ること。"
  fi
  echo
fi

# --- チームのいま（コンフリクトの早期発見） ---
rows() {  # now.md の作業行を「PJ<TAB>作業<TAB>Issue<TAB>触る場所」で出す
  [ -f "$1" ] || return 0
  awk -F'|' '/^\|/ && $2 !~ /^ *PJ *$/ && $2 !~ /^ *-+ *$/ && $2 !~ /^ *$/ {
    for(i=2;i<=6;i++){gsub(/^ +| +$/,"",$i)}; print $2"\t"$3"\t"$4"\t"$5 }' "$1"
}
mine="$( [ -n "$AIPDM_MEMBER" ] && rows "members/$AIPDM_MEMBER/now.md" )"
echo "## チームのいま（members/*/now.md）"
any=0
for f in members/*/now.md; do
  [ -f "$f" ] || continue
  who="$(basename "$(dirname "$f")")"
  case "$who" in _*) continue ;; esac
  [ "$who" = "$AIPDM_MEMBER" ] && continue
  updated="$(grep -m1 '更新:' "$f" | sed 's/.*更新:[[:space:]]*//')"
  rows "$f" | while IFS="$(printf '\t')" read -r pj work issue place; do
    any=1
    flag=""
    if [ -n "$mine" ]; then
      echo "$mine" | while IFS="$(printf '\t')" read -r mpj mwork missue mplace; do
        if [ -n "$issue" ] && [ "$issue" = "$missue" ]; then echo "⚠ 同じIssue($issue)"; break; fi
        if [ "$pj" = "$mpj" ]; then
          for tok in $(echo "$place" | tr '、,/' '   '); do
            case " $(echo "$mplace" | tr '、,/' '   ') " in *" $tok "*) echo "⚠ 同じ場所($tok)"; break 2 ;; esac
          done
          echo "△ 同じPJ"; break
        fi
      done > /tmp/pm-flag.$$
      flag="$(head -1 /tmp/pm-flag.$$)"; rm -f /tmp/pm-flag.$$
    fi
    echo "- $who: [$pj] $work ${issue:+($issue)} 触る場所: ${place:-未記入}（更新 ${updated:-不明}） $flag"
  done
done
echo "（エージェントへ）⚠ がある作業に入る前に、人間に相手との調整を勧めること。作業を始めたら自分の now.md を更新すること。"
echo

echo "## PM現在地（$today）"
found=0
for dir in projects/*/; do
  slug="$(basename "$dir")"
  case "$slug" in _*) continue ;; esac
  found=1
  phase="$(grep -m1 '現在の局面:' "$dir/project.md" 2>/dev/null | sed 's/.*現在の局面:[[:space:]]*//; s/[[:space:]]*<!--.*//')"
  last="$(ls "$dir"status/ 2>/dev/null | grep -E '^[0-9]{4}-[0-9]{2}-[0-9]{2}' | sort | tail -1 | cut -c1-10)"
  if [ -n "$last" ]; then
    days=$(( (now - $(to_epoch "$last")) / 86400 ))
    stale=""; [ "$days" -gt 7 ] && stale=" ⚠ 週次レビューが${days}日空いている（エージェントへ: 会話の区切りで週次レビューを提案すること）"
    status_txt="最終ステータス ${last}（${days}日前）${stale}"
  else
    status_txt="ステータス記録なし"
  fi
  high=$(grep -E '^\| *R-' "$dir/registers/risks.md" 2>/dev/null | grep '| *高 *|' | grep -vE 'クローズ|顕在化' | wc -l | tr -d ' ')
  open_issues=$(grep -E '^\| *I-' "$dir/registers/issues.md" 2>/dev/null | grep -vE '完了|クローズ' | wc -l | tr -d ' ')
  stage="$(grep -m1 '事業ステージ:' "$dir/project.md" 2>/dev/null | sed 's/.*事業ステージ:[[:space:]]*//; s/[[:space:]]*<!--.*//')"
  [ -z "$stage" ] && stage="$(grep -m1 '研究ステージ:' "$dir/project.md" 2>/dev/null | sed 's/.*研究ステージ:[[:space:]]*//; s/[[:space:]]*<!--.*//')" && [ -n "$stage" ] && stage="研究/${stage}"
  echo "- ${slug}: ステージ=${stage:-未設定} / 局面=${phase:-不明} / ${status_txt} / 高リスク ${high:-0}件 / 未解決課題 ${open_issues:-0}件"
  if [ -f "$dir/hypotheses.md" ] && ! grep -q '^- 種類: 研究' "$dir/project.md" 2>/dev/null; then
    hrows="$(grep -E '^\| *H-' "$dir/hypotheses.md")"
    h_all=$(printf '%s\n' "$hrows" | grep -c 'H-')
    h_open=$(printf '%s\n' "$hrows" | grep -E '未検証|検証中' | grep -c 'H-')
    h_fatal=$(printf '%s\n' "$hrows" | grep '致命的' | grep -E '未検証|検証中' | grep -c 'H-')
    week_ago="$(date -v-7d +%Y-%m-%d 2>/dev/null || date -d '7 days ago' +%Y-%m-%d)"
    reviews=0
    [ -f "$dir/customers/interviews.md" ] && reviews=$(grep -E '^\| *[0-9]{4}-[0-9]{2}-[0-9]{2}' "$dir/customers/interviews.md" | awk -F'|' -v d="$week_ago" '{gsub(/ /,"",$2); if ($2>=d) n++} END{print n+0}')
    warn=""; [ "$reviews" -eq 0 ] && warn=" ⚠ 直近7日のクライアントレビュー0件（エージェントへ: 今週見せられるものと相手を提案すること）"
    echo "    仮説 ${h_all}件（未確定 ${h_open} / うち致命的 ${h_fatal}）/ 直近7日のクライアントレビュー・インタビュー ${reviews}件${warn}"
  fi
  # 研究PJ: 仮説・実験・最良値
  if [ -f "$dir/research/questions.md" ]; then
    rrows="$(grep -E '^\| *RH-' "$dir/research/questions.md")"
    rh_all=$(printf '%s\n' "$rrows" | grep -c 'RH-')
    rh_open=$(printf '%s\n' "$rrows" | grep -E '未検証|検証中' | grep -c 'RH-')
    rh_tmp=$(printf '%s\n' "$rrows" | grep -c '（仮）')
    erows="$(grep -E '^\| *EXP_' "$dir/research/experiments.md" 2>/dev/null)"
    e_run=$(printf '%s\n' "$erows" | grep -E '設計中|実行中' | grep -c 'EXP_')
    e_done=$(printf '%s\n' "$erows" | grep '完了' | grep -c 'EXP_')
    best="$(grep -E '^\| *M-01 ' "$dir/research/baselines.md" 2>/dev/null | tail -1 | awk -F'|' '{gsub(/^ +| +$/,"",$3); gsub(/^ +| +$/,"",$6); print $3 (length($6)?" (比 "$6")":"")}')"
    rwarn=""; [ "$rh_tmp" -gt 0 ] && rwarn=" ⚠ 判定基準が（仮）の仮説 ${rh_tmp}件（エージェントへ: 次の実験の前に人間と決めること）"
    echo "    研究仮説 ${rh_all}件（未確定 ${rh_open}）/ 実験 進行中 ${e_run}・完了 ${e_done} / 主指標の最良値: ${best:-未記録}${rwarn}"
  fi
  # 人のtodo（todo.md＋members/<id>/todo.md を集めたもの）期限が近い3件。AIPDM_MEMBER があれば自分の分
  pjslug="$(basename "$dir")"
  AIPDM_ROOT="$ROOT" bash "$ROOT/scripts/todo.sh" "$pjslug" "${AIPDM_MEMBER:-}" 2>/dev/null | head -3 \
    | while IFS="$(printf '\t')" read -r due owner tid task st; do
        echo "    todo: ${task}（${due}・${owner}${st:+・$st}）"
      done
  # 進行中の FEAT
  for ff in "$dir"features/FEAT_*/feature.md; do
    [ -f "$ff" ] || continue
    fst="$(grep -m1 '^- 状態:' "$ff" | sed 's/^- 状態:[[:space:]]*//; s/[[:space:]]*<!--.*//')"
    case "$fst" in 完了*|見送り*|候補*) continue ;; esac
    fname="$(head -1 "$ff" | sed 's/^# *//')"
    fown="$(grep -m1 '^- 担当' "$ff" | sed -E 's/^- 担当[^:：]*[:：][[:space:]]*//')"
    fend="$(grep -m1 '^- スプリント:' "$ff" | sed -E 's/.*〜[[:space:]]*([0-9-]+).*/\1/')"
    frev="$(grep -m1 '^- レビュー回数:' "$ff" | sed 's/^- レビュー回数:[[:space:]]*//')"
    late=""
    if printf '%s' "$fend" | grep -qE '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'; then
      left=$(( ($(to_epoch "$fend") - now) / 86400 ))
      late=" / 残り${left}日"; [ "$left" -lt 0 ] && late=" / ⚠ スプリント終了から$(( -left ))日超過"
    fi
    chk=""
    case "$fst" in 清書*|最終レビュー*|開発*)
      miss=$(sed -n '/^### 開発前チェック/,/^##/p' "$ff" | grep -cE '^- \\?\[ \\?\]')
      [ "$miss" -gt 0 ] && chk=" / ⚠ 開発前チェックが${miss}件未了のまま開発中（エージェントへ: pm-check で行動例つきで知らせる）" ;;
    esac
    echo "    - ${fname}: ${fst} / 担当 ${fown:-未定}${late} / レビュー ${frev:-0}${chk}"
  done
  # 受付リスト（未対応の件数）
  if [ -f "$dir/intake.md" ]; then
    iopen=$(sed -n '/^## 受付/,/^## /p' "$dir/intake.md" | grep -E '^\| *IN-' | awk -F'|' '{gsub(/^ +| +$/,"",$11); if ($11=="" || $11=="未対応") n++} END {print n+0}')
    [ "$iopen" -gt 0 ] && echo "    受付リスト: 未対応 ${iopen}件（機能の担当者の todo に出ている。機能のないものは週次の全員会議で判定）"
  fi
done
[ "$found" -eq 0 ] && echo "- プロジェクトはまだありません。pm-start で立ち上げられます。"
# projects.csv にあるのにフォルダがないPJを知らせる
if [ -f settings/projects.csv ]; then
  tail -n +2 settings/projects.csv | cut -d, -f1 | while read -r s; do
    [ -n "$s" ] && [ ! -d "projects/$s" ] && echo "- ⚠ settings/projects.csv の $s に projects/$s/ がありません"
  done
fi

exit 0
