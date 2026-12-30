#!/usr/bin/env bash
set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL.}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR outside the source project.}"
case "$(realpath -m "$CAPTURE_DIR")/" in
  "$PROJECT_DIR"/*) echo 'CAPTURE_DIR must be outside the source project.' >&2; exit 1 ;;
esac
RUNTIME_DIR="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}"
[[ -f "$RUNTIME_DIR/scripts/default-capture.mjs" ]] || { echo 'Capture runtime is unavailable.' >&2; exit 75; }
/usr/bin/time -p mkdir -p "$CAPTURE_DIR"
cd "$PROJECT_DIR"
# The runtime opens CAPTURE_URL in its own browser, waits for loaded/rendered content,
# writes final-desktop.png and final-mobile.png, and always closes that browser.
/usr/bin/time -p node "$RUNTIME_DIR/scripts/default-capture.mjs"
