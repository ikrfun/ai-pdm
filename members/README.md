# members — メンバーごとの個人領域

## 目的
1. **ローカルにだけある情報を限りなくゼロにする。** 作業中のメモや判断は、自分のPCではなくここに残す。
2. **誰が今何をしているかを、見ようと思えば見られるようにする。** チーム内のコンフリクト（同じPJ・同じファイル・同じ機能を同時に触る）に早く気づく。
3. **個人のPCに依存すること（PC設定・絶対パスなど）を共有部分から切り分ける。**

## 中身
```
members/<id>/
├── personal.md            好み（話し方・報告の細かさなど）
├── now.md                 いまやっていること（PJ・作業・Issue・触る場所・PC・見込み）
├── todo.md                自分の todo（割り振られたタスクの状態・自分で足したタスク）
├── log/YYYY-MM-DD.md      作業ログ（エージェントが作業の区切りで追記）
└── machines/<マシン名>.md  PC固有の設定・絶対パス・ツールのバージョン
```

## 各PCの設定（人は何もしなくてよい）
エージェントが起動したときに足りなければ、了承を得て ai-pdm-setup で書く。macOS・Windows のどちらでも同じ3つ。
| 名前 | 中身 |
|---|---|
| AIPDM_MEMBER | 自分の id |
| AIPDM_MACHINE | このPCの名前（例: my-mbp、work-win） |
| AIPDM_ROOT | ワークスペースのフォルダ |

- macOS: `~/.zshrc` に `export AIPDM_MEMBER=<id>` などを書く。
- Windows: ユーザー環境変数に入れる（Git Bash から `setx AIPDM_MEMBER <id>` など）。くわしくは docs/setup-windows.md。
- 以前の名前（PM_MEMBER・PM_MACHINE・PM_ROOT）のままでも動く。エージェントが気づいて、了承を得て書き換える。

## ルール
- 個人領域はメンバー管理シートに行を足すと自動で作られる。`_template/` はそのひな形（ハーネスの一部）。
- エージェントが書いてよいのは作業している本人のフォルダだけ。他人のフォルダは読むだけ。
- 共有部分（projects/ settings/ feedback/）には絶対パスを書かない。フックが止める。必要なら machines/ に書き、共有部分では名前で参照する。
- todo: 管理者が `projects/<slug>/todo.md` でタスクを作って割り振り、担当者は自分の `todo.md` だけを更新する。全体の todo は両方から自動で作られる（`scripts/todo.sh`、dashboard、スプレッドシート）。
