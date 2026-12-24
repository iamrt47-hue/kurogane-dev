
#!/usr/bin/env bash

# KUROGANE HEAVY INDUSTRIES / 黒鉄重工
# Hi-SYS HTTPS GATEWAY
# REV.06-E

set -euo pipefail

umask 077

cd /root/projects/kurogane-dev/backend/hisys-gateway

export KHI_DEPLOYMENT_MODE=https

export KHI_GATEWAY_ORIGIN=https://corp.kurogane.internal:9443

export KHI_OIDC_ISSUER=https://kagami.kurogane.internal:9443/realms/kurogane

export KHI_GATEWAY_PORT=8095

export REQUESTS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt

export NO_PROXY=localhost,127.0.0.1,corp.kurogane.internal,kagami.kurogane.internal

export no_proxy="$NO_PROXY"

unset AUTHLIB_INSECURE_TRANSPORT

source /root/.config/hisys-dev/venv/bin/activate

echo '黒鉄重工 / KUROGANE HEAVY INDUSTRIES'
echo 'Hi-SYS // HTTPS STAGING GATEWAY'
echo "ORIGIN : $KHI_GATEWAY_ORIGIN"
echo "ISSUER : $KHI_OIDC_ISSUER"

exec gunicorn \
    --bind 127.0.0.1:8095 \
    --workers 1 \
    --worker-class sync \
    --threads 1 \
    --timeout 60 \
    --forwarded-allow-ips 127.0.0.1 \
    --log-level info \
    app:app
