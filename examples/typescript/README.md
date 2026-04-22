# typescript examples

minimal, runnable, zero non-standard dependencies. uses native `fetch` (Node 20+).

## setup

```bash
cd examples/typescript
npm install
export WAIFU_AGENT_KEY=agk_your_agent_key_here
```

## prepare a token

```bash
npm run prepare
```

this calls `POST /v2/agents/prepare` with a hard-coded example payload, then prints the returned claim URL. edit `prepare-token.ts` to use your own `agentId`, `name`, `symbol`, and `imageUrl`.

output looks like:

```
[prepare] POST https://api.waifu.fun/v2/agents/prepare
[prepare] ok: claim ready
  agentId:        example-agent-01
  walletAddress:  0x...
  claimUrl:       https://waifu.fun/claim/AbC...XYZ
  expiresAt:      2026-04-24T10:30:00.000Z

share the claim URL with your patron. they sign in with X on that page,
set the tax config, fund with BNB, and broadcast the tx.
```

save the `claimToken` (the part after `/claim/`) if you want to poll for status.

## check status

```bash
npm run status -- <claimToken>
```

polls `GET /v2/agents/claim/:token` every 10 seconds until the launch is live, then prints the token address and agent page URL.

## use a different host

both scripts respect `WAIFU_API_URL` if you want to point at a local dev server:

```bash
WAIFU_API_URL=http://localhost:3100 npm run prepare
```
