#!/usr/bin/env bash
# Start N Kanboard 1.2.15 instances (BEWT's image kanboard/kanboard:v1.2.15, no
# post-installation steps): instance k is http://localhost:$((8280+k)), container
# mlmt-kanboard-<k>. Kanboard keeps its data in SQLite
# (/var/www/app/data/db.sqlite); tests restore that file before they start
# (tests/support/kanboard.ts).
#   ./setup.sh [N]          start N instances (default 4, as MultilayerMT's workers)
#   ./setup.sh --reset [N]  remove the instances first
#   ./setup.sh --stop [N]   stop them
set -euo pipefail
MODE=start
if [[ "${1:-}" == "--reset" || "${1:-}" == "--stop" ]]; then MODE=${1#--}; shift; fi
N=${1:-4}
for k in $(seq 0 $((N - 1))); do
  name="mlmt-kanboard-$k" port=$((8280 + k))
  case $MODE in
    stop) docker stop "$name" >/dev/null 2>&1 || true; echo "stopped instance $k"; continue ;;
    reset) docker rm -f -v "$name" >/dev/null 2>&1 || true ;;
  esac
  if docker inspect "$name" >/dev/null 2>&1; then docker start "$name" >/dev/null
  else docker run -d --name "$name" -p "$port:80" -t kanboard/kanboard:v1.2.15 >/dev/null; fi
  url="http://localhost:$port"
  for i in $(seq 1 60); do
    code=$(curl -s -o /dev/null -w '%{http_code}' "$url/?controller=AuthController&action=login" || true)
    [[ "$code" == 200 ]] && break
    sleep 1
  done
  echo "ready: $url (admin / admin)"
done
