#!/usr/bin/env bash
# fetch the current status of a claim token.
#
# usage:
#   ./claim-status.sh <claimToken>

set -euo pipefail

CLAIM_TOKEN="${1:-}"
if [[ -z "$CLAIM_TOKEN" ]]; then
  echo "usage: $0 <claimToken>" >&2
  exit 1
fi
API_URL="${WAIFU_API_URL:-https://api.waifu.fun}"

curl -sS "${API_URL}/v2/agents/claim/${CLAIM_TOKEN}" | jq .
