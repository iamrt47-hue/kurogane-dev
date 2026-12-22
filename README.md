# Kurogane Heavy Industries / 黒鉄重工

**Hi-SYS V03-C — Corporate Information System / 基幹情報システム**

`v0.3.0` release candidate · Internal HTTPS operational (user-confirmed)  
`v0.3.0` リリース候補 · 内部 HTTPS 稼働確認済み（利用者確認）

## Overview / 概要

Kurogane Heavy Industries (KHI) is a fictional Japanese industrial megacorporation and an independent, authorized cybersecurity engineering homelab. Its purpose is to build realistic enterprise applications, study their security, and document reproducible defensive and penetration-testing workflows for a cybersecurity career in Japan.

黒鉄重工（KHI）は、架空の日本の巨大産業企業を題材とした独立したサイバーセキュリティ検証環境です。実践的な企業向けシステムの構築と安全性の検証を通じて、再現可能な防御・侵入テストの手順を記録し、日本でのサイバーセキュリティ分野のキャリア形成を目指します。

## Current release / 現行リリース

- **Interface / 画面:** Bilingual EN/JP retro-mainframe design, black background, Japanese phosphor orange `#E37139`, rotating 3D dot-matrix emblem, breathing neural sphere, CRT scanlines and block cursor. / 日英二言語のレトロなメインフレーム風画面、黒背景、橙色の蛍光表示、回転する立体ドットマトリクス企業標章、呼吸するように動く球体、走査線、ブロックカーソル。
- **Application / アプリケーション:** Static HTML, CSS and JavaScript; sample searchable archive and simulated access gateway. / 静的 HTML・CSS・JavaScript、検索可能なサンプル資料、模擬認証画面。
- **Infrastructure / 基盤:** Rocky Linux, dedicated Nginx HTTPS virtual host, private CA, TLS 1.2/1.3 configuration and LAN-restricted firewall rule. / Rocky Linux、専用 Nginx HTTPS 仮想ホスト、プライベート認証局、TLS 1.2/1.3 設定、LAN 限定のファイアウォール規則。
- **Validation / 検証:** Certificate chain and key match verified; live certificate identity confirmed; browser operation reported by the operator. Firewall persistence and regression checks remain to be documented. / 証明書チェーンと鍵の一致、実際に提示される証明書を確認済み。ブラウザーでの稼働は運用者が確認済み。ファイアウォール設定の永続化と回帰確認は記録待ち。

## Architecture / 構成

```mermaid
flowchart LR
    A[Development / 開発] --> B[Git repository / 版管理]
    B --> C[Static Hi-SYS release / 静的サイト]
    D[Private CA / 認証局] --> E[Nginx TLS / HTTPS]
    C --> E
    E --> F[Authorized LAN client / 許可端末]
```

Existing SatGlobe/Kaguya Link and AKATSUKI-NET services remain separate. Kagero (陽炎) is a separate operator CLI and learning system, not a KHI corporate division. Integration requires explicit approval and a reviewed boundary.

既存の SatGlobe／Kaguya Link、AKATSUKI-NET は分離して運用します。陽炎（Kagero）は独立した運用 CLI・学習システムであり、黒鉄重工の事業部門ではありません。連携には明示的な承認と境界の確認が必要です。

## Project roadmap / 開発計画

| Phase | Objective / 目標 | Status / 状態 |
|---|---|---|
| 00 | Development environment and Git / 開発環境・版管理 | Complete / 完了 |
| 01 | Corporate visual identity / 企業画面設計 | Approved / 承認済み |
| 02 | Private HTTPS deployment / 内部 HTTPS 配備 | Operational; closeout pending / 稼働中・完了確認待ち |
| 03 | Database and archive API / データベース・資料 API | Next / 次工程 |
| 04 | Authentication, RBAC, sessions / 認証・権限制御・セッション | Planned / 計画中 |
| 05 | Corporate divisions and isolated infrastructure / 事業部門・分離基盤 | Planned / 計画中 |
| 06 | Audit logging and monitoring / 監査ログ・監視 | Planned / 計画中 |
| 07 | Kagero integration / 陽炎との連携 | Planned / 計画中 |
| 08 | Authorized assessments and remediation / 許可済み診断・改善 | Planned / 計画中 |
| 09 | Bilingual professional portfolio / 日英技術ポートフォリオ | Ongoing / 継続 |

See [ROADMAP.md](ROADMAP.md) for acceptance criteria. / 完了基準は開発計画を参照してください。

## Run locally / ローカル起動

From the repository root / リポジトリ直下で実行:

```bash
python3 -m http.server 8089 --bind 127.0.0.1 --directory prototype-v03
```

Open `http://localhost:8089`. This development server is not a production TLS service. / 開発用サーバーであり、本番用 TLS サービスではありません。

## Documentation / 技術文書

- [Project context / 基本方針](PROJECT_CONTEXT.md)
- [Roadmap / 開発計画](ROADMAP.md)
- [Design system / 視覚設計](docs/DESIGN_SYSTEM.md)
- [Architecture / 構成](docs/ARCHITECTURE.md)
- [HTTPS deployment / HTTPS 配備](docs/HTTPS_DEPLOYMENT.md)
- [Incident INC-KHI-001 / 障害記録](docs/incidents/INC-KHI-001.md)
- [Security / セキュリティ](SECURITY.md)
- [Certification mapping / 資格学習対応](docs/CERTIFICATION_MATRIX.md)
- [Changelog / 変更履歴](CHANGELOG.md)

## Security and scope / セキュリティ・対象範囲

All corporate identities and archive data are fictional. The current access gateway does not implement actual authentication. HTTPS protects transport; it does not grant authorization. All testing must be confined to owned or explicitly authorized isolated systems. No credentials, private keys, sensitive logs or real operational addressing belong in this repository. This project supports PenTest+ and OSCP/OSCP+ preparation; it does not claim certification attainment or affiliation with any real company.

企業情報と資料は架空のものです。現行の認証画面は実際の認証を実装していません。HTTPS は通信を保護するものであり、アクセス権限を付与するものではありません。検証は所有または明示的に許可された分離環境に限定します。認証情報、秘密鍵、機密ログ、実運用のネットワークアドレスはリポジトリに含めません。本プロジェクトは PenTest+ および OSCP/OSCP+ の学習を目的とし、資格取得や実在企業との関係を示すものではありません。
