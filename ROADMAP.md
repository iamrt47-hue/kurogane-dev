# Development roadmap / 開発計画

Baseline: Hi-SYS V03-C, December 2026 / 基準：2026年12月

| Phase | Deliverable / 成果物 | Acceptance criteria / 完了基準 | State / 状態 |
|---|---|---|---|
| 00 | Git workspace / Git 開発環境 | Separate repository, documented boundaries / 独立リポジトリ・境界の文書化 | Complete / 完了 |
| 01 | Hi-SYS visual system / 画面設計 | Approved browser preview, bilingual labels, phosphor #E37139 / 画面承認・日英表示・指定色 | Complete / 完了 |
| 02 | Internal HTTPS / 内部 HTTPS | Trusted TLS, browser success, persistent firewall, regression evidence / TLS 信頼性・表示成功・永続化・回帰確認 | Operational; closeout pending / 稼働中・確認待ち |
| 03 | Corporate database / 企業データベース | Schema, migrations, synthetic seed data, validated archive API and tests / スキーマ・移行・模擬データ・API・テスト | Next / 次工程 |
| 04 | Identity and access / 認証・権限 | Server-side authentication, least privilege, RBAC and session tests / サーバー認証・最小権限・RBAC・セッション検証 | Planned / 計画中 |
| 05 | Divisions and infrastructure / 事業部門・基盤 | Reviewed network boundaries, separate authorized targets, asset registry / ネットワーク境界・分離対象・資産台帳 | Planned / 計画中 |
| 06 | Security monitoring / 監視 | Audit events, log retention, detection and response tests / 監査イベント・保存・検知対応検証 | Planned / 計画中 |
| 07 | Kagero integration / 陽炎連携 | Documented API contract and scoped operator workflow / API 契約・対象範囲の明確化 | Planned / 計画中 |
| 08 | Security engagements / セキュリティ診断 | Written scope, findings, remediation and retest evidence / 許可範囲・所見・改善・再検証 | Planned / 計画中 |
| 09 | Portfolio / ポートフォリオ | Sanitized bilingual case studies and reproducible demonstrations / 機密除去済み日英事例・再現可能な実演 | Ongoing / 継続 |

## Next sprint / 次の作業

- Close HTTPS deployment checks before tagging. / タグ付け前に HTTPS 配備確認を完了する。
- Define fictional corporate entities, archive classification and access requirements. / 架空企業の組織・資料分類・アクセス要件を定義する。
- Choose a backend and database after reviewing requirements; do not assume a framework. / 要件確認後にバックエンドと DB を選定する。
- Develop migrations, seed data and API tests in isolation before any production integration. / 本番連携前に分離環境で移行・初期データ・API テストを構築する。
