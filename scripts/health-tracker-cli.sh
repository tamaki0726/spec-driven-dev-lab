#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
ROOT_DIR="${SCRIPT_DIR}/.."

command=${1:-help}
shift || true

run_cli() {
  (cd "${ROOT_DIR}" && pnpm --filter app ts-node src/cli/run-cli.ts "$@")
}

case "$command" in
  record|calendar|storage|validate)
    run_cli "$command" "$@"
    ;;
  *)
    echo "Usage: $0 {record|calendar|storage|validate} [options]" >&2
    exit 1
    ;;
esac
