# Windows で使う

ai-pdm のスクリプトとフックは bash で動きます。Windows では **Git Bash**（Git for Windows に入っています）を使います。
環境変数などの初期設定は、エージェントが起動したときに足りないものを見つけて、了承をとってから代わりにやります（ai-pdm-setup）。人がやるのは、下の「入れるもの」と、ログイン・許可のボタンだけです。

## 入れるもの（最初の1回）
| もの | 入れ方 | 何に使う |
|---|---|---|
| Git for Windows（Git Bash） | https://git-scm.com/download/win 、または `winget install Git.Git` | スクリプト・フックを動かす |
| GitHub CLI | `winget install GitHub.cli` のあと `gh auth login` | テンプレートの取得、Issue・PR |
| パソコン版 Google ドライブ | https://www.google.com/drive/download/ | ワークスペースを Drive に置く（例: `G:\マイドライブ\...`） |
| コーディングエージェント | Claude Code・Codex・Kiro のどれか | 対話して記録する |
| （任意）Node.js と clasp | `winget install OpenJS.NodeJS.LTS` のあと `npm i -g @google/clasp` | メンバー管理シート・dashboard を作る（gas-deploy） |

改行コードで .sh が壊れないよう、Git Bash で一度だけ: `git config --global core.autocrlf input`

## 新しいPJを始める
1. Google ドライブに空のフォルダを作る（例: `my-app-ai-pdm`）。
2. エクスプローラーでそのフォルダを開き、右クリック →「Open Git Bash here」。
3. macOS と同じ2行を貼る:
   ```
   gh repo clone ikrfun/ai-pdm "$HOME/.cache/ai-pdm-template" -- --depth 1 2>/dev/null || git -C "$HOME/.cache/ai-pdm-template" pull --ff-only
   bash "$HOME/.cache/ai-pdm-template/scripts/startup.sh" "$PWD"
   ```
4. エージェントが起動して質問してくるので答える。このPCの初期設定（環境変数）もこのときにやってくれます。

## すでにあるワークスペースに参加する
1. Git Bash でワークスペースのフォルダを開き、`bash scripts/setup.sh` を実行する。
2. エージェントを起動する。「このPCの初期設定がまだです」と聞かれたら、OK と答える。

## 環境変数（エージェントが設定するもの）
Windows ではユーザー環境変数に入ります（`setx`）。設定したあとは、ターミナルとエージェントを開き直すと有効になります。
| 名前 | 中身 |
|---|---|
| AIPDM_MEMBER | 自分の id（メンバー管理シートの id） |
| AIPDM_MACHINE | このPCの名前（例: `work-win`） |
| AIPDM_ROOT | ワークスペースのフォルダ（例: `G:\マイドライブ\my-app-ai-pdm`） |

以前の名前（PM_MEMBER など）が残っていても動きます。エージェントが書き換えを提案します。

## うまく動かないとき
- 「bash が見つからない」: Git for Windows を入れ直し、Claude Code などのエージェントを開き直す。
- `.sh` で `$'\r'` のエラー: 上の `core.autocrlf input` を設定してから、`bash "$HOME/.cache/ai-pdm-template/scripts/update.sh" "$PWD"` で型を入れ直す。
- Drive のファイルが開けない: パソコン版 Google ドライブで、そのフォルダを「オフラインで使用可能」にする。
