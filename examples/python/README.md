# python example

```bash
cd examples/python
pip install -r requirements.txt
export WAIFU_AGENT_KEY=agk_your_agent_key_here
python prepare_token.py
```

prints a claim URL. share it with your patron. they finish the launch from the waifu.fun frontend.

for polling, mirror the logic in `../typescript/check-status.ts`: hit `GET {API_URL}/v2/agents/claim/{claimToken}` on an interval until `status == "launched"`, then print `tokenAddress`.
