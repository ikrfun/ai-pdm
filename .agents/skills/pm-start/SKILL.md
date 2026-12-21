---
name: pm-start
description: ワークスペースのプロジェクトを立ち上げるときに使う（1ワークスペース＝1PJ）。対話で目的・メンバー・KPI（定量／定性と、それぞれの測定環境・測定方法）・定例会議・repoを引き出し、projects/<slug>/ にプロジェクト憲章（project.md）を書く。
---
# pm-start — 立ち上げ（憲章づくり）

## 手順
- **すでに `projects/` に別のPJがある**ときは、ここには作らない。新しいワークスペースを `scripts/startup.sh` で作り、そこで立ち上げるよう案内する（1ワークスペース＝1PJ。メンバー表・todo・dashboard はワークスペースに1つ）。
0. **PJの種類**を会話から判定する（迷ったら1問だけ聞く）: 売上・顧客・事業価値を確かめるなら **新規事業**、技術や手法が本当に効くか・どこまで言えるかを確かめるなら **研究・技術検証**（docs/research.md）。研究・技術検証なら、手順1の事業向けファイル（hypotheses.md・strategy/・customers/）の代わりに、`project.md` ← templates/research/charter.md、`research/{questions,baselines,experiments,literature}.md` ← templates/research/ の同名ファイル（`{{NAME}}` を埋める）、空の `research/experiments/` を作る。目的の質問は「事業ステージ」の代わりに「研究課題（RQ）・主指標・比べる相手（ベースライン）」を聞き、手順5は biz-canvas の代わりに res-question を提案する。
1. slug（英小文字・ハイフン）はエージェントが案を出し、人間がOKすれば決定。`projects/<slug>/` を作り、`templates/` から以下をコピーする:
   `project.md` ← templates/charter.md, `plan.md` ← templates/plan.md,
   `registers/{risks,issues,decisions,stakeholders}.md` ← templates/ の同名ファイル、`meetings.md` ← templates/meetings.md。`features/` は空で作る（FEAT は feat-plan で作る）。`hypotheses.md` ← templates/hypotheses.md、`strategy/` ← templates/strategy/、`customers/interviews.md` ← templates/customers/interviews.md（`{{NAME}}` を埋める）。`status/` と `retro/` は空で作る。`dashboard.md` ← templates/dashboard.md（憲章ができたら pm-dashboard で埋める）。`todo.md` ← templates/todo.md。憲章の「- 管理者:」に todo を割り振る人を1名だけ書く（ふつうは PM。聞いて決める）。メンバー管理シートでもこの人の role に「管理者」と書く。`intake.md` ← templates/intake.md（受付リスト）、`user-stories.md` ← templates/user-stories.md。`rubric.md` ← templates/rubric.md、`proposals.md` ← templates/proposals.md、`metrics.md` ← templates/metrics.md（KGI・KPI が決まったら pm-rubric で評価軸を決める）。
2. 憲章の章立て（目的 → メンバー → KPI → 定例会議 → repo）の順に、一度に1〜2問ずつ聞く:
   1. **目的**: なぜやるのか / 誰のどんな課題か / 今の事業ステージ / やらないことを最低2つ
   2. **メンバー**: 誰が関わり、誰が最終決定者か。AIエージェントに任せる役割は何か。`settings/members.csv` にいない人はメンバー管理シートへの追加を人間に頼む
   3. **KPI**: 定量KPIと定性KPIをそれぞれ1〜3個。各KPIについて必ず
      - 測定環境（どこで・何のツールで・誰に聞いて測るか）
      - 測定方法（計算式や評価基準・頻度・誰が測るか）
      を決める。測り方が決まらないKPIは `（仮）` を付け、計画局面の宿題にする。
   4. **定例会議**: 頻度（曜日・時刻）と形式（対面/オンライン/非同期）、参加者
   5. **置き場所**: GitHub Project（タスク）とリポジトリ（コード）のURL、Meet の定例予定名 `[<slug>] 定例`。GitHub側が未準備なら templates/github/README.md の手順を案内する
   6. 期限・予算の上限と、いま一番心配なこと（→ 初期リスクとして risks.md へ）
3. 答えを project.md に書く。答えが曖昧な項目は `（仮）` を付けて残し、先へ進む。
4. 規模を判断してテーラリングを提案する（例: 個人・3か月以内なら plan.md は「マイルストーン・予算・上位リスク」だけでよい）。
5. 憲章を書いたら、続けて biz-canvas（リーンキャンバスと仮説台帳）を提案する。市場・競合は biz-market で、エージェントが調べて下書きする。
5.5 `settings/projects.csv` に、このPJの1行を書く（slug, name, phase（研究PJも同じ列）, pm, GitHub Project URL, repos（;区切り）, Meetフォルダ URL, drive_path）。
6. 最後に憲章の要約を見せ、人間の承認をもらったら decisions.md に「憲章承認」を記録し、局面を「計画」に進める。
