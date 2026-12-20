# ai-pdm — AIと進めるプロジェクト管理のテンプレート（新規事業向け・PMBOK第8版ベース）

**ルールに従うのはAIエージェント。人間は決めることと、発想することだけ。**

人間がいつもの言葉で話すと、エージェント（Claude Code / Codex / Kiro）がPMBOK第8版の型に沿って整理し、正しい書式・正しい場所に記録します。
新規事業では、クライアントのレビューをできるだけ多く入れて、事業価値の検証を速く回すことを重視しています。研究・技術検証のPJにも別の型で対応しています。

- このリポジトリは**全PJ共通のテンプレート**です。PJの記録・個人の設定は入れません。
- **1つのPJにつき1つのワークスペース**（Google Drive のフォルダ）を作り、そこに型を展開して使います。メンバー表・todo・受付リスト・dashboard はワークスペースに1つずつです。
- 人間は PM（決める人）、AI は PMO（整理・記録・提案する人）です。AI は提案しますが、決めません。

## できること

| こと | 中身 |
|---|---|
| 立ち上げ | 目的・メンバー・KPI（定量／定性と測り方）・定例・置き場所を対話で聞いて、憲章を作る |
| 現在地がわかる | **dashboard**（Apps Script の Web ページ）に、目的・KGI/KPI・ステージ・この先のタスク（暫定）・AIのおすすめ施策・課題と仮説を1画面で出す。朝会で開く想定 |
| 人のタスク | **todo**: タイトル・内容・完了条件・着手日・期限・担当・状態・備考。管理者1名が作って割り振り、担当者は自分の領域だけを更新する（同時に編集しても壊れない）。スプレッドシートにも写る |
| クライアントの声 | **受付リスト**: 会議の文字起こしから、要望・不具合を「いまの動き／期待する動き」の形で下書き。機能にひもづけて、その機能の担当者が判定し、決まったものだけ GitHub Issue にする |
| 仕様を言葉にする | **grill-me**: 人を質問攻めにして、ユースケース・ユーザーストーリー・受け入れ条件を聞き出す |
| 機能開発 | **FEAT**（1〜2週間で企画から開発まで）。開発前チェック → 企画が mock ブランチで機能を保証 → エンジニアが feat ブランチに清書してコードを保証 → 最終レビュー → リリース |
| 見落としを防ぐ | **見落としチェック**: 作業中・todo の整理中・週次に、「クライアントに聞く前に実装しようとしている」「チームのレビューがない」「要件が思い込みかも」などを、行動例つきで知らせる |
| 施策を回す | **評価軸（ルーブリック）**で施策を毎回同じ物差しで採点し、AI がおすすめの施策を出す。人は採用・見送りと、結果からの洞察を担う（human on the loop） |
| 記録と振り返り | 決定ログ・リスク・週次レビュー・振り返り。型への学びがたまると、型の修正案が出る |

### PJの種類
- **新規事業**（既定）: 事業ステージ（アイデア → 課題の検証 → 解決策の検証 → 市場適合 → 拡大）で現在地を示し、仮説をどれだけ早く確かめたかで進み具合を測る。リーンキャンバス・市場選定・競合・ポジショニング・SWOT・moat・グロース戦略のひな形つき（`docs/new-business.md`）。
- **研究・技術検証**: 研究ステージ（探索 → 仮説検証 → 有効性確認 → 統合・実用化 → まとめ・終了）。研究課題・ベースライン・実験・文献で進める（`docs/research.md`）。

## はじめかた（人間がやること）

**コマンドは打ちません。** PCに慣れていなくても、エンジニアでなくても、AIエージェントがあれば使えます。人がやるのは、エージェントに話しかけることと、ログイン・許可のボタンを押すことだけです。

**用意するもの**
- AIエージェント（例: Claude のデスクトップアプリの Claude Code。Codex・Kiro でもよい）
- パソコン版 Google ドライブ（Mac・Windows どちらでも）

**新しいPJを始めるとき**
1. Google ドライブに空のフォルダを作る（例: `my-app-ai-pdm`）。
2. エージェントで、そのフォルダを開く。
3. こう話しかける: **「https://github.com/ikrfun/ai-pdm を使って、このフォルダで新しいPJを始めたい」**
4. エージェントが、型の取り込み・このPCの初期設定・PJ名や目的の聞き取りを順に進めます。聞かれたことに答え、許可を求められたら押すだけです。

