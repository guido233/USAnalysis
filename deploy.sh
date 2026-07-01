#!/usr/bin/env bash
#
# One-click deploy for USAnalysis.
#
# Syncs this project to the target server over SSH, ensures Docker + the
# Compose plugin are installed, then (re)builds and starts the container.
#
# Usage:
#   ./deploy.sh
#
# Override any of these via environment variables:
#   SERVER_HOST   target host/IP        (default: 172.105.240.12)
#   SSH_PORT      ssh port              (default: 2222)
#   SERVER_USER   ssh user              (default: root)
#   REMOTE_DIR    remote project dir    (default: /opt/usanalysis)
#   APP_PORT      published host port   (default: 8000)
#
set -euo pipefail

SERVER_HOST="${SERVER_HOST:-172.105.240.12}"
SSH_PORT="${SSH_PORT:-2222}"
SERVER_USER="${SERVER_USER:-root}"
REMOTE_DIR="${REMOTE_DIR:-/opt/usanalysis}"
APP_PORT="${APP_PORT:-8000}"

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SSH_CMD=(ssh -p "${SSH_PORT}" "${SERVER_USER}@${SERVER_HOST}")
TARGET="${SERVER_USER}@${SERVER_HOST}"

echo "==> Deploying USAnalysis to ${TARGET}:${REMOTE_DIR} (ssh port ${SSH_PORT})"

# 1. Ensure Docker and the Compose plugin exist on the server.
echo "==> [1/4] Ensuring Docker + Compose plugin on server"
"${SSH_CMD[@]}" bash -s <<'REMOTE'
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
if ! command -v docker >/dev/null 2>&1; then
  echo "    installing docker.io ..."
  apt-get update -qq
  apt-get install -y -qq docker.io
fi
if ! docker compose version >/dev/null 2>&1; then
  echo "    installing docker compose plugin ..."
  apt-get update -qq
  apt-get install -y -qq docker-compose-v2 \
    || apt-get install -y -qq docker-compose-plugin
fi
systemctl enable --now docker >/dev/null 2>&1 || true
echo "    $(docker --version)"
echo "    $(docker compose version)"
REMOTE

# 2. Sync project files (respects .gitignore-style excludes).
echo "==> [2/4] Syncing project files"
"${SSH_CMD[@]}" "mkdir -p ${REMOTE_DIR}"
rsync -az --delete \
  -e "ssh -p ${SSH_PORT}" \
  --exclude '.git/' \
  --exclude '.venv/' \
  --exclude 'venv/' \
  --exclude '.worktrees/' \
  --exclude '.superpowers/' \
  --exclude '__pycache__/' \
  --exclude '*.py[cod]' \
  --exclude '.pytest_cache/' \
  --exclude '.ruff_cache/' \
  --exclude '.mypy_cache/' \
  --exclude '.DS_Store' \
  --exclude '*.egg-info/' \
  "${PROJECT_DIR}/" "${TARGET}:${REMOTE_DIR}/"

# 3. Build and (re)start the stack.
echo "==> [3/4] Building and starting container"
"${SSH_CMD[@]}" "cd ${REMOTE_DIR} && APP_PORT=${APP_PORT} docker compose up -d --build"

# 4. Health check.
echo "==> [4/4] Waiting for service to become healthy"
if "${SSH_CMD[@]}" bash -s "${APP_PORT}" <<'REMOTE'
port="$1"
for i in $(seq 1 30); do
  code="$(docker run --rm --network host curlimages/curl:latest \
      -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${port}/" 2>/dev/null || true)"
  if [ "$code" = "200" ]; then
    echo "    service responded 200 on port ${port}"
    exit 0
  fi
  sleep 2
done
echo "    WARNING: service did not return 200 within timeout; recent logs:"
cd /opt/usanalysis 2>/dev/null && docker compose logs --tail 30 || true
exit 1
REMOTE
then
  echo "==> Done. USAnalysis is live at http://${SERVER_HOST}:${APP_PORT}"
else
  echo "==> Deploy finished but health check failed. Inspect with:"
  echo "    ssh -p ${SSH_PORT} ${TARGET} 'cd ${REMOTE_DIR} && docker compose logs -f'"
  exit 1
fi
