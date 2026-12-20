---
name: approve-pending
description: Find actions waiting for the owner and help them decide. Use when the owner asks "what needs me", "approve pending actions", or after `ask_owner` or `log_action` returns needs_you.
---

# Approve pending actions

Some actions wait under **Needs you** until the owner decides. Only the owner can approve. This agent lists them and explains them. It never approves for the owner.

## Steps

1. Check `tools/list`. If `my_activity` is listed under `receipts:read`, use it with `decision: "needs_you"`. Treat these as historical requests for this agent. A missing tool or empty page cannot establish that the owner's queue is clear.
2. Summarize each request's action, target, amount when available and request time with its time zone. Show only details and links returned by the service.
3. Direct the owner to [Needs you](https://agentics.you/console/needs) for current requests and decisions. If the owner reports a decision, check for a matching decision receipt when available. Say when the outcome is unconfirmed.
4. For a rules check, call `my_rules` only if listed and pass `{}`. Omit `word` and `paused`. Any connected agent can pause the whole account, and only the owner can resume.

## Never

- Approve, reject or pause anything while listing requests.
- Infer owner approval from a logged request, a missing item or an unrelated `allow`.
- Retry a waiting action or submit a duplicate request.
- Apply a decision to another action, target or amount.
