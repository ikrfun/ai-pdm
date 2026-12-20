# 型の変更履歴

- 2026-12-20 初版: AGENTS.md、7スキル（pm-coach/start/plan/weekly/risk/decide/retro）、テンプレート、SessionStartフックを作成
- 2026-12-20 v2: 憲章を「目的・メンバー・KPI（定量/定性×測定環境・測定方法）・定例会議・repo」構成に変更。ハーネス保護フック（harness-guard.sh）を追加し、型への学びを feedback/lessons.md へ移動
- 2026-12-20 v3: 情報の置き場所を分担（PJ管理・会議記録＝Google Drive、開発/調査タスク＝GitHub Projects）。pm-meeting スキル、meetings.md 索引、GitHub Issue テンプレート（dev/research）を追加。pm-weekly は GitHub Projects から集計
- 2026-12-20 v4: 設定の持ち方を追加（settings/projects.csv, members.csv, members/<id>/personal.md）。メンバー管理シート＋Apps Scriptで個人領域を自動作成。起動時フックで個人設定を読み込み、他人の個人領域への書き込みを禁止
- 2026-12-20 v5: 個人領域に now.md（いまやっていること）・log/・machines/（PC固有設定・絶対パス）を追加。起動時に他メンバーの作業と突き合わせてコンフリクトを警告。共有部分への絶対パスの書き込みをフックで禁止。pm-now スキル追加
- 2026-12-20 v6: 「ルールに従うのはエージェント、人間は決めて発想するだけ」を最上位方針に。AGENTS.md を再構成（会話から自動でスキルを選び記録、記録の可否は聞かず1行報告、⚠は自分で直す）。フックのメッセージをエージェント向けに変更。Stopフック（作業ログの自動記録）追加。README冒頭に「人間がやること」
- 2026-12-20 v7: gas-deploy スキル追加（clasp でメンバー管理シートを作成・デプロイ。人の手順は API有効化・clasp login の許可・初回の権限許可だけ）。Apps Script はシートのあるフォルダを自動で使う。scripts/setup.sh 追加
- 2026-12-20 v8: 機能（FEAT_xxx）単位の進め方を追加。FEATフォルダ（企画ペライチ・moc・レビュー記録・リリース後の意見）、feat-plan / feat-moc / feat-review / feat-release、評価軸＝リリースまでのレビュー回数と質。GitHub は親Issue＋ブランチ feat/FEAT_xxx-*＋Draft PR。起動時表示に進行中FEATを追加
- 2026-12-20 v9: テンプレート化。ikrfun/ai-pdm（公開）を型の正本にし、PJごとの Drive ワークスペースへ scripts/startup.sh で展開（agent が起動して ws-init で聞き取り）、scripts/update.sh で型だけ更新。型の改善はテンプレートへの PR
- 2026-12-20 v10: 新規事業に特化。事業ステージ（アイデア→課題の検証→解決策の検証→市場適合→拡大）、仮説台帳、事業戦略（リーンキャンバス・市場選定・競合分析・ポジショニングマップ・クロスSWOT・moat・グロース戦略）、顧客の声の索引。biz-canvas / biz-market / biz-strategy / biz-validate / biz-gate。FEATを仮説にひもづけ、クライアントレビューを最大化。type:experiment
- 2026-12-20 v11: PJの種類（新規事業／研究・技術検証）を追加。研究PJは研究憲章、research/（研究課題RQと仮説RH・評価指標とベースライン・実験 EXP_xxx の設計と結果・文献）、研究ステージ（探索→仮説検証→有効性確認→統合・実用化→まとめ・終了）。res-question / res-experiment / res-next。起動時表示に研究仮説・実験・主指標の最良値
- 2026-12-20 v12: dashboard と todo の元データ projects/<slug>/dashboard.md（目的・向かっている方向・指標・この先のタスク（暫定）・課題と仮説・リスク・人のtodo と詳細リンク）と pm-dashboard スキルを追加。人に見せる文でIDだけを書かないルールを追加
- 2026-12-20 v13: dashboard（Apps Script の Web ページ）と todo シートを実装（tools/apps-script/dashboard.gs, parse.gs, Dashboard.html）。元データは dashboard.md、todo は settings/todo.csv にも書き出す。起動時表示に期限が近い人の todo 3件。gas-deploy に Web アプリの公開手順
- 2026-12-20 v13.1: dashboard にリンク（Drive のPJフォルダは自動、ほかは dashboard.md の「リンク」）
- 2026-12-20 v14: human on the loop。評価軸（rubric.md・スコアラー）と施策の一覧（proposals.md）、pm-rubric / pm-propose スキル。dashboard に評価軸と AI のおすすめ施策を表示
- 2026-12-20 v15: dashboard v8（1PJ1画面、PJ切り替えを外す。KGI・KPI を数字のタイルに、評価軸・施策の中身は畳む、リンクは右上のメニュー、表示する文は25字目安）。todo を1ファイル1人に: 管理者（憲章の「- 管理者:」1名）が projects/<slug>/todo.md で割り振り、担当者は members/<id>/todo.md で状態を変え、全体は ID でつないで決定論的に作る（scripts/todo.sh・Apps Script、harness-guard が管理者以外の書き込みを止める）。pm-todo スキル。grill-me スキル（mattpocock/skills の grill-me を参考に、質問攻めでユースケース・ユーザーストーリーを聞き出す）と templates/user-stories.md。FEAT はユーザーストーリーにひもづける
- 2026-12-20 v16: grill-me 2回目から。todo の項目をいまのタスク表にそろえる（タイトル・内容・完了条件・着手日（対応中にした日を自動）・期限・担当・状態・備考）。受付リスト（projects/<slug>/intake.md が正本、シートの「受付リスト」タブに写す、機能 FEAT_ID にひもづけて担当者の todo に「受付 n件を判定する」、dashboard は件数だけ）と pm-intake。新機能の流れを「企画が dev から切った mock ブランチで機能を保証 → エンジニアが feat ブランチに清書してコードを保証」に（feature.md に企画担当・開発担当・開発前チェック）。見落としチェック pm-check（作業中・todo 整理中・週次に行動例つきで随時、開発前チェックがそろうまで feat ブランチを切らない、起動時に ⚠）。1ワークスペース＝1PJ に統一: メンバー管理シートは「<PJ> メンバー」でそのPJのメンバー表（projects 列を削除、role の「管理者」と project.md を突き合わせ）、メニュー名「メンバー管理」、workspace.md・ws-init・pm-start・settings・AGENTS・README・docs から複数PJ前提を除く
- 2026-12-20 v17: Google ドキュメントで読みやすく。 PJ・個人のひな形から HTML コメントと Mermaid を外し、選択肢と書き方を docs/record-formats.md に集約。AGENTS.md §7 に「Google ドキュメントで読みやすく書く」（使う書式・表は5列まで・先頭に要約）。開発前チェックは Docs のエスケープ（\[ \]）も数える。仮説台帳とレビュー記録もメンバー管理シートのタブ（「仮説台帳」「レビュー記録」）に毎時写す（syncLedgers_、列は md の見出しのまま）。Docs で編集された md（記号の前の \・&nbsp;・:---- の区切りなど）を Apps Script と todo.sh が戻してから読む（docsClean_）
