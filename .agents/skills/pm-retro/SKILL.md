---
name: pm-retro
description: マイルストーン到達、プロジェクト終了、大きな失敗のあとに振り返りを行い、PJ固有の学びを retro/ に、型（スキル・テンプレート・AGENTS.md）への改善点を feedback/lessons.md に記録する。型を育てるループの中心。
---
# pm-retro — 振り返りと型の改善

## 手順
1. 対象期間の status/、decisions.md、risks.md、issues.md を読み、事実のタイムラインを先に示す（主観の前に事実）。
2. 人間に聞く: よかったこと / 困ったこと / 次に試すこと（KPT）。AIエージェントの動きについても聞く（役に立った指摘・邪魔だった指摘）。
3. 計画との差を数字で: マイルストーンの遅れ日数、予算消化、成功指標の達成度。新規事業では加えて: 検証した仮説の数と速さ、クライアントレビューの件数、ステージの進み方、ピボットの有無。
4. `retro/<日付>-<名前>.md` に templates/retro.md の形で書く。
5. 学びを2種類に分ける:
   - **このPJだけの学び** → retro に残す
   - **型への学び**（スキルの手順、テンプレートの項目、AGENTS.mdのルール）→ `feedback/lessons.md` に追記
6. 型への学びはテンプレート（ikrfun/ai-pdm）を直すもの。feedback/lessons.md に同じ趣旨の学びが2回以上あれば、該当ファイルの修正案を差分で提示する。人間が承認し、リポジトリ直下に `.harness-unlock` を置いたら反映し、harness/CHANGELOG.md に1行追記する。反映後は `.harness-unlock` の削除を人間に頼む。
7. PJ終了時は project.md の局面を「終結」にし、成功指標の最終結果を書く。

## テンプレートへの提案（型の正本は GitHub の ikrfun/ai-pdm）
- 承認された型の修正は、ワークスペースを直接直すのではなく、テンプレートへの PR にする:
  1. `gh repo clone ikrfun/ai-pdm "$HOME/.cache/ai-pdm-template" -- --depth 1`（既にあれば `git -C ... pull --ff-only`）
  2. ブランチ `harness/<短い名前>` を切り、修正し、`harness/CHANGELOG.md` に1行足して PR を作る（本文に元の lessons とワークスペース名）
  3. マージ後、`bash "$HOME/.cache/ai-pdm-template/scripts/update.sh" "$AIPDM_ROOT"` で各ワークスペースへ反映する
