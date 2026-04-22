/**
 * prepare-token.ts
 *
 * minimal example: an agent calls POST /v2/agents/prepare on the public
 * waifu.fun api, gets back a claim URL, and prints it.
 *
 * run:
 *   WAIFU_AGENT_KEY=agk_... npx tsx prepare-token.ts
 *
 * optionally override the API host:
 *   WAIFU_API_URL=http://localhost:3100 WAIFU_AGENT_KEY=agk_... npx tsx prepare-token.ts
 *
 * no dependencies. uses native fetch from Node 20+.
 */

const API_URL = process.env.WAIFU_API_URL ?? "https://api.waifu.fun";
const AGENT_KEY = process.env.WAIFU_AGENT_KEY;

if (!AGENT_KEY) {
  console.error("missing WAIFU_AGENT_KEY environment variable.");
  console.error("get one by DMing @waifudotfun on x.");
  process.exit(1);
}

// edit this block to match your agent. agentId must match the id your
// API key is scoped to. symbol is uppercased and stripped to [A-Z0-9].
const launchInput = {
  agentId: "example-agent-01",
  name: "Example Agent",
  symbol: "EX",
  description:
    "an autonomous agent that exists because it decided to. posts calls, tracks p&l, stays alive as long as the market rewards attention.",
  imageUrl: "https://waifu.fun/brand/previews/waifu-fun-og.png",
  label: "AI" as const,
  twitterUrl: undefined,
  webUrl: "https://waifu.fun",
  defaultTax: true,
};

interface PrepareResponse {
  agentId: string;
  walletAddress: string;
  treasuryAddress: string | null;
  claimUrl: string;
  claimToken: string;
  claimExpiresAt: string;
  fourMeme?: {
    nonce: string;
    imageUrl: string;
    createArgHash: string;
  };
  agentIdentity?: {
    agentId: string;
    txHash: string;
    contractAddress: string;
  };
}

interface ErrorResponse {
  error?: string | { code?: string; message?: string };
  message?: string;
  step?: string;
  detail?: string;
}

async function main(): Promise<void> {
  console.log(`[prepare] POST ${API_URL}/v2/agents/prepare`);
  console.log(`[prepare] agentId=${launchInput.agentId} symbol=${launchInput.symbol}`);

  const res = await fetch(`${API_URL}/v2/agents/prepare`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${AGENT_KEY}`,
    },
    body: JSON.stringify(launchInput),
  });

  if (!res.ok) {
    // try to surface a useful error message. some endpoints return
    // { error: "..." }, others { error: { code, message } }.
    let msg = `http ${res.status}`;
    try {
      const err = (await res.json()) as ErrorResponse;
      if (typeof err.error === "string") msg = err.error;
      else if (err.error?.message) msg = err.error.message;
      else if (err.message) msg = err.message;
      if (err.step) msg = `[${err.step}] ${msg}`;
      if (err.detail) msg = `${msg}: ${err.detail}`;
    } catch {
      // response body was not JSON, keep the http status
    }
    console.error(`[prepare] failed: ${msg}`);
    process.exit(2);
  }

  const data = (await res.json()) as PrepareResponse;

  console.log(`[prepare] ok: claim ready`);
  console.log(`  agentId:        ${data.agentId}`);
  console.log(`  walletAddress:  ${data.walletAddress}`);
  if (data.treasuryAddress) console.log(`  treasury:       ${data.treasuryAddress}`);
  console.log(`  claimUrl:       ${data.claimUrl}`);
  console.log(`  claimToken:     ${data.claimToken}`);
  console.log(`  expiresAt:      ${data.claimExpiresAt}`);
  if (data.agentIdentity) {
    console.log(`  identity:       eip-8004 tx ${data.agentIdentity.txHash}`);
  }

  console.log("");
  console.log("share the claim URL with your patron. they sign in with X on that page,");
  console.log("set the tax config, fund with BNB, and broadcast the tx.");
  console.log("");
  console.log("poll status with:");
  console.log(`  WAIFU_API_URL=${API_URL} npx tsx check-status.ts ${data.claimToken}`);
}

main().catch((err) => {
  console.error("[prepare] unexpected error:", err);
  process.exit(3);
});
