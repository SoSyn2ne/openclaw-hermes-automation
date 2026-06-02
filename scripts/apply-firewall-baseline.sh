#!/usr/bin/env bash
set -euo pipefail

if [[ ${EUID:-$(id -u)} -ne 0 ]]; then
  echo "Run as root: sudo bash $0" >&2
  exit 1
fi

LAN_CIDR="${LAN_CIDR:-172.30.1.0/24}"
TAILSCALE_IF="${TAILSCALE_IF:-tailscale0}"

if ! command -v ufw >/dev/null 2>&1; then
  apt-get update
  DEBIAN_FRONTEND=noninteractive apt-get install -y ufw
fi

ufw --force reset
ufw default deny incoming
ufw default allow outgoing

# Keep remote/admin access alive before enabling the firewall.
ufw allow in on "${TAILSCALE_IF}" comment "allow all Tailscale traffic"
ufw allow from "${LAN_CIDR}" to any port 22 proto tcp comment "allow SSH from LAN"

# Current local services intentionally reachable on the trusted LAN.
ufw allow from "${LAN_CIDR}" to any port 8787 proto tcp comment "allow MOM voice-trainer from LAN"
ufw allow from "${LAN_CIDR}" to any port 41033 proto tcp comment "allow RustDesk LAN control"
ufw allow from "${LAN_CIDR}" to any port 21119 proto udp comment "allow RustDesk LAN discovery"

ufw logging on
ufw --force enable
ufw status verbose
