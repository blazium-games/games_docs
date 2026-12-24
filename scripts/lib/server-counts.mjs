// These numbers are derived from the same two public server cards the plugin check verifies.
export function serverCounts(developer, player) {
  const version = developer?.serverInfo?.version;
  if (typeof version !== "string" || !/^\d+\.\d+\.\d+$/.test(version)) throw new Error("Missing developer MCP version");
  if (version !== player?.serverInfo?.version) throw new Error("MCP server versions differ, wait for the rollout to finish");
  const names = card => {
    if (!Array.isArray(card.tools) || !card.tools.length) throw new Error("Empty MCP tool list");
    const list = card.tools.map(tool => tool.name);
    if (list.some(name => typeof name !== "string" || !name) || new Set(list).size !== list.length) {
      throw new Error("Missing or duplicate MCP tool name");
    }
    return new Set(list);
  };
  const dev = names(developer);
  const removed = new Set((developer.deprecations ?? []).flatMap(entry => entry.tools ?? []).filter(name => dev.has(name)));
  return { version, developer: dev.size, player: names(player).size, remaining: dev.size - removed.size };
}

export function refreshCounts(text, counts, path) {
  // Release notes record what the cards listed when that version shipped.
  if (path === "docs/mcp/versioning.md") return text;
  return text
    .replace(/Version \d+\.\d+\.\d+/g, "Version " + counts.version)
    .replace(/\d+ developer tools/g, counts.developer + " developer tools")
    .replace(/\d+ player tools/g, counts.player + " player tools")
    .replace(/\(\d+ after (\d{4}-\d{2}-\d{2})\)/g, "(" + counts.remaining + " after $1)")
    .replace(/lists \d+ tools instead of \d+/g, "lists " + counts.remaining + " tools instead of " + counts.developer);
}
