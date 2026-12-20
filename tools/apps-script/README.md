# メンバー管理シート（Google スプレッドシート＋Apps Script）

エージェントに「メンバー管理シートを用意して」と言えば、`gas-deploy` スキルが clasp で作成・デプロイします。
コードを直したあとの再デプロイも同じスキルで行います。

## 人がやること（エージェントにはできない手順）
| いつ | やること | 所要 |
|---|---|---|
| 最初に1回（アカウントごと） | https://script.google.com/home/usersettings で「Google Apps Script API」をオンにする | 10秒 |
| 最初に1回（PCごと） | エージェントが `clasp login` を実行するとブラウザが開くので、Google アカウントを選んで許可する | 30秒 |
| デプロイ直後に1回 | エージェントが渡すシートのURLを開き、メニュー「pm-harness → 初期設定（最初に1回）」を押して権限を許可する | 1分 |
| メンバーが増えたとき | シートに1行足す（id, name, email, role, projects, status） | — |

## エージェントがやること
clasp のインストール確認、シートとスクリプトの作成、シートを pm-harness フォルダへ移動、`clasp push`、URLの案内、動作確認（members.csv と個人領域ができたか）。

## ファイル
- `members.gs` … 本体。シートに行が足されると `members/<id>/` を作り、`settings/members.csv` を書き出す
- `appsscript.json` … マニフェスト（タイムゾーン Asia/Tokyo）
- `.clasp.json` … デプロイ先（scriptId）。gas-deploy が作る。チームで1つのシートを共有するので、このファイルも共有する

## メモ
- メンバーへのフォルダ共有は自動ではしない。pm-harness フォルダ全体を Drive の共有で招待する。
- 退任した人は status を inactive にする（個人領域は消さずに残す）。
