---
name: ai-pdm-setup
description: このPCで ai-pdm を使う初期設定（環境変数 AIPDM_MEMBER / AIPDM_MACHINE / AIPDM_ROOT、このPCの設定ファイル、Claude Code のフックとスキル、git・gh）をするときに使う。起動時のフックが「このPCの初期設定が終わっていない」と出したとき、新しいPCや Windows で使い始めるとき、「初期設定して」「セットアップして」と言われたときに、頼まれなくても使う。macOS と Windows（Git Bash）に対応。
---
# ai-pdm-setup — このPCの初期設定

**使う人はコマンドを知らない前提で進める（決定ログ D-27）。** コマンドはすべてエージェントが実行し、人には許可とログインのボタンだけを頼む。コマンドを貼らせない。足りないものは `scripts/setup-check.sh` が教えてくれる（起動時フック pm-context.sh が呼んでいる）。

## 0. 始める前に
- 人に1行で聞く: 「このPCの初期設定がまだです。いま数分でやってよいですか？（環境変数とこのPCの設定ファイルを作ります）」。断られたら、その日はもう聞かない。
- `bash scripts/setup-check.sh` を実行し、足りないものだけを順にやる。`uname -s` で OS を見分ける（`Darwin`＝macOS、`MINGW*` `MSYS*`＝Windows の Git Bash）。

## 1. 自分の id とPCの名前を決める
- id: `settings/members.csv` の id から本人に選んでもらう（1問）。表に無ければ「メンバー管理シートに自分の行を足す」ことを頼む（人にしかできない。行を足すと members/<id>/ が自動で作られる）。
- PCの名前: `hostname -s`（Windows は `hostname`）を小文字にしたものを案に出し、そのままでよいか聞く。例: `my-mbp`、`work-win`。
- ワークスペースのフォルダ: いまのワークスペースの場所（`pwd`）。

## 2. 環境変数を書く（許可を得てから、エージェントが書く）
**macOS（zsh）**: `~/.zshrc` に追記する。古い `PM_` の行があれば書き換える。
```
sed -i '' -E 's/export PM_(MEMBER|MACHINE|ROOT)=/export AIPDM_\1=/' ~/.zshrc
grep -q '^export AIPDM_MEMBER=' ~/.zshrc || echo 'export AIPDM_MEMBER=<id>' >> ~/.zshrc
grep -q '^export AIPDM_MACHINE=' ~/.zshrc || echo 'export AIPDM_MACHINE=<PCの名前>' >> ~/.zshrc
grep -q '^export AIPDM_ROOT=' ~/.zshrc || echo 'export AIPDM_ROOT="<ワークスペースのフォルダ>"' >> ~/.zshrc
```
**Windows**: ユーザー環境変数にする（Git Bash から `setx` を使う。PowerShell・コマンドプロンプトでも同じ値が見える）。パスは Windows の書き方にする（`cygpath -w "$PWD"`）。
```
setx AIPDM_MEMBER "<id>"
setx AIPDM_MACHINE "<PCの名前>"
setx AIPDM_ROOT "$(cygpath -w "$PWD")"
```
古い名前が残っていれば消す（Git Bash が `/v` をパスに変えないよう `MSYS_NO_PATHCONV=1` を付ける）:
```
for v in PM_MEMBER PM_MACHINE PM_ROOT; do MSYS_NO_PATHCONV=1 reg delete 'HKCU\Environment' /v $v /f 2>/dev/null; done
```
- どちらも、**新しく開いたターミナルとエージェントから**有効になる。いまの会話では `export AIPDM_MEMBER=<id>` などを自分のシェルにも入れて続ける。終わったら「エージェントを一度閉じて開き直してください」と1行で伝える。

## 3. このワークスペースの準備
- `bash scripts/setup.sh` を実行する（Claude Code のフック `.claude/settings.json` と `.claude/skills/` を作る。Drive の同期で消えることがあるので、何度実行してもよい）。
- `members/<id>/machines/<PCの名前>.md` が無ければ、`members/_template/machines/_example.md` から作り、調べた値を入れる: OS、ワークスペースのフォルダ、git・gh・node・clasp のバージョン、使っているエージェント。絶対パスはここにだけ書く。
- git が無い: 了承を得て自分で入れる（macOS: `xcode-select --install` を実行し、出てきた画面の「インストール」だけ押してもらう。Windows: `winget install --id Git.Git -e`）。
- gh（GitHub CLI）は、GitHub の Issue・PR が必要になったときに入れる（macOS: `brew install gh`、Windows: `winget install --id GitHub.cli -e`）。ログインは `gh auth login --web` を自分で実行し、ブラウザの「許可」だけ押してもらう。
- メンバー管理シートを作る・直すのは gas-deploy（このスキルではやらない）。

## 4. 仕上げ
- もう一度 `bash scripts/setup-check.sh` を実行し、何も出なければ完了。残ったものは、人にしかできないもの（メンバー管理シートへの行の追加など）だけを、どこを押せばよいかまで1行ずつ頼む。
- `members/<id>/log/<今日>.md` に「このPCの初期設定」を1行残す。
- 報告は1行: 「このPC（<PCの名前>）を <id> として設定しました。エージェントを開き直すと反映されます。」

## Windows で気をつけること
- フックとスクリプトは bash で動く。Windows では Git for Windows の Git Bash を使う（Claude Code も Windows では Git Bash を使う）。
- Google ドライブは「パソコン版 Google ドライブ」でマウントする（例: `G:\マイドライブ\...`）。Git Bash では `/g/マイドライブ/...` に見える。
- 改行コードで .sh が壊れないよう、`git config --global core.autocrlf input` を自分で設定する。
