# ai-pdm — 新規事業のための、AIと進めるプロジェクト管理テンプレート（PMBOK第8版ベース）

**ルールに従うのはAIエージェント。人間は決めることと、発想することだけ。**
**クライアントのレビューをできるだけ多く入れ、事業価値の検証を高速に回す。**
研究・技術検証のPJ（技術や手法が本当に効くかを確かめる）にも、別の型で対応しています（docs/research.md）。
人間がいつもの言葉で話すと、エージェントがPMBOKの型に沿って整理し、正しいフォーマット・正しい場所に記録していきます。
Claude Code / Codex / Kiro で共通に使えます。

- このリポジトリ（`ikrfun/ai-pdm`, 公開）は **全PJ共通のテンプレート**。PJの記録は入れません。
- PJごとに Google Drive に **ワークスペース**（例: `マイドライブ/my-app-ai-pdm`）を作り、そこに型を展開して使います。

## 人間がやること（これだけ）
**新しいPJを始めるとき**
1. Google Drive に空のフォルダを作る（例: `my-app-ai-pdm`）。
2. ターミナルでそのフォルダに移動し、次の2行を貼る:
   ```
   gh repo clone ikrfun/ai-pdm "$HOME/.cache/ai-pdm-template" -- --depth 1 2>/dev/null || git -C "$HOME/.cache/ai-pdm-template" pull --ff-only
   bash "$HOME/.cache/ai-pdm-template/scripts/startup.sh" "$PWD"
   ```
3. coding agent が起動して、PJ名や目的・メンバー・KPIなどを質問してくるので、答える。
   環境変数の設定、PCの設定の記録、GitHub やメンバー管理シートの準備は、エージェントが確認をとって代わりにやります（ログインや許可のボタンだけ頼まれます）。

**ふだん**
- 思ったことを、そのまま話す。「この事業って成り立つ？」「競合どこ？」「クライアントに見せたら〜って言われた」「ピボットすべき？」「動画のPJを始めたい」「今週の進捗まとめて」「API代が心配」「やっぱり縦動画だけにする」「定例のメモ渡すね」など。
- エージェントが聞いてきたら、選ぶ・決める・答える。
- スキル名、ファイルの場所、書き方は覚えなくてよい。

**たまに**
- エージェントが型の修正を提案してきたら、OKするかどうか決める（テンプレートへの PR になります）。
- 型を最新にしたいとき: ワークスペースで `bash "$HOME/.cache/ai-pdm-template/scripts/update.sh" "$PWD"`（先に `git -C "$HOME/.cache/ai-pdm-template" pull --ff-only`）。PJの記録は上書きされません。

---
以下はエージェントと、型を作り直す人のための資料です。

## 構成
```
AGENTS.md                 共通ルール（全エージェントが最初に読む）
CLAUDE.md                 Claude Code 用。AGENTS.md を読み込むだけ
.kiro/steering/           Kiro 用。AGENTS.md を常時読み込む
.agents/skills/           スキルの正本（Codex 等が読む）
.claude/skills/           Claude Code 用のコピー（scripts/sync-skills.sh で同期）
.claude/settings.json     SessionStart フック設定
scripts/startup.sh        新しいワークスペースを立ち上げる（型の展開 → setup → agent 起動）
scripts/update.sh         型だけを最新にする（PJの記録は触らない）
scripts/hooks/pm-context.sh  PJの局面・todo・FEAT・受付・高リスク数を表示
docs/new-business.md      新規事業の方針・フレームワーク・事業ステージと出口条件
docs/research.md          研究・技術検証PJの進め方・研究ステージと出口条件
docs/pmbok8-quickref.md   6原則・7領域・5局面の要約とチェック項目
docs/info-architecture.md 情報の置き場所（Drive / GitHub）
templates/                憲章・計画・週次・リスク・課題・決定・関係者・振り返り
projects/<slug>/          このワークスペースのPJ（1つだけ。_example はサンプル）
projects/<slug>/strategy/  リーンキャンバス・市場・競合・ポジショニング・SWOT・moat・グロース
projects/<slug>/hypotheses.md  仮説台帳
projects/<slug>/rubric.md      評価軸（ルーブリック・スコアラー）。AI が施策を採点する物差し
projects/<slug>/proposals.md   施策の一覧（AI のおすすめと結果）
projects/<slug>/dashboard.md   dashboard の元データ
projects/<slug>/todo.md        人のタスクと割り振り（管理者だけが書く）
projects/<slug>/customers/ 顧客の声（インタビュー・クライアントレビューの索引）
projects/<slug>/research/  （研究PJ）研究課題と仮説・評価指標とベースライン・実験（EXP_xxx）・文献
projects/<slug>/features/FEAT_xxx-<名前>/  機能ごとのフォルダ（企画・moc・レビュー記録・リリース後の意見）
feedback/lessons.md        型への学び。ここから型が育つ
harness/CHANGELOG.md      型の変更履歴
settings/projects.csv     このPJの関連リンク（GitHub Project・リポジトリ・Meetフォルダ）
settings/members.csv      メンバー一覧（メンバー管理シートから自動生成）
members/<id>/              個人領域: personal.md（好み）, now.md（いまやっていること）, log/（作業ログ）, machines/（PC固有設定・絶対パス）
tools/apps-script/        メンバー管理シート用の Apps Script
```

