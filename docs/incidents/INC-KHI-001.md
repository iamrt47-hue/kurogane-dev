# INC-KHI-001 — HTTPS routing conflict / HTTPS 経路競合

**Status / 状態:** Workaround operational (operator-confirmed); final regression and persistence evidence pending. / 回避策による稼働確認済み。回帰・永続化の記録待ち。

| Stage / 段階 | Evidence / 根拠 |
|---|---|
| Symptom / 症状 | curl error 60, hostname mismatch / 証明書名の不一致 |
| Isolation / 切り分け | Local certificate SAN and key match verified; proxy bypass did not resolve error / SAN・鍵一致を確認、プロキシ回避でも継続 |
| Cause / 原因 | Live endpoint returned TRAEFIK DEFAULT CERT; K3s ServiceLB and NAT rules forwarded host 443 to Traefik despite Nginx listener / Nginx の待受にもかかわらず K3s の転送規則が Traefik へ誘導 |
| Remediation / 対処 | Dedicated Nginx port 8443, local hostname mapping and scoped firewall rule / 専用 8443、ローカル名前解決、限定ファイアウォール規則 |
| Result / 結果 | Correct live certificate observed, browser operation reported / 正しい提示証明書とブラウザー稼働を確認 |

**Lesson / 教訓:** A socket listener alone does not establish the network path. Compare certificates, inspect SNI and NAT, test from the client, and preserve existing workloads. / 待受ソケットだけでは通信経路を確定できない。証明書・SNI・NAT を確認し、クライアントから試験し、既存ワークロードを保護する。

Future standard-port routing through Traefik requires its own design and approval. / 将来の標準ポート連携は別途設計・承認する。
