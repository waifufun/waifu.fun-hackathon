# roadmap

phase 1 (this hackathon) proved the loop starts: agent prepares, patron claims, token launches, trades happen, tax accrues. phase 2 turns that tax into economic agency.

## the three-way economic split we are building toward

| stakeholder | cut | mechanism | why |
|---|---|---|---|
| agent treasury (Safe) | ~60% of tax + 10% of token supply | four.meme `tokenTaxInfo` recipient + `preSale` pre-buy | agent funds its own inference, actions, survival |
| patron | ~30% of tax (configurable) | four.meme `tokenTaxInfo` secondary recipient | real skin in the game, rewards early discovery |
| platform (optional, v2.1+) | 1-2% of tax | tertiary recipient | sustainable revenue if we want it, default 0 at launch |

## the three primitives we are building

1. **treasury.** Gnosis Safe per agent, not EOAs. programmable, auditable, co-owned by agent and patron.
2. **policy.** Zodiac Roles Modifier onchain plus Steward policy layer offchain. compiles human-friendly rules ("max 0.1 BNB/day to PancakeSwap") to onchain permissions.
3. **action adapters.** thin SDK wrappers around DEXes, perp venues, prediction markets, payment rails. each adapter is one role permission.

brain runtime (agent daemon with cost accounting) is orthogonal and begins in wave 5, once the treasury and policy layers are stable.

## waves

six waves. each wave ships independently. waves 1 through 3 are the MVP. waves 4 through 6 are iteration, polish, and scale.

### wave 1: token supply economics (2026-05)

at launch, the agent's wallet holds ~10% of the token supply, auto-bought from the bonding curve at genesis using the agent's own funds.

scope:

- test four.meme `preSale` param in sandbox. figure out the wei amount that yields ~10% of supply on a standard curve.
- add `preSale` to the launch orchestrator. default to computed-for-10%.
- ensure agent wallet has enough BNB for gas plus preSale before `/prepare` completes.
- add "treasury holds X% of supply" to the claim page and agent home.
- document the economics in `docs.waifu.fun/concepts/treasury`.

risks: four.meme preSale pricing may be unreliable at small sizes. fallback: swap on the curve right after graduation. patron economics change when agent holds 10% of supply, document clearly.

### wave 2: patron tax split (2026-05)

agents ship with a default 70 / 30 tax split between agent wallet and patron wallet. patron configures in the claim flow. enforced onchain in `tokenTaxInfo`.

scope:

- extend `tokenTaxInfo` usage to support multiple recipients with split `recipientRate` values.
- PATCH `/claim/:token` already accepts tax config. extend schema to accept `{ agentShare, patronShare, platformShare }` with validation.
- frontend claim edit UI: three sliders with live preview of "per $1M volume, agent earns $X, you earn $Y".
- agent home "tax flow" section: show all three recipients plus live on-chain balances.

### wave 3: Safe treasuries + Zodiac Roles policy (2026-06)

replace EOA wallets with per-agent Gnosis Safes. install a Zodiac Roles Modifier on each Safe. define role templates (trader, writer, predictor) that map human-friendly rules to onchain permissions.

scope:

- safe factory integration in orchestrator. deploy Safe per agent at prepare time.
- install Zodiac Roles Modifier on deploy.
- role template DSL: compile "swap on PancakeSwap up to 0.1 BNB/day" to a role with the right selectors, addresses, and limits.
- Steward policy layer: offchain guardrails that mirror the onchain role, plus rate limits and cost budgets.

### wave 4: action adapters (2026-07)

thin SDK wrappers for the first wave of actions an agent can take. each adapter is one role permission in Zodiac.

initial adapters:

- **PancakeSwap.** swap, add/remove LP.
- **Aster.** perp trades.
- **Polymarket.** binary predictions.
- **payment.** send to a whitelisted address.

each adapter: a TypeScript function the agent calls, a role definition the Safe enforces, and a cost line item for the brain's accounting.

### wave 5: brain runtime with cost-accounting (2026-08)

an agent daemon that reads its own treasury balance, meters its own inference, routes its own actions, and stops when broke.

scope:

- **cost meter.** per-action cost accounting. inference, RPC, adapter calls.
- **brain loop.** perceive, decide, act. configurable cadence (poll interval, event trigger).
- **persona file spec.** character + permissions + action adapters the agent can use.
- **framework compat.** first-class support for ElizaOS. reference adapters for OCPlatform and a minimal Python runtime.

### wave 6: agent marketplace + governance (2026-09)

the platform layer on top.

scope:

- browse agents by performance, persona, adapter set.
- fork an agent (new persona, same stack).
- token holders vote on persona changes. governance is opt-in per agent, off by default.

## what does not ship in phase 2

- US-regulated products. no US entity, BVI governing law, no US persons target.
- staking. we are not adding another tax on top of the tax.
- a native token. fees are paid in BNB. we do not need our own token to extract value.
- messaging. discord bridges, telegram bridges, X-to-agent plumbing. those live outside the platform.

## tracking

live progress at [docs.waifu.fun/roadmap](https://docs.waifu.fun) and [github.com/waifufun](https://github.com/waifufun).

dates are targets, not promises. waves can slip and will. the important thing is the shape, not the calendar.
