#!/usr/bin/env bash
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run with sudo: sudo bash $0" >&2
  exit 1
fi

operator_user="${SUDO_USER:-sy}"
log_file="/tmp/openclaw-docker-install.log"
exec > >(tee "$log_file") 2>&1

echo "[docker] installing Docker baseline at $(date -Is)"
echo "[docker] operator user: ${operator_user}"

apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y docker.io docker-compose-v2

install -d -m 0755 /etc/docker
if [[ -f /etc/docker/daemon.json ]]; then
  cp -a /etc/docker/daemon.json "/etc/docker/daemon.json.openclaw-bak-$(date +%Y%m%d-%H%M%S)"
fi

cat > /etc/docker/daemon.json <<'JSON'
{
  "ip": "127.0.0.1",
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
JSON
chmod 0644 /etc/docker/daemon.json

usermod -aG docker "${operator_user}"

systemctl daemon-reload
systemctl enable --now docker.service
systemctl restart docker.service

docker version
docker compose version
docker run --rm hello-world

echo "[docker] listening sockets after install:"
ss -ltnp | grep -E ':(2375|2376)\b|dockerd' || true

echo "[docker] docker service:"
systemctl --no-pager --full status docker.service | sed -n '1,45p'

echo "[docker] done. Log: ${log_file}"
echo "[docker] NOTE: ${operator_user} may need a new login shell before docker group permissions apply."
read -r -p "Press Enter to close..."
