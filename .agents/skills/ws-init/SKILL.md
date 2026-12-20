---
name: ws-init
description: 新しいワークスペース（ai-pdm テンプレートから作ったPJのDriveフォルダ）の初期設定をするときに使う。startup.sh から起動されたとき、settings/workspace.md がないとき、「初期設定して」「立ち上げたい」と言われたときに、頼まれなくても使う。人間に質問しながら、ワークスペース・作業者・最初のPJ・外部サービスのつながりを順に整える。
---
# ws-init — ワークスペースの立ち上げ

人間はスキル名もファイルの場所も知らない前提で、会話だけで進める。一度に1〜2問。推測で埋めたものは（仮）を付ける。

## 1. ワークスペースを決める
- フォルダ名から名前の案を出す（例: `my-app-ai-pdm` → 「my-app」）。
- 1ワークスペース＝1PJ（決定ログ D-17）。別のPJをやりたいと言われたら、このワークスペースに足さず、`scripts/startup.sh` で新しいワークスペースを作るよう案内する。
- `templates/workspace.md` を `settings/workspace.md` にコピーして埋める。

## 2. 作業者とこのPCを決める（ai-pdm-setup の手順）
- 人間の id を聞く（他のワークスペースと同じ id を使う）。`members/<id>/` がなければ `members/_template/` から作る。
- このPCの環境変数（`AIPDM_MEMBER` `AIPDM_MACHINE` `AIPDM_ROOT`）と `members/<id>/machines/<PC名>.md` は、ai-pdm-setup の手順で整える（macOS・Windows 両方）。

## 3. このワークスペースのPJを立ち上げる
- pm-start の手順で、目的 → メンバー → KPI → 定例会議 → 置き場所 を聞き、`projects/<slug>/` と `settings/projects.csv` を作る。
- FEAT がすでに見えていれば feat-plan の「候補」として登録する。

## 4. 外部サービスとつなぐ（あとからでもよい。人間に「今やる／あとで」を聞く）
| つながり | エージェントがやること | 人間にしかできないこと |
|---|---|---|
| GitHub（タスク・コード） | `gh` でリポジトリ確認・ラベル作成・Issueテンプレート配置（templates/github/README.md） | `gh auth login`、GitHub Project の作成（エージェントが `gh project create` できればそれでよい） |
| メンバー管理シート | gas-deploy の手順 | Apps Script API のオン、`clasp login` の許可、シートの初期設定メニュー |
| Meet・カレンダー | 定例の予定名 `[<slug>] 定例` と説明欄の文面を作る | 予定の作成、Gemini のメモ・文字起こしをオンにする |
- つないだ先のURLは `settings/workspace.md` と憲章の「置き場所」に書く。

## 5. 仕上げ
- `members/<id>/log/<今日>.md` に立ち上げの記録を残し、`now.md` を更新する。
- 決まったことを1行ずつ報告し、次の一手を1つだけ示す（たいていは「FEAT の候補出し」か「週次レビューの日を決める」）。
