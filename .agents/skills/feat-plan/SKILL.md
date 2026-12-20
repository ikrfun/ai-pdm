---
name: feat-plan
description: 機能のアイデアが出たとき、「〜な機能を作りたい」「次のスプリントで何をやる？」「FEATを立てて」と言われたときに、頼まれなくても使う。FEAT番号を採番して機能フォルダ（企画ペライチ・レビュー記録・意見）を作り、担当とスプリントを決め、GitHub の Issue とブランチ名を用意する。
---
# feat-plan — FEAT の企画と立ち上げ

FEAT は「1〜2週間のスプリントで、企画から設計・開発までやる」大きさの機能。PJ全体は予測型、FEAT は適応型で回す（ハイブリッド）。

## アイデアの段階（候補）
- 1文にする:「<誰>が<何>できるようにする。そうすると<どのKPI>が良くなる」。
- GitHub に親Issue（type:feature, Status=候補）を下書きし、人間がOKなら作る。フォルダはまだ作らない。
- 「次に何をやる？」と聞かれたら、候補を 価値（KPIへの効き）/ 手間 / 不確かさ で並べて上位を提案する。選ぶのは人間。

## FEAT を始める（企画）
1. 番号を採番する: `projects/<slug>/features/` の最大の FEAT 番号 +1（3桁、例 FEAT_007）。名前は英小文字とハイフンの短い slug。
2. `templates/feature/` を `projects/<slug>/features/FEAT_<番号>-<slug>/` にコピーし、`{{NO}}` `{{NAME}}` `{{SLUG}}` `{{OWNER}}` を埋める（feature.md, reviews.md, feedback.md, moc/）。
3. 人間と決める（一度に1〜2問）:
   - 担当（`settings/members.csv` の id）と、スプリントの期間（1〜2週間。超えるなら FEAT を分ける提案）
   - **どの仮説（H-xx）を確かめる・支えるための FEAT か**（ひもづかない FEAT は作らない。仮説がなければ biz-canvas で先に登録）
   - **どのユーザーストーリー（US-xx, `user-stories.md`）のための FEAT か**（無ければ grill-me で聞いてから作る）
   - なぜ作るか・何ができるようになるか・やらないこと
   - 受け入れ条件（リリースしてよい条件。検証できる形で）
   - レビューに呼ぶクライアント（顧客）を**できるだけ多く**。コンセプト・デモの各段階で誰に見せるか（stakeholders.md・customers/interviews.md を参照）
4. わからないことのうち着手前に答えが要るものは、調査Issue（type:research, タイムボックス付き）にする。
5. GitHub: 親Issueを「[FEAT_<番号>] <名前>」にし、担当をアサイン、Status を「企画」に。本文に機能フォルダ（Drive）のパスを書く。
   ブランチ名は `feat/FEAT_<番号>-<slug>`（作るのは開発・デモに入るとき）。
6. 担当の `members/<id>/now.md` に FEAT を追記する（触る場所も）。
7. 1行で報告し、次の一手として feat-moc（ペライチmoc）を提案する。
