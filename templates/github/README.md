# GitHub 側の準備（PJごとに1回）

1. `ISSUE_TEMPLATE/` を、そのPJのリポジトリの `.github/ISSUE_TEMPLATE/` にコピーする。
2. ラベルを作る:
   `gh label create type:feature --color 0E8A16` / `gh label create type:experiment --color FBCA04` / `gh label create type:dev --color 1D76DB` / `gh label create type:research --color 5319E7`
3. GitHub Project（Projects v2）を作り、フィールドを追加: Status（候補 / 企画 / コンセプト / mock / 清書 / 最終レビュー / リリース済み / 完了 / 見送り）, Priority（P0/P1/P2）, Iteration または Milestone, KPI（テキスト）。
4. project.md の「置き場所」に Project とリポジトリのURLを書く。

## 機能（FEAT）の流れ
- FEAT は親Issue（type:feature, タイトル `[FEAT_xxx] 名前`）。担当をアサインする。調査（type:research）と開発（type:dev）は子Issue（sub-issue）。
- Status の流れ: 候補 → 企画 → コンセプト → mock（企画が機能を保証） → 清書（エンジニアがコードを保証） → 最終レビュー → リリース済み → 完了（または見送り）
- ブランチは prod（既定ブランチ）の最新から `feat/FEAT_xxx-<slug>`。Draft PR を早めに作ってデモに使い、最終レビューで Ready にする。リリース後の修正は `fix/FEAT_xxx-<内容>`。
- 企画・moc・レビュー記録・リリース後の意見は Google Drive の `projects/<slug>/features/FEAT_xxx-<slug>/` に置き、Issue と PR にはそのパスを書く。
- Iteration フィールド（1〜2週間）を FEAT のスプリントに使う。
