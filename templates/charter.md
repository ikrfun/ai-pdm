# プロジェクト憲章: <PJ名>

- slug: <slug>
- 種類: 新規事業   <!-- 新規事業 / 研究・技術検証（研究は templates/research/charter.md を使う） -->
- 管理者: <id>   <!-- todo を作って割り振る人。1名だけ（members/ の id） -->
- 事業ステージ: アイデア   <!-- アイデア / 課題の検証 / 解決策の検証 / 市場適合 / 拡大 / 撤退 -->
- 現在の局面: 立ち上げ   <!-- 立ち上げ / 計画 / 実行 / 監視・コントロール / 終結 -->
- 北極星指標: （strategy/growth.md）
- 作成日: YYYY-MM-DD / 承認日: （未承認） / 承認者:

## 1. 目的
### 背景・なぜやるのか
### 終わったときに手に入っているもの
### やること / やらないこと（スコープ外）
- やること:
- やらないこと:

### 事業の骨格（詳細は strategy/）
- リーンキャンバス: strategy/lean-canvas.md / 仮説台帳: hypotheses.md
- 狙う市場（ビーチヘッド）: strategy/market.md
- 競合とポジショニング: strategy/competitors.md, strategy/positioning.md
- SWOT・moat・グロース戦略: strategy/swot.md, strategy/moat.md, strategy/growth.md
- 各ステージの出口条件（このPJ用に調整）: docs/new-business.md の既定値を使う / 調整:

## 2. メンバー
| 名前 | 役割 | 責任・決められること | 関与（時間/週） |
|---|---|---|---|
| <名前> | PM（最終決定者） |  |  |
| Claude / Codex / Kiro / ローカルLLM | PMO・実装支援 | 提案と記録のみ。決定はしない |  |

※ 外部の関係者（会社の上長、視聴者など）は registers/stakeholders.md へ。

## 3. KPI
### 定量KPI
| KPI | 目標値 | 測定環境（どこで・何のツールで） | 測定方法（計算式・頻度・誰が） | 現在値 | 最終結果 |
|---|---|---|---|---|---|
| 北極星指標 |  | strategy/growth.md |  |  |  |
| クライアントレビュー・インタビュー件数 | 週○件以上 | customers/interviews.md | 週ごとの行数。週次でエージェントが数える |  |  |
| 仮説の検証速度 | 1仮説○日以内 | hypotheses.md | 登録から判定までの日数の平均。週次 |  |  |
|  |  |  |  |  |  |

### 定性KPI
| KPI | 目指す状態 | 測定環境（どこで・誰に聞くか） | 測定方法（評価基準・頻度・誰が） | 現在の評価 | 最終結果 |
|---|---|---|---|---|---|
|  |  |  |  |  |  |

<!-- 定性KPIも「何をもって達成とみなすか」を5段階評価やチェックリストで決めておく -->

## 4. 定例会議
- 頻度: 毎週 <曜日> <時刻>（所要 <分>）
- 形式: <対面/オンライン/非同期（AIとの対話＋status記録）>
- 参加者:
- アジェンダ: 今週の学び（支持・棄却された仮説）→ クライアントの声 → KPI → リスク・課題 → 決めること（事業判断を含む）→ 来週確かめる仮説
- 記録: Meet の「メモを取る（Gemini）」と文字起こしを有効にする → 会議後に pm-meeting で振り分け、週次要約は status/YYYY-MM-DD.md（pm-weekly）
- カレンダー予定名: `[<slug>] 定例`（Drive で会議ごとのフォルダにまとまる）。説明欄に project.md と GitHub Project のURL
- 次回: YYYY-MM-DD

## 5. 置き場所（repo・タスク・会議）
| 種類 | 場所（URL/パス） | 備考 |
|---|---|---|
| PJ管理（この憲章など） | pm-harness/projects/<slug>/（Google Drive） |  |
| タスク（開発・調査） | <GitHub Project のURL> | type:dev / type:research |
| コード | <GitHub リポジトリのURL> | 開発PJのみ |
| 会議の記録 | <Google Meet/[<slug>] 定例 のURL> | 索引は meetings.md |
| 資料・成果物 | pm-harness/projects/<slug>/files/ |  |

## 6. 制約
- 期限:
- 予算（お金／API代／週あたり時間）:
- その他:

## 7. 初期リスク
→ registers/risks.md

## 8. テーラリング（この規模で省くもの・厚くするもの）
-