**すでにあるワークスペースに参加するとき**
- エージェントでワークスペースのフォルダを開き、「使い始めたい」と話しかける。このPCの初期設定がまだなら、エージェントが気づいて進めます。
- Windows の人は [Windows で使う](docs/setup-windows.md) も見てください（エージェントが代わりに入れるものの説明です）。

**ふだん**
- 思ったことを、そのまま話す。「今日やることは？」「クライアントに見せたら〜と言われた」「これ終わった」「〇〇さんに振って」「この機能を作りたい」「質問攻めにして」「定例のメモ渡すね」「やっぱり〜はやめる」など。
- エージェントが聞いてきたら、選ぶ・決める・答える。
- スキル名・ファイルの場所・書き方は覚えなくてよい。

**たまに**
- エージェントが型の修正を提案してきたら、OKするか決める（このリポジトリへの PR になります）。
- 「型を最新にして」と話しかける。PJの記録・個人領域・設定は上書きされません。

---
以下は、エージェントと、型を直す人のための資料です。

## エージェントへ: このリポジトリの URL を渡されて「始めたい」と言われたら
人にはコマンドを打たせない。以下を自分で実行し、人には許可とログインだけを頼む（OS は `uname -s`: `Darwin`＝macOS、`MINGW*` `MSYS*`＝Windows の Git Bash）。
1. git が無ければ、了承を得て入れる（macOS: `xcode-select --install`、Windows: `winget install --id Git.Git -e`）。gh は無くてよい（公開リポジトリなので git だけで取れる）。
2. テンプレートを取る: `git clone --depth 1 https://github.com/ikrfun/ai-pdm.git "$HOME/.cache/ai-pdm-template"`（あれば `git -C "$HOME/.cache/ai-pdm-template" pull --ff-only`）。
3. 開いているフォルダ（Google ドライブの中の空のフォルダ）に展開する: `bash "$HOME/.cache/ai-pdm-template/scripts/startup.sh" --no-launch "<このフォルダ>"`。
4. 展開したフォルダの `AGENTS.md` を読み、`scripts/hooks/pm-context.sh` を実行して、出てきた順に進める（このPCの初期設定は ai-pdm-setup、ワークスペースとPJは ws-init）。
- 「型を最新にして」と言われたら: 2 の pull のあと `bash "$HOME/.cache/ai-pdm-template/scripts/update.sh" "<ワークスペース>"`。

## 構成
```
AGENTS.md                    全エージェント共通のルール（最初に読む）
CLAUDE.md / .kiro/steering/  Claude Code / Kiro 用。AGENTS.md を読み込む
.agents/skills/              スキルの正本（.claude/skills/ へは scripts/sync-skills.sh でコピー）
scripts/startup.sh           新しいワークスペースを立ち上げる
scripts/setup.sh             このPCで使う準備（Claude Code のフックとスキル）
scripts/setup-check.sh       このPCの初期設定の済み・未済（起動時フックが呼び、未済なら ai-pdm-setup）
scripts/update.sh            型だけを最新にする
scripts/todo.sh              全体の todo を表示（todo.md＋各メンバーの todo＋受付リスト）
scripts/hooks/               pm-context.sh（起動時に現在地・todo・FEAT・受付を表示）
                             harness-guard.sh（型と他人の領域、管理者以外の todo.md への書き込みを止める）
                             log-reminder.sh（作業ログの書き忘れを知らせる）
templates/                   憲章・計画・todo・受付リスト・ユーザーストーリー・FEAT・評価軸・施策 など
docs/                        新規事業・研究・PMBOK8 の要約・情報の置き場所
tools/apps-script/           メンバー管理シート・dashboard・todo／受付リスト／仮説台帳／レビュー記録／指標の推移のシート（Apps Script）
projects/_example/           サンプルのPJ

（ワークスペースに展開すると、ここに PJ の記録ができる）
projects/<slug>/project.md        憲章（種類・管理者・ステージ・KPI）
projects/<slug>/dashboard.md      dashboard の元データ
projects/<slug>/todo.md           タスクと割り振り（管理者だけが書く）
projects/<slug>/intake.md         受付リスト（クライアントから聞いたこと）
projects/<slug>/user-stories.md   ユースケース・ユーザーストーリー
projects/<slug>/rubric.md         評価軸 / proposals.md 施策の一覧 / metrics.md 人が入れる数字
projects/<slug>/hypotheses.md     仮説台帳 / strategy/ 事業戦略 / customers/ 顧客の声
projects/<slug>/research/         （研究PJ）研究課題・ベースライン・実験・文献
projects/<slug>/features/FEAT_xxx-<名前>/  機能ごとのフォルダ（企画・開発前チェック・moc・レビュー・リリース後の意見）
members/<id>/                     個人領域: personal.md, now.md, todo.md, log/, machines/
settings/                         このPJのリンク（projects.csv）、メンバー一覧（members.csv、シートから自動生成）
feedback/lessons.md               型への学び
```

