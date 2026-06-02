#!/usr/bin/env bash
set -euo pipefail

access_key_file="${RUSTFS_ACCESS_KEY_FILE:-$HOME/.config/rustfs/access-key}"
secret_key_file="${RUSTFS_SECRET_KEY_FILE:-$HOME/.config/rustfs/secret-key}"
endpoint="${RUSTFS_ENDPOINT:-http://127.0.0.1:9000}"
mc_bin="${MC_BIN:-$HOME/.local/bin/mc}"

if [[ ! -r "$access_key_file" || ! -r "$secret_key_file" ]]; then
  echo "missing RustFS key files" >&2
  exit 1
fi

if [[ ! -x "$mc_bin" ]]; then
  echo "missing mc binary: $mc_bin" >&2
  exit 1
fi

access_key="$(tr -d '\r\n' < "$access_key_file")"
secret_key="$(tr -d '\r\n' < "$secret_key_file")"

export MC_HOST_rustfs="http://${access_key}:${secret_key}@${endpoint#http://}"
exec "$mc_bin" "$@"
