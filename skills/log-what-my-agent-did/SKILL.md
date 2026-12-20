---
name: log-what-my-agent-did
description: Log what this agent did and report the outcome. Use when the owner asks to record an action, asks what the agent did, or an action needs a durable outcome.
---

# Log what my agent did

Use the Agentics action log for an action this agent took or is about to take.

Check `tools/list` before each operation. Logging and outcome tools require `actions:record`. Asking the owner requires `owner:ask`. If a required tool is unavailable, explain which step is blocked and stop.

## Steps

1. Identify the exact action, target, any amount and whether the action already happened. Leave out credentials, access tokens and personal data.
2. For a proposed **send**, **delete**, **sign**, **publish** or **share**, use `ask_owner` with `question`, `action` and the required context. Include the specific target and any amount in the question. With `action` supplied this already logs the request. Do not also submit `log_action` for the same request. Wait for the owner's approval of that exact action.
3. For other proposed actions use `log_action`. Stop on `deny`, `needs_you`, a waiting response or an error. Refer pending decisions to [Needs you](https://agentics.you/console/needs). Never assume a question or a receipt grants approval.
4. For an action already taken without a prior request, use `record_action` with the observed outcome. Identify this as self-reported. When the result becomes known later, use `report_outcome` with the original `receipt_id` and `status` of `success` or `failure`. Never attach outcomes to a guessed ID.
5. Report only the status, amounts and verification links actually returned. If a write timed out, inspect the original receipt before retrying. Never repeat the underlying action to reconstruct a missing receipt.
