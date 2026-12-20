// Run with Node in plugin CI. With a server checkout, Deno also checks the
// published tables against tools/list using its isolated PostgreSQL fixture.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const readme = read("README.md");
const tools = new Map();
const grants = new Map();
for (const line of readme.split("\n")) {
  if (!line.startsWith("| `")) continue;
  const [name, second, third, detail] = line.slice(1, -1).split("|").map(s => s.trim().replaceAll("`", ""));
  if (name.includes(":")) {
    assert.ok(!grants.has(name), `Duplicate scope ${name}`);
    for (const option of [second, third]) assert.match(option, /^(Required|Default|Opt-in)$/);
    grants.set(name, { oauth: second, key: third });
  } else if (third) {
    assert.ok(!tools.has(name), `Duplicate tool ${name}`);
    assert.ok(grants.has(third), `Unknown scope for ${name}: ${third}`);
    assert.match(second, /^(Read|Write|Destructive)$/);
    tools.set(name, { type: second, scope: third, detail });
  }
}

assert.match(readme, /tools\/list/);
assert.deepEqual(grants.get("mcp:tools"), { oauth: "Required", key: "Required" });
assert.doesNotMatch(readme, /\b\d+\s+(?:MCP\s+)?tools?\b/i);
assert.deepEqual(grants.get("hub:tasks"), { oauth: "Default", key: "Opt-in" });
assert.deepEqual(grants.get("tools:web"), { oauth: "Opt-in", key: "Default" });
for (const [name, type, scope, argument] of [
  ["my_rules", "Destructive", "rules:read", "mcp:tools"],
  ["route_task", "Write", "hub:tasks"],
  ["send_task", "Write", "hub:tasks", "route_decision_id"],
  ["inbox", "Write", "hub:tasks", "claim"],
  ["get_result", "Write", "hub:tasks", "reject_reason"],
  ["web_search", "Read", "tools:web"],
  ["read_page", "Read", "tools:web"],
  ["subscribe", "Write", "receipts:read"],
  ["unsubscribe", "Destructive", "receipts:read"],
  ["forget_memory", "Destructive", "actions:record"],
  ["update_memory", "Destructive", "actions:record"],
]) {
  const row = tools.get(name);
  assert.equal(row?.type, type, `${name} effect`);
  assert.equal(row.scope, scope, `${name} scope`);
  if (argument) assert.ok(row.detail.includes(argument), `${name} needs guidance on ${argument}`);
}
for (const name of readdirSync(new URL("../skills/", import.meta.url))) {
  assert.match(read(`skills/${name}/SKILL.md`), /tools\/list/, `${name} needs a discovery check`);
}
console.log("Plugin permission guide checks passed");

if (typeof Deno !== "undefined") {
  assert.equal(Deno.args.length, 1, "Pass the local agentics.you checkout as the only argument");
  const load = (path) => import(pathToFileURL(resolve(Deno.args[0], path)).href);
  const { mcpWorld, rpc, ORG_A } = await load("tests/edge/mcp-e2e-fixture.ts");
  const { AGENT_KEY_SCOPES, agentKeyScopes } = await load("lib/oauth/agent-keys.ts");
  const { grantableScopes, scopesForRegistration } = await load("lib/oauth/consent-scopes.ts");
  const { SCOPES } = await load("netlify/edge-functions/lib/onramp.js");
  const { MEMORY_NEW_TOOL_NAMES } = await load("lib/memory/tools/catalog.ts");
  const { connectCatalog } = await load("netlify/edge-functions/lib/mcp-connect.js");
  for (const { name, scope } of connectCatalog(true)) {
    if (tools.has(name)) assert.equal(tools.get(name).scope, scope, name);
  }
  const oauth = (ask) => grantableScopes(ask, SCOPES, false, scopesForRegistration(ask, SCOPES, false));
  const defaults = (method) => [...grants].filter(([, grant]) => grant[method] !== "Opt-in").map(([name]) => name);
  const key = agentKeyScopes(undefined).scopes;
  assert.deepEqual([...key].sort(), defaults("key").sort());
  assert.deepEqual(oauth().sort(), defaults("oauth").sort());
  const all = [...grants.keys()];
  assert.deepEqual([...AGENT_KEY_SCOPES].sort(), [...all].sort());
  assert.deepEqual(oauth(all.join(" ")).sort(), [...all].sort());

  const world = await mcpWorld();
  try {
    const agent = await world.agent(ORG_A, "Plugin");
    for (const [method, scopes] of [
      ["oauth", oauth()], ["key", key],
      ["oauth", oauth(all.join(" "))], ["key", all],
      ...all.filter(s => s !== "mcp:tools").map(s => ["key", ["mcp:tools", s]]),
      ["key", ["mcp:tools"]],
    ]) {
      const token = method === "key"
        ? (await world.agentKey(agent, scopes)).key
        : await world.oauthToken(agent, scopes);
      for (const enabled of [false, true]) {
        Deno.env.set("MEMORY_TOOLS_ENABLED", String(enabled));
        const label = `${method} ${scopes} memory=${enabled}`;
        const { status, body } = await rpc(token, "tools/list");
        assert.equal(status, 200, label);
        const actual = body.result.tools.map(({ name, annotations }) => [
          name, annotations.destructiveHint ? "Destructive" : annotations.readOnlyHint ? "Read" : "Write",
        ]);
        const expected = [...tools]
          .filter(([name, row]) => name === "my_rules" || scopes.includes(row.scope))
          .filter(([name]) => enabled || !MEMORY_NEW_TOOL_NAMES.includes(name))
          .map(([name, row]) => [name, row.type]);
        assert.deepEqual(actual.sort(), expected.sort(), label);
      }
    }
  } finally {
    await world.close();
  }
  console.log("Plugin tables match the local MCP handler for default, optional and narrow grants");
}
