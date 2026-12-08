#!/usr/bin/env bash
# Start N instances of BEWT's Claroline 1.11.10 image (installed, with the
# admin account), one per MultilayerMT pool slot, so that concurrent mutant
# runs never share a database: instance k is http://localhost:$((3000+k))/claroline11110/,
# container mlmt-claroline (k = 0) or mlmt-claroline-k. Claroline writes its
# URL (rootWeb) into its configuration, so instance k's is set to its port.
#   ./setup.sh [N]          start N instances (default 4, as MultilayerMT's workers)
#   ./setup.sh --reset [N]  remove the instances first (pristine image)
#   ./setup.sh --stop [N]   stop them
set -euo pipefail
IMAGE=olianasd/claroline-strongpsw
CONF=/var/www/html/claroline11110/platform/conf/claro_main.conf.php
MODE=start
if [[ "${1:-}" == "--reset" || "${1:-}" == "--stop" ]]; then MODE=${1#--}; shift; fi
N=${1:-4}

for k in $(seq 0 $((N - 1))); do
  if [[ $k == 0 ]]; then name=mlmt-claroline; else name=mlmt-claroline-$k; fi
  port=$((3000 + k))
  url="http://localhost:$port/claroline11110/"
  case $MODE in
    stop) docker stop -t 60 "$name" >/dev/null 2>&1 || true; echo "stopped instance $k"; continue ;;
    reset) docker rm -f "$name" >/dev/null 2>&1 || true ;;
  esac
  if docker ps -a --format '{{.Names}}' | grep -qx "$name"; then
    docker start "$name" >/dev/null
  else
    # BEWT: docker run ... --expose 80 --expose 3306 -p 3000:80 -p 3306:3306; the
    # database port is not published here (not needed, and often taken).
    docker run -d --workdir=/home/claroline --name="$name" -p "$port:80" \
      --entrypoint ./run-services-docker.sh "$IMAGE" bash >/dev/null
  fi
  docker exec "$name" sed -i "s|^\$GLOBALS\['rootWeb'\] = .*|\$GLOBALS['rootWeb'] = '$url';|" "$CONF"
  ok=0
  for i in $(seq 1 60); do
    code=$(curl -s -o /dev/null -w '%{http_code}' "$url" || true)
    if [[ "$code" == 200 ]]; then ok=1; break; fi
    # a container that was killed (docker stop timeout) keeps a stale apache2.pid,
    # and Apache then refuses to start ("httpd already running")
    if [[ $i == 15 || $i == 40 ]]; then
      docker exec "$name" sh -c 'rm -f /var/run/apache2/apache2.pid; service apache2 start' >/dev/null 2>&1 || true
    fi
    sleep 2
  done
  if [[ $ok == 1 ]]; then echo "ready: $url (admin / n0tl34k3dy3t)"; else echo "Claroline instance $k did not come up" >&2; exit 1; fi
done
