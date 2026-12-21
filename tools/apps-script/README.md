# メンバー管理シート（Google スプレッドシート＋Apps Script）

エージェントに「メンバー管理シートを用意して」と言えば、`gas-deploy` スキルが clasp で作成・デプロイします。
コードを直したあとの再デプロイも同じスキルで行います。

## 人がやること（エージェントにはできない手順）
| いつ | やること | 所要 |
|---|---|---|
| 最初に1回（アカウントごと） | https://script.google.com/home/usersettings で「Google Apps Script API」をオンにする | 10秒 |
| 最初に1回（PCごと） | エージェントが `clasp login` を実行するとブラウザが開くので、Google アカウントを選んで許可する | 30秒 |
| デプロイ直後に1回 | エージェントが渡すシートのURLを開き、メニュー「メンバー管理 → 初期設定（最初に1回）」を押して権限を許可する | 1分 |
| メンバーが増えたとき | シートに1行足す（id, name, email, role, status）。管理者は role に「管理者」と書く1名だけ | — |

## エージェントがやること
clasp のインストール確認、シートとスクリプトの作成、シートを ワークスペースのフォルダへ移動、`clasp push`、URLの案内、動作確認（members.csv と個人領域ができたか）。

## ファイル
- `members.gs` … 本体。シートに行が足されると `members/<id>/` を作り、`settings/members.csv` を書き出す
- `appsscript.json` … マニフェスト（タイムゾーン Asia/Tokyo）
- `.clasp.json` … デプロイ先（scriptId）。gas-deploy が作る。チームで1つのシートを共有するので、このファイルも共有する

## メモ
- メンバーへのフォルダ共有は自動ではしない。ワークスペースのフォルダ全体を Drive の共有で招待する。
- 退任した人は status を inactive にする（個人領域は消さずに残す）。


## dashboard と todo（dashboard.gs, parse.gs, Dashboard.html）
- 元データは `projects/<slug>/dashboard.md`（エージェントが pm-dashboard スキルで更新）と `project.md`（ステージ）。
- **dashboard**: Web アプリとしてデプロイした URL を開く。1PJ1画面（目的 → KGI・KPI → ステージ → 向かっている方向 → 課題と仮説）と todo タブ。PJの切り替えは左上、または `?pj=<slug>`。
- **todo シート**: PJの「人のタスク」（todo.md と各メンバーの todo.md を集めたもの）を期限順に並べる（3日以内は赤、7日以内は黄、詳細リンク付き）。10分ごと、またはメニュー「todo を更新」で作り直す。**状態・備考の列だけはシートで直してよい**（本人の行なら members/<id>/todo.md に自動で書き戻す）。ほかの列と、受付リスト・仮説台帳・レビュー記録のタブは、編集しようとすると「次の更新で消える」警告が出る（直すときはエージェントに話しかける）。PC上のエージェント用に `settings/todo.csv` も書き出す。
- **指標の推移タブ**: 記録から数えた指標（施策・リリース・レビュー回数・受付・仮説・todo の件数など）を `settings/metrics.csv` に1日1行ためて写す（同じ日は最後の値で置き換え）。GitHub の直近7日の閉じた Issue・マージした PR は `settings/projects.csv` の repos 列のリポジトリから数える（公開リポジトリは設定不要。非公開はスクリプトのプロパティ `GITHUB_TOKEN` に読み取り専用のトークン。この機能のため、外部への接続の許可を一度だけ求められる）。`projects/<slug>/metrics.md` の人が入れる数字は「指標（人が入れる）」タブに写す。
- 詳細リンクの相対パスは Drive のファイルの URL に変わる。GitHub Issue の URL はそのまま。
- 公開範囲は既定で自分だけ（appsscript.json の webapp.access）。
