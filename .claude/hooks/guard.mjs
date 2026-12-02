// PreToolUse guard: enforces project rules so that they needn't be in CLAUDE.md
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");

let input = "";
for await (const chunk of process.stdin) input += chunk;
const { tool_input = {}, cwd = root } = JSON.parse(input);

const getReason = () => {
	const file = tool_input.file_path || tool_input.notebook_path;
	if (file) {
		const rel = path.relative(root, path.resolve(cwd, file)).replace(/\\/g, "/");
		return /^server\//i.test(rel) ? "/server is read-only." : null;
	}

	const inServer = /\/server(\/|$)/i.test(cwd.replace(/\\/g, "/"));
	// Only look at the start of each command, not at quoted text inside it
	const commands = (tool_input.command || "")
		.split(/&&|\|\||[;|\n]/)
		.map((s) => s.trim());
	let dirIsServer = inServer;
	for (const c of commands) {
		if (/^(cd|pushd|set-location)\s+\S*server["']?\/?$/i.test(c)) dirIsServer = true;
		if (/^nvm(\s|$)/i.test(c)) return "Never run nvm.";
		if (!/^npm\s/.test(c)) continue;
		if (dirIsServer || /--prefix[= ]["']?\S*server\b/.test(c))
			return "Never run npm in /server.";
		if (/^npm\s+(run\s+(client|client-build|build|start|dev|preview)|start)(\s|$)/.test(c))
			return "Use the client-check skill instead of raw npm output.";
	}
	for (const c of commands) {
		if (/^(npx|pnpm\s+dlx|yarn\s+dlx)\s+vite(\s|$)/.test(c))
			return "Use the client-check skill instead of raw vite output.";
	}
	return null;
};

const reason = getReason();
if (reason)
	console.log(
		JSON.stringify({
			hookSpecificOutput: {
				hookEventName: "PreToolUse",
				permissionDecision: "deny",
				permissionDecisionReason: reason,
			},
		})
	);
