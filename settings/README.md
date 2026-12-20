# settings — ワークスペース（＝1つのPJ）の設定

| ファイル | 中身 | 誰が書く |
|---|---|---|
| projects.csv | このPJの関連リンク（GitHub Project、リポジトリ、Meetフォルダ）。1行だけ（_example はサンプル） | pm-start（エージェント）か人 |
| members.csv | このPJのメンバー一覧 | **メンバー管理シートの Apps Script が自動で書き出す。直接編集しない** |

- `projects.csv` の repos は複数あれば `;` 区切り。
- メンバーの追加・変更は、Google スプレッドシート「<PJ> メンバー」で行う（設定方法は `tools/apps-script/README.md`）。
- Google スプレッドシート本体は PC 上では `.gsheet`（中身のないリンク）なので、エージェントは CSV を読む。
