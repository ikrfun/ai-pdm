# PC固有の設定: <マシン名>（{{ID}}）

<!--
このPCでしか成り立たない情報をここに集める。共有ファイル（projects/ settings/ など）には絶対パスを書かない。
共有ファイルでは `$PM_ROOT`（pm-harness のフォルダ）や下の「名前」で参照する。
APIキー・パスワードは書かない（環境変数やキーチェーンへ）。
ファイル名はマシン名: `echo $PM_MACHINE`、未設定なら `hostname -s` の値。
-->

- OS / 機種:
- 更新: YYYY-MM-DD

## パス
| 名前 | 絶対パス | 用途 |
|---|---|---|
| PM_ROOT | /Users/<you>/Library/CloudStorage/GoogleDrive-<account>/マイドライブ/pm-harness | この型 |
| repo:my-app | /Users/<you>/dev/my-app | クローン先 |

## ツール・ランタイム
| ツール | バージョン / 設定 | メモ |
|---|---|---|
| Claude Code |  |  |
| Ollama / ローカルLLM |  | エンドポイントは環境変数 |

## このPCだけの手順・注意
-