## 情報の置き場所
- PJ管理と会議の記録（Meet の文字起こし・メモ・録画）→ **Google Drive**（ワークスペース）
- 開発・調査タスク → **GitHub Projects / Issues**
- 1つの情報は1か所に置き、ほかにはリンクだけを置く。詳しくは `docs/info-architecture.md`、GitHub 側の準備は `templates/github/README.md`。

## 1つのファイルは1人が書く
同時に何人が使っても壊れないように、ファイルごとに書く人を決めています。
- `projects/<slug>/todo.md`: 管理者（憲章の「管理者」、1名だけ）
- `members/<id>/`: 本人だけ
- dashboard・todo シート・受付リストのシート: Apps Script が Drive の md から自動で作る（人は見るだけ）

## メンバー管理シート
- スプレッドシート「<PJ> メンバー」が、そのPJのメンバー表です。1行足すと、Apps Script が個人領域を作り、`settings/members.csv` を書き出します。
- role に「管理者」と書けるのは1名だけです。憲章の管理者と食い違うと警告します。
- 作成・更新はエージェントが clasp で行います（`.agents/skills/gas-deploy`、`tools/apps-script/README.md`）。

## ハーネス（触っちゃいけないフォルダ）
`AGENTS.md` `CLAUDE.md` `.agents/` `.claude/` `.kiro/` `templates/` `scripts/` `docs/` `harness/` `tools/` は型そのものです。
エージェントが書いてよいのは、`projects/`、`feedback/`、`settings/projects.csv`、作業者本人の `members/<id>/` だけです。
型を直すときは、人がワークスペースの直下に空ファイル `.harness-unlock` を置き、終わったら消します。

## スキル
| スキル | 使うとき |
|---|---|
| ws-init | 新しいワークスペースの初期設定（startup.sh から起動） |
| pm-start | PJの立ち上げ（憲章づくり）。すでにPJがあれば新しいワークスペースを案内 |
| grill-me | 質問攻めで仕様・ユースケース・ユーザーストーリーを聞き出す |
| pm-dashboard | dashboard の元データを最新にする |
| pm-todo | 人のタスクを足す・割り振る・終える |
| pm-intake | クライアントの声を受付リストに入れ、判定と Issue 化まで運ぶ |
| pm-check | 見落としを、行動例つきで随時知らせる。開発前チェック |
| feat-plan / feat-moc / feat-review / feat-release | 機能の企画 → moc・mock ブランチ → 清書とレビュー → リリース |
| pm-rubric / pm-propose | 評価軸を決める／施策を立案・採点して、おすすめを出す |
| biz-canvas / biz-market / biz-strategy / biz-validate / biz-gate | （新規事業）リーンキャンバス、市場と競合、戦略、仮説の検証、ステージの判定 |
| res-question / res-experiment / res-next | （研究）研究課題と仮説、実験、次の一手 |
| pm-plan / pm-meeting / pm-weekly / pm-risk / pm-decide / pm-retro | 計画、会議の記録、週次レビュー、リスク、決定、振り返り |
| pm-now / pm-coach | 作業の見える化／迷ったとき |
| gas-deploy | メンバー管理シート・dashboard の作成と更新（clasp） |

`grill-me` は Matt Pocock さんの [mattpocock/skills](https://github.com/mattpocock/skills)（MIT License）の grill-me / grilling を参考にしています。

## 型が育つループ
1. PJで使い、週次レビューと振り返りをする。
2. 型への学びが `feedback/lessons.md` にたまる（見落としチェックの項目も、ここから増える）。
3. 同じ学びが2回出たら、エージェントが修正案を出す → 人が承認 → このリポジトリへの PR → リリース → 各ワークスペースで `update.sh`。
変更履歴は `harness/CHANGELOG.md`。

## 注意
- Google Drive の中に `.git` を置くと、同期の競合で壊れることがあります。ワークスペースは Git で管理せず、型の正本はこのリポジトリにしてください。
- API キー・パスワード・口座情報は、Drive にもこのリポジトリにも置かず、各PCの環境変数やキーチェーンに置いてください。
