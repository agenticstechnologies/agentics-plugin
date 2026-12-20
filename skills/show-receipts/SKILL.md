---
name: show-receipts
description: Show this agent's receipts, recent actions, and spend, each with a Check it yourself link. Use when the owner asks "show my receipts", "what did my agent do", "what did I spend?", "what was denied", or wants proof of an action.
---

# Show my receipts

Check `tools/list` and use only available receipt tools. These require `receipts:read`. If none can answer the request, explain the limit and direct the owner to https://agentics.you/console/receipts.

## Steps

1. Pick a listed tool.
   - Recent receipts for this agent using `receipts` (up to 25).
   - Filtered actions for this agent: `my_activity` with `decision` (`allow`, `deny`, `needs_you`), `action_type`, `from`, `to`, or `limit` (up to 50).
   - This agent's record and the receipts behind it: `my_record`.
2. Show time, action, amount, decision, provenance and the returned verification link in a short table. Put times in the owner's time zone with a label.
3. For spend, use the tool's `spend` option with the requested filters. Label the period and what the returned total measures. Distinguish reported amounts from settled payments. Do not count denied or pending actions as purchases. Flag missing data or a partial page.
4. Explain provenance in one line when it appears:
   - `verified_by_agentics`: Agentics saw the action and recorded it.
   - `self_reported`: the agent reported it. Agentics did not see it happen.
   - `imported`: it came from another system.
5. Point out anything denied or waiting under **Needs you**.

## Never

- Invent a receipt, a hash, an amount, or a link. Only show what the tools return.
- Call a `self_reported` receipt verified.
- Present a partial total as the full total.
