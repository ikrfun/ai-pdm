---
name: pm-meeting
description: 会議（Google Meetの定例など）のメモや文字起こしが渡されたら、頼まれなくても使う。Driveにある Gemini のメモ・文字起こしを読み、決定事項は決定ログへ、リスクはリスク登録簿へ、アクションは GitHub Issue（開発・調査タスク）へ振り分け、会議の索引 meetings.md にリンクを残す。「議事録を整理して」「会議のまとめ」でも使う。
---
# pm-meeting — 会議記録の振り分け

会議の本文は Google Drive に置いたままにする。ここでは**振り分けと索引づくりだけ**を行う。

## 手順
1. 対象PJと会議を特定する。会議のファイルは Drive の「Google Meet/[<slug>] 定例/」にある。
2. 中身を読む:
   - Google Drive コネクタがあれば、それで Gemini のメモ・文字起こしを読む。
   - なければ人間に、そのドキュメントを「ファイル → ダウンロード → Markdown」で書き出すか、本文を貼ってもらう。
   - マウントされた Drive の `.gdoc` ファイルはリンクだけで中身が無いので、開こうとしない。
3. 次の4つに分けて、人間に一覧で見せる（推測が入るものは `（仮）`）:
   - **決定事項** → pm-decide の形式で `registers/decisions.md` へ
   - **リスク・課題** → pm-risk の形式で `registers/risks.md` / `issues.md` へ
   - **アクション（タスク）** → GitHub Issue の下書き（タイトル、種類 `type:dev`/`type:research`、担当、期限、完了条件）
   - **憲章・計画に関わる変更**（KPI、メンバー、定例の頻度など）→ pm-decide で扱う
4. 人間の確認後に書き込む。Issue は `gh` で作り、Project に追加する:
   ```
   gh issue create --repo <owner/repo> --title "<タイトル>" --label "type:dev" --body "<本文。最後に議事録のURL>"
   gh project item-add <Project番号> --owner <owner> --url <作ったIssueのURL>
   ```
   GitHub に繋がらないときは、下書きを人間に渡して終わる。
5. クライアントの要望・不具合・意見が出ていたら、続けて pm-intake で受付リストに下書きする（文字起こしのリンク付き、機能にひもづける）。
6. `meetings.md` に1行追記する: 日付 / 会議名 / メモ・文字起こし・録画のURL / 決定ID / 作ったIssue番号 / 次回日付。
7. 次回の定例日を project.md と照らし、ずれていれば指摘する。
