# Security / セキュリティ
Only test owned or explicitly authorized lab targets. Keep intentionally vulnerable services isolated from production, work networks and the public internet. Use synthetic accounts and data. Do not publish credentials, private infrastructure details, raw sensitive logs or employer information. Record scope, findings, remediation and retests. Prototype controls are simulations and must not collect real credentials or imply real authentication. Review network isolation before deploying vulnerable services.

## Security Engineering Philosophy / セキュリティ設計方針

Kurogane Heavy Industries is a security-first enterprise cybersecurity homelab designed to reproduce realistic corporate information systems and infrastructure.

黒鉄重工は、実際の企業情報システムおよびインフラストラクチャを再現する、セキュリティ重視のサイバーセキュリティ検証環境です。

### Core Principles / 基本原則

- Secure by design / 設計段階からのセキュリティ
- Secure by default / 安全な初期設定
- Least privilege / 最小権限の原則
- Defense in depth / 多層防御
- Network segmentation / ネットワーク分離
- Continuous security validation / 継続的セキュリティ検証
- Authorized penetration testing / 許可された侵入テスト
- Evidence-based vulnerability reporting / 証拠に基づく脆弱性報告
- Remediation and retesting / 修正および再検証

### Vulnerability Policy / 脆弱性管理方針

The primary Kurogane environment must not contain intentionally introduced vulnerabilities, authentication bypasses, backdoors or artificial exploitation mechanisms.

黒鉄重工の主要環境には、意図的な脆弱性、認証回避機能、バックドア、人工的な攻撃用機構を導入しません。

Security assessments must focus on discovering genuine vulnerabilities, misconfigurations, implementation defects and architectural weaknesses.

All confirmed findings must be documented, prioritized, remediated and retested.

Testing is restricted to explicitly authorized systems and defined assessment boundaries.

Production stability, data integrity and infrastructure availability must be preserved.

### Educational Objectives / 学習目標

- CompTIA PenTest+ preparation
- OSCP / OSCP+ preparation
- Enterprise penetration testing
- Security engineering
- Defensive security operations
- Professional bilingual technical reporting

Kagero remains an independent training and assessment framework supporting the authorized evaluation of Kurogane infrastructure.
