
#!/usr/bin/env bash

# KUROGANE HEAVY INDUSTRIES / 黒鉄重工
# KAGAMI Identity Database Provisioning

set -euo pipefail

cd "$(dirname "$0")/.."

SECRET="/root/.config/kagami-dev/app_password"

if [[ ! -s "$SECRET" ]]; then
    echo "ERROR: Database application secret missing."
    exit 1
fi

PASSWORD="$(cat "$SECRET")"

if [[ ! "$PASSWORD" =~ ^[a-f0-9]{64}$ ]]; then
    echo "ERROR: Invalid secret format."
    exit 1
fi

printf '%s\n' \
    "BEGIN;" \
    "CREATE ROLE kagami_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;" \
    "REVOKE CONNECT ON DATABASE postgres FROM PUBLIC;" \
    "REVOKE CONNECT ON DATABASE template1 FROM PUBLIC;" \
    "REVOKE ALL ON DATABASE kagami_identity FROM PUBLIC;" \
    "GRANT CONNECT ON DATABASE kagami_identity TO kagami_app;" \
    "REVOKE ALL ON SCHEMA public FROM PUBLIC;" \
    "CREATE SCHEMA kagami AUTHORIZATION kagami_app;" \
    "ALTER ROLE kagami_app IN DATABASE kagami_identity SET search_path TO kagami;" \
    "COMMIT;" |
docker compose exec -T database \
    psql -X -v ON_ERROR_STOP=1 \
    -U postgres -d kagami_identity

# Set password through psql's password command.
printf '%s\n%s\n' "$PASSWORD" "$PASSWORD" |
docker compose exec -T database \
    psql -X -v ON_ERROR_STOP=1 \
    -U postgres -d kagami_identity \
    -c '\password kagami_app'

unset PASSWORD

echo "[PASS] KAGAMI database identity provisioned."
echo "認証データベース権限設定完了"
