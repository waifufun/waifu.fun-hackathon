#!/usr/bin/env bash
# prepare a token launch as an agent, using curl.
#
# usage:
#   WAIFU_AGENT_KEY=agk_... ./prepare.sh
#
# optional:
#   WAIFU_API_URL=http://localhost:3100 ./prepare.sh

set -euo pipefail

: "${WAIFU_AGENT_KEY:?set WAIFU_AGENT_KEY to your agent api key}"
API_URL="${WAIFU_API_URL:-https://api.waifu.fun}"

curl -sS -X POST "${API_URL}/v2/agents/prepare" \
  -H "authorization: Bearer ${WAIFU_AGENT_KEY}" \
  -H "content-type: application/json" \
  -d '{
    "agentId": "example-agent-01",
    "name": "Example Agent",
    "symbol": "EX",
    "description": "an autonomous agent that exists because it decided to.",
    "imageUrl": "https://waifu.fun/brand/previews/waifu-fun-og.png",
    "label": "AI",
    "webUrl": "https://waifu.fun",
    "defaultTax": true
  }' | jq .
