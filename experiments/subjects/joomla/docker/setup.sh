#!/usr/bin/env bash
# Start N Joomla 4.2.0 instances (BEWT's image olianasd/joomla4stile: Apache and
# MySQL in one container, already installed): instance k is
# http://localhost:$((8580+k)), container mlmt-joomla-<k>. Tests restore the
# database of their instance before they start (tests/support/joomla.ts).
#   ./setup.sh [N]          start N instances (default 4, as MultilayerMT's workers)
#   ./setup.sh --reset [N]  remove the instances first
#   ./setup.sh --stop [N]   stop them
set -euo pipefail
MODE=start
if [[ "${1:-}" == "--reset" || "${1:-}" == "--stop" ]]; then MODE=${1#--}; shift; fi
N=${1:-4}
for k in $(seq 0 $((N - 1))); do
  name="mlmt-joomla-$k" port=$((8580 + k))
  case $MODE in
    stop) docker stop "$name" >/dev/null 2>&1 || true; echo "stopped instance $k"; continue ;;
    reset) docker rm -f -v "$name" >/dev/null 2>&1 || true ;;
  esac
  if docker inspect "$name" >/dev/null 2>&1; then docker start "$name" >/dev/null
  else docker run -d -t --name "$name" -p "$port:80" olianasd/joomla4stile >/dev/null; fi
  for i in $(seq 1 90); do
    docker exec "$name" mysqladmin -uadmin -pqMPx69UcBN2Z ping >/dev/null 2>&1 && \
      [[ "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$port/" || true)" == 200 ]] && break
    sleep 2
  done
  echo "ready: http://localhost:$port (administrator / dodicicaratteri)"
done
