
#!/usr/bin/env bash

# KUROGANE HEAVY INDUSTRIES / 黒鉄重工
# Hi-SYS Core - Database Account Provisioning

set -euo pipefail

cd "$(dirname "$0")/.."

SECRET="/root/.config/kurogane-dev/db_api_password"

if [[ ! -s "$SECRET" ]]; then
    echo "ERROR: API password file is missing."
    exit 1
fi

PASSWORD="$(cat "$SECRET")"

if [[ ! "$PASSWORD" =~ ^[a-f0-9]{64}$ ]]; then
    echo "ERROR: Invalid password file format."
    exit 1
fi

ACCOUNT="'hisys_api'@'172.22.0.0/255.255.0.0'"

printf '%s\n' \
    "CREATE USER ${ACCOUNT} IDENTIFIED BY '${PASSWORD}';" \
    "GRANT SELECT ON kurogane_core.divisions TO ${ACCOUNT};" \
    "GRANT SELECT ON kurogane_core.systems TO ${ACCOUNT};" \
    "GRANT SELECT ON kurogane_core.facilities TO ${ACCOUNT};" \
    "GRANT SELECT ON kurogane_core.system_health TO ${ACCOUNT};" |
docker compose exec -T database sh -c \
    'MYSQL_PWD="$(cat /run/secrets/db_root_password)" mariadb --protocol=socket -uroot'

unset PASSWORD

echo "Hi-SYS API account provisioned successfully."
