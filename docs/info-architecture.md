# 情報の置き場所（3か所の役割分担）

**原則: 1つの情報は1か所にだけ置き、他の場所にはリンクを置く。** 中身をコピーしない。

| 置き場所 | 置くもの | 置かないもの |
|---|---|---|
| **Google Drive**（このワークスペースのフォルダを含む） | PJ管理（憲章・計画・リスク・決定・週次要約・会議の索引）、会議の記録（Meetの録画・文字起こし・Geminiのメモ）、資料・成果物 | タスクの一覧・進捗 |
| **GitHub Projects / Issues** | 開発タスク、調査タスク（タスク化したものはすべて）。進捗・担当・期限。開発PJのコード | 議事録の本文、PJ方針 |

PJ管理の Markdown は軽く保ち、議事録本文・録画・タスク詳細は持たない（リンクだけ）。

## Google Drive の構成（推奨）
```
マイドライブ/
├── <PJ>-ai-pdm/                ← このPJのワークスペース（型＋PJ管理）
│   └── projects/<slug>/
│       ├── project.md / plan.md / registers/ / status/ / retro/
│       ├── meetings.md          ← 会議の索引（日付・Driveのリンク・決定ID・作ったIssue）
│       └── files/               ← 資料・成果物（大きいファイル。git管理外）
└── Google Meet/                 ← Meet が自動で作る（2026年7月〜）。会議ごとにサブフォルダ
    └── [<slug>] 定例/            ← 繰り返し予定は1つのサブフォルダにまとまる
```
- Meet は会議のメモ・文字起こし・録画を、主催者のマイドライブの「Google Meet」フォルダに会議ごとのサブフォルダで保存する。**繰り返し予定は同じサブフォルダにまとまる**ので、PJごとに定例を1つの繰り返し予定にし、名前を `[<slug>] 定例` にする。
- Meet のファイルは移動しない（主催者が持ち主のまま）。`meetings.md` にサブフォルダと各ファイルのURLを書く。
- カレンダーの予定の説明欄に、PJの憲章（project.md）と GitHub Project のURLを書いておくと、Gemini が会議と PJ を結び付けやすい。

## GitHub の構成（推奨）
- PJごとに GitHub Project（Projects v2）を1つ。コードを持つPJはリポジトリも1つ。
- Issue の種類はラベルで分ける: `type:dev`（開発）, `type:research`（調査）。テンプレートは `templates/github/ISSUE_TEMPLATE/`。
- Project のフィールド: Status（Todo / In Progress / Done）, Priority（P0〜P2）, Iteration または Milestone, KPI（どのKPIに効くか）。
- 会議で出たアクションは Issue にし、本文に議事録（Drive）へのリンクを貼る。

## エージェントが気をつけること
- Drive をMacにマウントしていても、Google ドキュメント（Geminiのメモ・文字起こし）は `.gdoc` という**リンクだけのファイル**で、中身は読めない。中身は Google Drive コネクタで読むか、人間に「ファイル → ダウンロード → Markdown（.md）」で書き出してもらう。
- GitHub の操作は `gh` CLI を使う。Issue の作成・Project への追加は、人間が一覧を確認してから行う。
