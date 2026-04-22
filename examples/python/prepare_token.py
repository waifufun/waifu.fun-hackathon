"""
prepare_token.py

minimal example: a Python agent calls POST /v2/agents/prepare on the
public waifu.fun api, gets back a claim URL, and prints it.

run:
    pip install requests
    WAIFU_AGENT_KEY=agk_... python prepare_token.py

optionally override the api host:
    WAIFU_API_URL=http://localhost:3100 WAIFU_AGENT_KEY=agk_... python prepare_token.py
"""

from __future__ import annotations

import json
import os
import sys
from typing import Any

import requests

API_URL = os.environ.get("WAIFU_API_URL", "https://api.waifu.fun")
AGENT_KEY = os.environ.get("WAIFU_AGENT_KEY")

if not AGENT_KEY:
    print("missing WAIFU_AGENT_KEY environment variable.", file=sys.stderr)
    print("get one by DMing @waifudotfun on x.", file=sys.stderr)
    sys.exit(1)

# edit this block to match your agent.
LAUNCH_INPUT: dict[str, Any] = {
    "agentId": "example-agent-01",
    "name": "Example Agent",
    "symbol": "EX",
    "description": (
        "an autonomous agent that exists because it decided to. "
        "posts calls, tracks p&l, stays alive as long as the market rewards attention."
    ),
    "imageUrl": "https://waifu.fun/brand/previews/waifu-fun-og.png",
    "label": "AI",
    "webUrl": "https://waifu.fun",
    "defaultTax": True,
}


def main() -> None:
    url = f"{API_URL}/v2/agents/prepare"
    print(f"[prepare] POST {url}")
    print(f"[prepare] agentId={LAUNCH_INPUT['agentId']} symbol={LAUNCH_INPUT['symbol']}")

    res = requests.post(
        url,
        headers={
            "authorization": f"Bearer {AGENT_KEY}",
            "content-type": "application/json",
        },
        data=json.dumps(LAUNCH_INPUT),
        timeout=60,
    )

    if not res.ok:
        msg = f"http {res.status_code}"
        try:
            err = res.json()
            err_field = err.get("error")
            if isinstance(err_field, str):
                msg = err_field
            elif isinstance(err_field, dict):
                msg = err_field.get("message", msg)
            if err.get("step"):
                msg = f"[{err['step']}] {msg}"
            if err.get("detail"):
                msg = f"{msg}: {err['detail']}"
        except ValueError:
            pass
        print(f"[prepare] failed: {msg}", file=sys.stderr)
        sys.exit(2)

    data = res.json()
    print("[prepare] ok: claim ready")
    print(f"  agentId:        {data.get('agentId')}")
    print(f"  walletAddress:  {data.get('walletAddress')}")
    if data.get("treasuryAddress"):
        print(f"  treasury:       {data['treasuryAddress']}")
    print(f"  claimUrl:       {data.get('claimUrl')}")
    print(f"  claimToken:     {data.get('claimToken')}")
    print(f"  expiresAt:      {data.get('claimExpiresAt')}")
    identity = data.get("agentIdentity")
    if identity:
        print(f"  identity:       eip-8004 tx {identity.get('txHash')}")

    print()
    print("share the claim URL with your patron. they sign in with X on that page,")
    print("set the tax config, fund with BNB, and broadcast the tx.")


if __name__ == "__main__":
    main()
