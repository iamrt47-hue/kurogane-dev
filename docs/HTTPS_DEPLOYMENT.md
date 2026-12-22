# Internal HTTPS deployment / 内部 HTTPS 配備

Release: Hi-SYS V03-C. Browser operation reported successful on the local network, December 2026. / 2026年12月、内部ネットワークでのブラウザー稼働を確認（運用者報告）。

## Configuration / 構成

- Static release served by dedicated Nginx virtual host on Rocky Linux. / 専用 Nginx 仮想ホストで静的サイトを配信。
- Dedicated TLS port 8443, avoiding existing K3s Traefik port 443 forwarding. / K3s Traefik の 443 転送との競合を回避するため 8443 を使用。
- Private CA: encrypted RSA 4096-bit signing key kept off target; RSA 3072-bit server key generated on target. / 暗号化した RSA 4096 ビット CA 鍵は対象外に保管し、RSA 3072 ビットのサーバー鍵は対象上で生成。
- Server certificate valid 2026-12-22 through 2027-12-22 UTC; SAN covers the internal hostname and address. / 証明書は UTC 2026-12-22 から 2027-12-22 まで有効。SAN に内部ホスト名とアドレスを設定。
- TLS 1.2/1.3 configured; dedicated access/error logs and basic response headers. / TLS 1.2/1.3、専用アクセス・エラーログ、基本的なレスポンスヘッダー。
- LAN-restricted runtime firewall rule confirmed; no public exposure intended. / LAN 限定の実行時ファイアウォール規則を確認。外部公開は想定しない。

## Validation / 検証

Certificate chain verified with OpenSSL, matching RSA modulus digests confirmed, Nginx syntax passed, listener verified, live certificate identity inspected, browser success reported. / OpenSSL によるチェーン検証、RSA モジュラスの一致、Nginx 構文、リスナー、提示証明書、ブラウザー稼働を確認。

## Remaining checks / 残作業

Confirm permanent firewall rule, retirement of the temporary 443 rule, client-side strict TLS/HTTP test, existing service regression checks and renewal procedure. SELinux was permissive during deployment; hardening requires a separate reviewed change. / ファイアウォール永続化、一時的な 443 規則の削除、厳格な TLS・HTTP クライアント試験、既存サービスの回帰確認、更新手順を確認する。SELinux は配備時に permissive であり、強化は別途承認を要する。

Do not store keys or environment-specific configurations here. / 秘密鍵や環境固有の設定は保管しない。
