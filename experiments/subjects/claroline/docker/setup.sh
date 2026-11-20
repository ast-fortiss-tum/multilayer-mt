#!/usr/bin/env bash
# Start BEWT's Claroline 1.11.10 image (installed, with the admin account) on
# http://localhost:3000/claroline11110/
#   ./setup.sh          start (create the container on first run)
#   ./setup.sh --reset  remove the container and start from the pristine image
set -euo pipefail
NAME=mlmt-claroline
IMAGE=olianasd/claroline-strongpsw
URL="http://localhost:3000/claroline11110/"

if [[ "${1:-}" == "--reset" ]]; then docker rm -f "$NAME" >/dev/null 2>&1 || true; fi
if docker ps -a --format '{{.Names}}' | grep -qx "$NAME"; then
  docker start "$NAME" >/dev/null
else
  # BEWT: docker run ... --expose 80 --expose 3306 -p 3000:80 -p 3306:3306; the
  # database port is not published here (not needed, and often taken).
  docker run -d --workdir=/home/claroline --name="$NAME" -p 3000:80 \
    --entrypoint ./run-services-docker.sh "$IMAGE" bash >/dev/null
fi
for i in $(seq 1 60); do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$URL" || true)
  if [[ "$code" == 200 ]]; then echo "ready: $URL (admin / n0tl34k3dy3t)"; exit 0; fi
  sleep 2
done
echo "Claroline did not come up" >&2; exit 1