## 情報の置き場所
- PJ管理と会議の記録（Meetの文字起こし・メモ・録画）→ **Google Drive**
- 開発・調査タスク → **GitHub Projects / Issues**
詳しくは `docs/info-architecture.md`。GitHub 側の準備は `templates/github/README.md`。

## 設定の持ち方（全体共通＋個人）
- 全体ルール: AGENTS.md / PJルール: projects/<slug>/project.md / 個人: members/<id>/personal.md
- メンバーの追加は Google スプレッドシート「<PJ> メンバー」に1行足すだけ。Apps Script が個人領域を作り、members.csv を書き出す（設定は `tools/apps-script/README.md`）。
- 各PCで `export PM_MEMBER=<id>` と `export PM_MACHINE=<PC名>` を設定すると、エージェントが起動時にその人の個人設定とPC設定を読み、他メンバーの作業中の内容と突き合わせてコンフリクトを知らせる。
- 個人領域の目的は、ローカルにだけある情報をなくすこと、チームの「いま」を見えるようにすること、PC固有の設定・絶対パスを共有部分から切り分けること（`members/README.md`）。

## ハーネス（触っちゃいけないフォルダ）
`AGENTS.md` `CLAUDE.md` `.agents/` `.claude/` `.kiro/` `templates/` `scripts/` `docs/` `harness/` は型そのものです。
AIが書いてよいのは `projects/` と `feedback/` だけです。
Claude Code では `scripts/hooks/harness-guard.sh` が変更を自動で止めます。
型を直すときは、人がリポジトリ直下に空ファイル `.harness-unlock` を置き、終わったら消してください（`touch .harness-unlock` / `rm .harness-unlock`）。

## スキル
| スキル | 使うとき | 主な局面 |
|---|---|---|
| biz-canvas | リーンキャンバスと仮説台帳（リスクの大きい仮説から） | アイデア〜 |
| biz-market | 市場選定（TAM/SAM/SOM・ビーチヘッド）、競合分析、ポジショニングマップ | アイデア〜 |
| biz-strategy | クロスSWOT、参入障壁（moat）、グロース戦略（北極星・AARRR・採算・ランウェイ） | 〜拡大 |
| biz-validate | クライアントレビュー・インタビュー・実験で仮説を高速に検証 | いつでも |
| biz-gate | 事業ステージの判定と、続ける・ピボット・撤退の判断 | 区切り |
| ws-init | 新しいワークスペースの初期設定（startup.sh から起動） | 立ち上げ |
| pm-coach | 迷った・次に何をすべきか | いつでも |
| pm-now | 作業の開始・区切り・終了（いまやっていることの見える化、PC固有設定の記録） | いつでも |
| pm-start | PJを始める（憲章づくり） | 立ち上げ |
| pm-plan | 計画を立てる・見直す | 計画 |
| pm-meeting | 会議後に Meet のメモを決定・リスク・Issue へ振り分け | 実行／監視・コントロール |
| feat-plan | 機能（FEAT_xxx）の企画・採番・担当とスプリントの決定 | 実行 |
| feat-moc | ペライチmocを作り、コンセプトの合意をとる | 実行 |
| feat-review | ブランチでのデモ・レビューの反復、最終レビュー（コード品質） | 実行／監視・コントロール |
| feat-release | リリース、リリース後の意見と修正、FEATの完了 | 実行／終結 |
| pm-weekly | 週次レビュー・進捗まとめ（GitHub Projects から集計） | 実行／監視・コントロール |
| pm-risk | 心配ごと・問題の登録と見直し | いつでも |
| pm-decide | 決めた・変えたの記録（変更管理） | いつでも |
| pm-retro | 振り返り・型の改善 | 終結・区切り |
| gas-deploy | メンバー管理シート（Apps Script）を clasp で作成・更新 | 準備 |

## 型が育つループ
1. PJで pm-weekly を回し、区切りで pm-retro を行う
2. 型への学びが `feedback/lessons.md` にたまる
3. 同じ学びが2回出たら、エージェントがスキル等の修正案を出す → 人が `.harness-unlock` を置いて反映 → CHANGELOG に記録

## セットアップの詳細（エージェントが代わりにやる内容）
1. このフォルダを Google Drive 上の好きな場所に置く（例: `マイドライブ/my-app-ai-pdm`）。
2. ターミナルで `cd` して `chmod +x scripts/*.sh scripts/hooks/*.sh` を実行（Driveを経由すると実行権限が外れることがある）。
3. `~/.zshrc` に `export PM_MEMBER=<自分のid>`、`export PM_MACHINE=<このPCの名前>`、`export PM_ROOT="<このフォルダの絶対パス>"` を追加する。
4. Claude Code / Codex / Kiro をこのフォルダで起動し、「pm-coach」や「新しいPJを始めたい」と話しかける。
5. スキルを編集したら `scripts/sync-skills.sh` で Claude 用にコピーする。

### Gitについての注意
Google Drive の同期フォルダ内で `.git` を使うと、同期の競合でリポジトリが壊れることがあります。
おすすめは **GitHub（非公開）を正本にし、Drive は閲覧・Gemini連携用の置き場にする** 形です。
Drive上でGitを使う場合は、1台のMacからだけ操作してください。
