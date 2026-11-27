#!/usr/bin/env bash
# Start N PrestaShop 1.7.8.5 instances (BEWT's deployment, one compose project
# per instance): instance k is http://localhost:$((8480+k))/administrator/,
# containers mlmt-prestashop-<k>-prestashop-1 and mlmt-prestashop-<k>-some-mysql-1.
# A new instance is installed with BEWT's Installer and post-installation steps
# (install.mjs); then the committed parameters.php (the cookie keys of the
# installation the snapshots were recorded on) replaces the generated one, so
# that admin tokens and password checks match the snapshots. MySQL keeps its
# data in memory: the database is restored from tests/support/snapshots/01.sql
# on every start, and every test restores its own snapshot (tests/support/prestashop.ts).
#   ./setup.sh [N]          start N instances (default 4, as MultilayerMT's workers)
#   ./setup.sh --reset [N]  remove the instances first
#   ./setup.sh --stop [N]   stop them
#   ./setup.sh --record     re-install instance 0 and save its parameters.php and
#                           snapshot 01.sql (the fresh installation; see the README)
set -euo pipefail
cd "$(dirname "$0")"
MODE=start
if [[ "${1:-}" =~ ^--(reset|stop|record)$ ]]; then MODE=${1#--}; shift; fi
N=${1:-4}
[[ $MODE == record ]] && N=1
for k in $(seq 0 $((N - 1))); do
  export SLOT=$k PORT=$((8480 + k))
  app="mlmt-prestashop-$k-prestashop-1" db="mlmt-prestashop-$k-some-mysql-1"
  case $MODE in
    stop) docker compose stop >/dev/null 2>&1; echo "stopped instance $k"; continue ;;
    reset | record) docker compose down -v >/dev/null 2>&1 || true ;;
  esac
  docker compose up -d >/dev/null 2>&1
  # TCP, not the socket: the image's first-start initialisation runs a socket-only server
  for i in $(seq 1 90); do
    docker exec "$db" mysql -h127.0.0.1 -uroot -padmin -e 'SELECT 1' >/dev/null 2>&1 && break
    sleep 2
  done
  if docker exec "$app" test -d /var/www/html/install; then
    node install.mjs "http://localhost:$PORT" "$app"
    if [[ $MODE == record ]]; then
      docker exec "$app" cat app/config/parameters.php > parameters.php
      docker exec "$db" mysqldump -uroot -padmin --skip-comments --skip-dump-date --databases prestashop \
        2>/dev/null > ../tests/support/snapshots/01.sql
    fi
    docker cp parameters.php "$app:/var/www/html/app/config/parameters.php"
    docker exec "$app" sh -c 'chown www-data:www-data app/config/parameters.php && rm -rf var/cache/*'
  fi
  docker exec -i "$db" mysql -uroot -padmin 2>/dev/null < ../tests/support/snapshots/01.sql
  docker exec "$db" mysql -uroot -padmin prestashop -e \
    "UPDATE ps_shop_url SET domain='localhost:$PORT', domain_ssl='localhost:$PORT';
     UPDATE ps_configuration SET value='localhost:$PORT' WHERE name IN ('PS_SHOP_DOMAIN', 'PS_SHOP_DOMAIN_SSL');" 2>/dev/null
  echo "ready: http://localhost:$PORT/administrator/ (admin@prestashop.com / e2eW3Bt3s71nGB3nchM4rK)"
done
