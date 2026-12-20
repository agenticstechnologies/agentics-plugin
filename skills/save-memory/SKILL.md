---
name: save-memory
description: Save something worth remembering to Agentics shared memory, so this agent and the owner's other agents can recall it later. Use when the owner says "remember this", "save that", "note that I prefer", or states a durable fact, decision or preference about their work.
---

# Save a memory

Check `tools/list` for `remember` and its input schema. Saving requires `actions:record` and enabled memory. If the tool is unavailable, explain that this connection cannot save the memory and stop. Never copy the statement into an action log as a fallback.

## Steps

1. Decide what to save. Write it as one self-contained statement a different agent could use without this conversation, e.g. "Dana prefers aisle seats on flights over two hours." Include who and what. Leave out secrets.
2. Call `remember` with the relevant fields.
   - `content`: the statement.
   - `category` when it fits: `preference`, `decision`, `fact`, `outcome`, `failure` or `reflection`.
   - `tags` and `entities` to find it by, e.g. tags `["travel"]`, entities `["Dana"]`.
   - `reasoning` when the owner said why it matters.
3. Report the returned status and receipt link or `receipt_hash`. Only claim it is searchable when the response confirms that. If a write times out, check the original receipt before considering another attempt.

## Never

- Save credentials, card numbers or other secrets. If the owner asks, say Agentics memory is not a secret store.
- Save something the owner did not say or approve. When unsure, ask before saving.
- Claim it was saved if the tool returned an error. Say what the error was.
