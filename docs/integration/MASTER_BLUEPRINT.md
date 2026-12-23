# Kurogane enterprise integration / 黒鉄重工 統合設計

Status: proposed architecture; V04 is a local prototype only. / 状態：設計案。V04 はローカル試作版のみ。

| System | Responsibility / 役割 | Boundary / 連携境界 |
|---|---|---|
| Hi-SYS | Corporate registry and terminal / 基幹情報端末・台帳 | Future authenticated API / 将来の認証付き API |
| SATGLOBE | Orbital assets and Kaguya Link / 軌道資産・通信 | Read-only metadata adapter initially / 初期は読み取り専用連携 |
| AKATSUKI-NET | Neo-Tokyo fictional autonomous pod transit and smart city / ネオ東京の架空自律型ポッド交通・都市基盤 | Simulated operations, no real city control / 模擬運用・実都市制御なし |
| DATA-NET | Blue-team monitoring and SOC / 防御側監視・SOC | Restricted event ingestion and analyst access / 制限付きイベント収集・分析者アクセス |
| Kagero | Independent authorized assessment training / 独立した許可済み診断演習 | Explicit assessment scope / 明示的な診断範囲 |

## Data ownership / データ所有権
Hi-SYS owns system IDs, bilingual metadata, division ownership and references. Applications retain their own operational records. No shared privileged DB accounts. DATA-NET stores security evidence separately; ingestion identities cannot read or alter evidence. / Hi-SYS はシステム識別子、日英メタデータ、所属部門、参照情報を管理する。運用データは各アプリが保持し、特権 DB アカウントを共有しない。DATA-NET は証拠を分離保管し、収集用 ID に閲覧・変更権限を与えない。

Proposed flow / 連携案: user → authenticated Hi-SYS → authorized service API → service-owned data. Service events → restricted collector → DATA-NET. Authorization enforced at every service, not by the frontend. / 各サービスで認可を強制し、画面側の制御に依存しない。

## Visual baseline / 視覚設計
Pure black, #E37139 phosphor, #784028 grid, original V03 emblem; restrained dot-matrix graphics; square cursor; bilingual by default, JA and EN selectable. / 純黒、橙色蛍光表示、銅色格子、既存 V03 標章、ドットマトリクス、角形カーソル、日英併記を既定とした言語切替。

References / 参考: `../references/v04/terminal-core.png`, `../references/v04/terminal-emblem.png`.

## Security / セキュリティ
No planted vulnerabilities, OS shell, credential collection, or live service changes in V04. Future controls: least privilege, independent authorization, audited access, TLS, validated inputs, separated test environments, backups and rollback. / 意図的な脆弱性、OS シェル、認証情報収集、稼働サービス変更は禁止。最小権限、個別認可、監査、TLS、入力検証、検証環境分離、バックアップと復旧を実装する。

## Sequence / 実装順序
1. Local terminal and bilingual acceptance / ローカル端末・日英表示確認。
2. Read-only inventory of actual services, data stores, and DATA-NET engine / 稼働サービス・データストア・監視基盤の読み取り専用調査。
3. Registry schema, API contracts, trust boundaries and threat model / 台帳スキーマ・API 契約・信頼境界・脅威モデル。
4. Identity, authenticated read-only connectors, and audit ingestion / 認証基盤・読み取り専用連携・監査イベント収集。
5. AKATSUKI-NET fictional pod operations with geographically plausible Tokyo-area basemap; verify map licensing and attribution before use. / 地理的に妥当な東京周辺地図を用いた架空交通運用。地図利用条件と帰属表示を事前確認。
6. Authorized assessments; actual findings, remediation, retest / 許可範囲内の診断、実際の指摘事項、修正、再検証。

Deployment gate / 配備条件: verify persistent firewall, strict client TLS, existing service regressions, authenticated routes and rollback before changing live services. / 稼働環境変更前にファイアウォール永続化、厳密な TLS 検証、既存サービス回帰確認、認証済み経路、復旧計画を確認する。

## V04.02 registry expansion / 台帳拡張
KANTOPAY and SERANO: existing fintech foundations; KOBE-GENESIS: existing bio-compute portal and synthetic iPSC research data; TACHIKOMA: existing robotics infrastructure. KAGAMI, KURAMORI, HAGANE, TATARA and KANAME remain proposed. HAGANE is fictional asset logistics only, without weapon control. / 金融、生命科学、自律機械の既存基盤を登録。認証、機密保管、架空装備、製造、産業設備は計画段階。兵器制御は対象外。

Local registry status is not live health. Launch is disabled until authenticated HTTPS routes and service-side authorization are verified. / ローカル登録状態は実稼働状態ではない。認証付きHTTPS経路とサービス側認可を確認するまで起動不可。
