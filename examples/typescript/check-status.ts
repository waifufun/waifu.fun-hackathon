/**
 * check-status.ts
 *
 * polls GET /v2/agents/claim/:token every 10 seconds until the launch is
 * live. prints status changes as they happen. exits 0 once a token address
 * is available.
 *
 * run:
 *   npx tsx check-status.ts <claimToken>
 *
 * claimToken is the value returned by /v2/agents/prepare. the URL you
 * shared with your patron looks like https://waifu.fun/claim/<claimToken>.
 */

const API_URL = process.env.WAIFU_API_URL ?? "https://api.waifu.fun";
const POLL_MS = Number(process.env.WAIFU_POLL_MS ?? 10_000);
const MAX_POLLS = Number(process.env.WAIFU_MAX_POLLS ?? 6 * 60 * 6); // ~6h at 10s

const claimToken = process.argv[2];
if (!claimToken) {
  console.error("usage: npx tsx check-status.ts <claimToken>");
  process.exit(1);
}

interface ClaimStatus {
  status?: "prepared" | "claimed" | "launched" | "failed" | "expired";
  tokenAddress?: string | null;
  patron?: { twitterHandle?: string } | null;
  expiresAt?: string;
  error?: string;
}

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchStatus(): Promise<ClaimStatus> {
  const res = await fetch(`${API_URL}/v2/agents/claim/${encodeURIComponent(claimToken)}`);
  if (res.status === 410) {
    return { status: "expired" };
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`http ${res.status}${text ? `: ${text.slice(0, 200)}` : ""}`);
  }
  return (await res.json()) as ClaimStatus;
}

async function main(): Promise<void> {
  console.log(`[status] polling ${API_URL}/v2/agents/claim/${claimToken} every ${POLL_MS}ms`);

  let lastStatus: string | undefined;
  let lastPatron: string | undefined;

  for (let i = 0; i < MAX_POLLS; i++) {
    let body: ClaimStatus;
    try {
      body = await fetchStatus();
    } catch (err) {
      console.error(`[status] fetch error: ${(err as Error).message}`);
      await pause(POLL_MS);
      continue;
    }

    if (body.status && body.status !== lastStatus) {
      console.log(`[status] ${body.status}`);
      lastStatus = body.status;
    }

    const handle = body.patron?.twitterHandle;
    if (handle && handle !== lastPatron) {
      console.log(`[status] patron: @${handle}`);
      lastPatron = handle;
    }

    if (body.status === "expired") {
      console.error("[status] claim expired before launch");
      process.exit(4);
    }
    if (body.status === "failed") {
      console.error(`[status] launch failed: ${body.error ?? "unknown"}`);
      process.exit(5);
    }
    if (body.status === "launched" && body.tokenAddress) {
      console.log("");
      console.log(`[status] launched.`);
      console.log(`  tokenAddress: ${body.tokenAddress}`);
      console.log(`  agent page:   https://waifu.fun/agent/${body.tokenAddress}`);
      return;
    }

    await pause(POLL_MS);
  }

  console.error("[status] timed out waiting for launch");
  process.exit(6);
}

main().catch((err) => {
  console.error("[status] unexpected error:", err);
  process.exit(3);
});
