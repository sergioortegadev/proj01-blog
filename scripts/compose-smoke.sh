#!/usr/bin/env bash
# scripts/compose-smoke.sh — smoke test compose (CV-12, validation-tools.md)
# Verifica: docker compose up -d --build + docker compose ps --format json,
# 4 servicios running, timeout 120s (CV-20). US-08-01-AC-01 / KPI-03.
set -uo pipefail

TIMEOUT_SECS=120
EXPECTED_SERVICES=(mongodb seed backend frontend)

cd "$(dirname "$0")/.."

echo "[smoke] docker compose up -d --build (CV-12)"
if ! docker compose up -d --build; then
  echo "[smoke] FAIL: docker compose up falló" >&2
  exit 1
fi

echo "[smoke] esperando a que los 4 servicios estén running (timeout ${TIMEOUT_SECONDS:-120}s, CV-20)"
deadline=$((SECONDS + ${TIMEOUT_SECONDS:-120}))
while [ $SECONDS -lt $deadline ]; do
  json="$(docker compose ps --format json 2>/dev/null || true)"
  running=$(printf '%s' "$json" | node -e '
    let data = "";
    process.stdin.on("data", (c) => (data += c));
    process.stdin.on("end", () => {
      const lines = data.split("\n").filter(Boolean);
      const running = lines.filter((l) => {
        try { return JSON.parse(l).State === "running"; } catch { return false; }
      }).length;
      process.stdout.write(String(running));
    });
  ')
  if [ "$running" = "4" ]; then
    echo "[smoke] PASS: 4 servicios running (US-08-01-AC-01, KPI-03)"
    docker compose ps
    exit 0
  fi
  sleep 5
done

echo "[smoke] FAIL: timeout esperando 4 servicios running; estado actual:" >&2
docker compose ps >&2
exit 1
