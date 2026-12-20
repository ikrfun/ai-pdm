# settings — 全体の設定

| ファイル | 中身 | 誰が書く |
|---|---|---|
| projects.csv | PJの一覧と関連リンク（GitHub Project、リポジトリ、Meetフォルダ） | pm-start（エージェント）か人 |
| members.csv | メンバー一覧 | **メンバー管理シートの Apps Script が自動で書き出す。直接編集しない** |

- `projects.csv` の repos は複数あれば `;` 区切り。
- メンバーの追加・変更は、Google スプレッドシート「pm-harness メンバー」で行う（設定方法は `tools/apps-script/README.md`）。
- Google スプレッドシート本体は PC 上では `.gsheet`（中身のないリンク）なので、エージェントは CSV を読む。
