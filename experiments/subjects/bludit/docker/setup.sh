#!/usr/bin/env bash
# Start N Bludit 3.13.1 instances (BEWT's image bludit/docker:3.13.1): instance k
# is http://localhost:$((8380+k)), container mlmt-bludit-<k>. No installation is
# needed here: every test restores bl-content from a snapshot (tests/support/bludit.ts);
# docker/install.mjs (BEWT's Installer) is only used to record snapshot 01.
#   ./setup.sh [N]          start N instances (default 4, as MultilayerMT's workers)
#   ./setup.sh --reset [N]  remove the instances first
#   ./setup.sh --stop [N]   stop them
set -euo pipefail
MODE=start
if [[ "${1:-}" == "--reset" || "${1:-}" == "--stop" ]]; then MODE=${1#--}; shift; fi
N=${1:-4}
for k in $(seq 0 $((N - 1))); do
  name="mlmt-bludit-$k" port=$((8380 + k))
  case $MODE in
    stop) docker stop "$name" >/dev/null 2>&1 || true; echo "stopped instance $k"; continue ;;
    reset) docker rm -f -v "$name" >/dev/null 2>&1 || true ;;
  esac
  if docker inspect "$name" >/dev/null 2>&1; then docker start "$name" >/dev/null
  else docker run -d --name "$name" -p "$port:80" bludit/docker:3.13.1 >/dev/null; fi
  for i in $(seq 1 60); do
    code=$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$port/" || true)
    [[ "$code" =~ ^(200|301|302)$ ]] && break
    sleep 1
  done
  echo "ready: http://localhost:$port (admin / e2eW3Bt3s71nGB3nchM4rK)"
done
