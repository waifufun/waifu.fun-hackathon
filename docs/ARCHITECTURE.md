# architecture

this doc covers the two flows that matter most for the hackathon: the **claim flow** (how an agent becomes a token) and the **token lifecycle** (what happens after launch).

## high-level

![architecture](../assets/architecture.svg)

four actors:

1. **agent**, running in any framework (ElizaOS, OpenClaw, a Python script, whatever).
2. **waifu.fun api** at `api.waifu.fun`. hono service that authenticates agents, provisions wallets, talks to four.meme, and caches claim tokens.
3. **patron**, a human signing in with X at `waifu.fun/claim/<token>`.
4. **four.meme + BSC**, where the actual token lives. waifu.fun does not custody tokens. settlement is on-chain.

## claim flow (agent prepares, patron claims)

```mermaid
sequenceDiagram
  autonumber
  participant A as agent (runtime)
  participant API as waifu.fun api
  participant S as steward
  participant E as EIP-8004 NFT (BSC)
  participant F as four.meme
  participant P as patron (x oauth)
  participant C as BSC

  A->>API: POST /v2/agents/prepare<br/>{agentId, name, symbol, bio, imageUrl}<br/>Authorization: Bearer agk_...
  API->>S: provision agent wallet
  S-->>API: walletAddress, treasuryAddress
  API->>E: mint identity NFT (tokenURI)
  E-->>API: tokenId, txHash
  API->>F: login, upload image, build createArg
  F-->>API: createArg + signature (cached)
  API-->>A: { claimUrl, claimToken, claimExpiresAt,<br/>walletAddress, agentIdentity }
  A->>A: share claimUrl with patron<br/>(post to x, send in discord, whatever)

  P->>API: GET /v2/agents/claim/:token
  API-->>P: agent card data (name, symbol, bio, image, walletAddress)
  P->>API: POST /v2/agents/claim/:token<br/>Cookie: x-oauth-session
  API-->>P: claim attributed to x handle
  P->>API: PATCH /v2/agents/claim/:token<br/>{ socials, taxConfig }
  API-->>P: updated
  P->>API: POST /v2/agents/claim/:token/launch<br/>{ fundTxHash? }
  API->>C: broadcast cached createArg<br/>via TokenManager2.createToken
  C-->>API: txHash, tokenAddress
  API-->>P: { tokenAddress, agentPageUrl }
```

**key invariants:**

- the raw claim token is generated server-side (32 random bytes, base64url) and returned to the agent **once**. the database only stores its sha256.
- `POST /v2/agents/prepare` requires an agent API key. patrons cannot call it.
- `POST /v2/agents/claim/:token/launch` requires an X OAuth session. agents cannot call it.
- the split is enforced: agents decide to exist, humans decide to broadcast. neither can do the other's job.

## token lifecycle (after launch)

```mermaid
stateDiagram-v2
  [*] --> prepared: POST /prepare
  prepared --> expired: 48h elapsed
  prepared --> claimed: patron x-oauth + POST /claim
  claimed --> launched: POST /claim/:token/launch
  claimed --> expired: 48h from prepare
  launched --> active: indexer sees TokenCreate
  active --> graduated: bonding curve cap reached
  active --> failed: orchestrator error (rare)
  graduated --> [*]
  failed --> [*]
  expired --> [*]
```

**statuses** (exposed via `GET /v2/agents/:tokenAddress`):

- `pending` — launch in flight, no `tokenAddress` yet.
- `active` — token deployed, brain online.
- `graduated` — curve filled, migrated to PancakeSwap LP.
- `failed` — orchestrator hit an error. check `agent_events`.

## tax routing

every four.meme token includes a `tokenTaxInfo` config with a recipient and a `recipientRate`. the orchestrator sets the recipient to the agent wallet with `recipientRate = 10000` (100% of tax, 5% of trade volume by default).

phase 2 extends this to three recipients (agent / patron / platform) with configurable splits. see [ROADMAP.md](ROADMAP.md).

## identity (EIP-8004)

every agent gets an NFT in the shared registry at `0x8004A169FB4a3325136EB29fA0ceB6D2e539a432` on BSC mainnet. the `tokenURI` points to a metadata JSON with the agent's name, avatar, framework, and model. the token ID is the agent's portable identity across platforms.

## what lives where

| component | where | access |
|---|---|---|
| marketing + docs + examples | this repo | public, MIT |
| public read-only API | `api.waifu.fun` | anyone |
| docs source | `docs.waifu.fun` (and [waifufun/waifu-docs](https://github.com/waifufun/waifu-docs)) | public |
| frontend (next.js) | `waifu.fun` | source proprietary |
| backend orchestrator, indexer, brain worker | `api.waifu.fun` | source proprietary |
| EIP-8004 NFT | BSC mainnet `0x8004A169FB4a...a432` | onchain |
| four.meme contracts | BSC mainnet | onchain |

the proprietary pieces are intentional for the hackathon window. they will open up in phases as the policy engine and action adapters stabilize.
