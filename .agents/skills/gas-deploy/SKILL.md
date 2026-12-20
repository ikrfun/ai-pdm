---
name: gas-deploy
description: メンバー管理シート（Google スプレッドシート＋Apps Script）と、そこに載る dashboard（Web ページ）・todo シートを clasp で作成・デプロイ・更新するときに使う。「メンバー管理シートを用意して」「dashboard を公開して」「Apps Script を更新して」「members.csv / todo が更新されない」でも使う。人にしかできない手順（API有効化・ログイン許可・初回の権限許可）だけを切り出して頼む。
---
# gas-deploy — メンバー管理シートと dashboard を clasp でデプロイ

対象: `tools/apps-script/`（members.gs, parse.gs, dashboard.gs, Dashboard.html, appsscript.json, .clasp.json）。
ここはハーネスの一部。**新規作成（.clasp.json がない）**のときは人間の依頼があれば進めてよい。**コードの変更を伴う更新**は `.harness-unlock` があるときだけ。

## 0. 前提チェック（エージェント）
1. `node -v` / `npm -v`。なければ人間に Node.js の導入（`brew install node` など）を提案し、許可を得て実行。
2. `clasp -v`。なければ許可を得て `npm install -g @google/clasp`（clasp 3.x 系。コマンド名は `create-script` `push` など）。
3. `clasp show-authorized-user`。未ログインなら手順1へ。

## 1. 人にしかできない準備（必要なときだけ、コピペで済む形で頼む）
- **Apps Script API の有効化**: 「https://script.google.com/home/usersettings を開き、Google Apps Script API をオンにしてください」
  （`clasp push` が "User has not enabled the Apps Script API" で失敗したときに頼む）
- **ログイン**: エージェントが `clasp login` を実行 → 「ブラウザが開くので、Drive のアカウント（ai-pdm フォルダの持ち主）を選び、権限の一覧で**『すべて選択』にチェックしてから**『続行』を押してください」（チェックしないとメールとプロフィールしか許可されず、シート作成が権限不足で止まる）
  ブラウザが開けない環境では `clasp login --no-localhost` を使い、表示されたURLを人間に渡す。
- 認証情報は `~/.clasprc.json`（各PCのホーム）に保存される。Drive や projects/ にコピーしない。

## 2. 新規作成（`tools/apps-script/.clasp.json` がないとき）
1. 作業ディレクトリは `$PM_ROOT/tools/apps-script`。
2. シートと紐づいたスクリプトを作る:
   `clasp create-script --type sheets --title "pm-harness メンバー" --rootDir .`
   - `create-script` は `appsscript.json` を既定の内容（webapp の設定なし・別のタイムゾーン）で**上書きする**。保護フォルダなので、作成の前に `cp appsscript.json /tmp/appsscript.json.keep` で控え、作成後に `cat /tmp/appsscript.json.keep > appsscript.json` で戻してから push する（フックで止まる場合は `.harness-unlock` を頼むか、`scripts/update.sh` で戻す）。
   - 生成された `.clasp.json` の `parentId`（シートID）を読む。なければ出力のURLから取る。
3. シートはマイドライブ直下に作られるので、pm-harness フォルダへ移す:
   - マウントされた Drive で `"<マイドライブ>/pm-harness メンバー.gsheet"` を `$PM_ROOT/` へ `mv`（マイドライブのパスは `members/<id>/machines/<PC名>.md` を参照）。
   - 見つからない・動かせないときは、人間に「マイドライブ直下の『pm-harness メンバー』を ai-pdm フォルダにドラッグしてください」と頼む。
   - スクリプトはシートが置かれたフォルダを pm-harness フォルダとして使うので、**移動してから**初期設定してもらう。
4. `clasp push --force`（.gs・.html・appsscript.json が送られる）。
5. 人間に頼む: 「https://docs.google.com/spreadsheets/d/<parentId>/edit を開き、メニュー『pm-harness → 初期設定（最初に1回）』を押して、権限を許可してください。そのあと自分の行（id, name, role など）を1行足してください」
   （初期設定で todo シートも作られ、1時間ごとに更新される）
5.5 **dashboard を Web アプリとして公開**: `clasp create-deployment --description "dashboard"`。URL は `clasp list-deployments` のデプロイID から `https://script.google.com/macros/s/<デプロイID>/exec`。
   - 公開範囲は appsscript.json の `webapp.access`（既定 MYSELF＝自分だけ）。チームに見せるときは人間の承認を得てから変える。
   - 人間に「この URL を開いて、権限を許可してください。ブックマークしておくと毎日開けます。PJを切り替えるには左上の選択か `?pj=<slug>`」と頼む。
6. 確認: 数十秒〜数分後に `settings/members.csv` に行が入り、`members/<id>/`（personal.md, now.md, log/, machines/）ができたことを確かめ、1行で報告する。Drive の同期待ちで遅れることがある。
7. シートのURLは `projects/ai-pdm/registers/decisions.md` に「メンバー管理シートを作成（URL）」として記録する（ハーネス側のファイルには書かない）。

## 3. 更新（コードを直したとき）
1. `.harness-unlock` があることを確認（なければ修正案を示して人間の承認を待つ）。
2. `cd $PM_ROOT/tools/apps-script && clasp push`。
2.5 dashboard（Web アプリ）にも反映するときは、同じデプロイを更新する: `clasp update-deployment <デプロイID>`（URL が変わらない）。新しく `create-deployment` すると URL が変わるので使わない。
3. 権限（スコープ）が増える変更なら、人間に「シートを開いて、メニューを一度実行し、権限を許可してください」と頼む。
4. `harness/CHANGELOG.md` に1行残す。

## よくある失敗
| 症状 | 対処 |
|---|---|
| `User has not enabled the Apps Script API` | 人間に API の有効化を頼む（手順1） |
| `Could not read API credentials` / 未ログイン | `clasp login`（手順1） |
| members.csv が更新されない | 初期設定（トリガー作成）がまだ。シートのメニューから実行してもらう |
| dashboard に「dashboard.md がまだありません」 | そのPJの dashboard.md を pm-dashboard で作る（Drive の同期を待つ） |
| todo が古い | シートのメニュー「todo を更新」。1時間ごとのトリガーがあるか確認 |
| dashboard のリンクがPJフォルダに飛ぶ | dashboard.md の詳細リンクの相対パスが間違っている。PJフォルダからのパスに直す |
| 個人領域が別の場所にできた | シートが pm-harness フォルダにない。移動してメニュー「個人領域を作成・CSVを書き出し」を実行 |
