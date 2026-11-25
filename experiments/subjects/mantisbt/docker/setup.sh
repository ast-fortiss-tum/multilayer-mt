#!/usr/bin/env bash
# Start N MantisBT 2.25.4 instances (BEWT's docker-compose.yml, one compose
# project per instance): instance k is http://localhost:$((8989+k)), containers
# mlmt-mantisbt-<k>-mantisbt-1 and mlmt-mantisbt-<k>-mysql-1. A new instance is
# installed with BEWT's Installer steps (install.mjs). Tests restore the
# database of their instance before they start (tests/support/mantis.ts).
#   ./setup.sh [N]          start N instances (default 4, as MultilayerMT's workers)
#   ./setup.sh --reset [N]  remove the instances first
#   ./setup.sh --stop [N]   stop them
set -euo pipefail
cd "$(dirname "$0")"
MODE=start
if [[ "${1:-}" == "--reset" || "${1:-}" == "--stop" ]]; then MODE=${1#--}; shift; fi
N=${1:-4}
for k in $(seq 0 $((N - 1))); do
  export SLOT=$k PORT=$((8989 + k))
  case $MODE in
    stop) docker compose stop >/dev/null 2>&1; echo "stopped instance $k"; continue ;;
    reset) docker compose down -v >/dev/null 2>&1 || true ;;
  esac
  docker compose up -d >/dev/null 2>&1
  url="http://localhost:$PORT"
  for i in $(seq 1 60); do
    code=$(curl -s -o /dev/null -w '%{http_code}' "$url/login_page.php" || true)
    [[ "$code" == 200 ]] && break
    sleep 2
  done
  if ! docker exec "mlmt-mantisbt-$k-mantisbt-1" test -f /var/www/html/config/config_inc.php; then
    sleep 5 # the database container needs a moment on first start
    node install.mjs "$url"
  fi
  echo "ready: $url (administrator / e2eW3Bt3s71nGB3nchM4rK)"
done
