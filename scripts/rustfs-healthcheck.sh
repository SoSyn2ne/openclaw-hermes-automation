#!/usr/bin/env bash
set -euo pipefail

endpoint="${RUSTFS_ENDPOINT:-http://127.0.0.1:9000}"
bucket="${RUSTFS_HEALTH_BUCKET:-openclaw-evidence}"
object="${RUSTFS_HEALTH_OBJECT:-health/probe-$(hostname)-$$.txt}"
log_dir="${RUSTFS_HEALTH_LOG_DIR:-$HOME/.local/share/rustfs/health}"
mc_wrapper="${RUSTFS_MC_WRAPPER:-$HOME/.openclaw/workspace/scripts/rustfs-mc.sh}"
disk_path="${RUSTFS_DATA_PATH:-$HOME/.local/share/rustfs/data}"
disk_warn_pct="${RUSTFS_DISK_WARN_PCT:-90}"

mkdir -p "$log_dir"
log_file="$log_dir/rustfs-health.log"
state_file="$log_dir/rustfs-health.env"
lock_file="$log_dir/rustfs-health.lock"
tmp_file="$(mktemp)"
trap 'rm -f "$tmp_file"' EXIT

exec 9>"$lock_file"
flock 9

ts="$(date -Is)"
status="ok"
details=()

record_failure() {
  status="fail"
  details+=("$1")
}

if ! systemctl --user is-active --quiet rustfs.service; then
  record_failure "service=inactive"
fi

if ! ss -ltn "( sport = :9000 )" | rg -q '127\.0\.0\.1:9000'; then
  record_failure "api_port=closed"
fi

if ! ss -ltn "( sport = :9001 )" | rg -q '127\.0\.0\.1:9001'; then
  record_failure "console_port=closed"
fi

if [[ ! -x "$mc_wrapper" ]]; then
  record_failure "mc_wrapper=missing"
else
  if ! "$mc_wrapper" ls "rustfs/$bucket" >/dev/null 2>&1; then
    record_failure "bucket_list=failed"
  else
    printf 'rustfs health probe %s\n' "$ts" > "$tmp_file"
    if ! "$mc_wrapper" cp "$tmp_file" "rustfs/$bucket/$object" >/dev/null 2>&1; then
      record_failure "object_put=failed"
    elif ! "$mc_wrapper" cat "rustfs/$bucket/$object" >/dev/null 2>&1; then
      record_failure "object_get=failed"
    elif ! "$mc_wrapper" rm "rustfs/$bucket/$object" >/dev/null 2>&1; then
      record_failure "object_delete=failed"
    fi
  fi
fi

if [[ -d "$disk_path" ]]; then
  disk_used_pct="$(df -P "$disk_path" | awk 'NR==2 {gsub(/%/,"",$5); print $5}')"
  if [[ "$disk_used_pct" =~ ^[0-9]+$ ]] && (( disk_used_pct >= disk_warn_pct )); then
    record_failure "disk_used=${disk_used_pct}%"
  fi
fi

if [[ ${#details[@]} -eq 0 ]]; then
  details=("service=active" "api=ok" "probe=ok")
fi

line="$ts status=$status endpoint=$endpoint bucket=$bucket ${details[*]}"
printf '%s\n' "$line" >> "$log_file"
state_tmp="$(mktemp "$log_dir/rustfs-health.env.XXXXXX")"
printf 'LAST_STATUS=%q\nLAST_RUN=%q\nLAST_DETAILS=%q\n' "$status" "$ts" "${details[*]}" > "$state_tmp"
mv "$state_tmp" "$state_file"

if [[ "$status" != "ok" ]]; then
  echo "$line" >&2
  exit 1
fi

echo "$line"
