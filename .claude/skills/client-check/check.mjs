// Quiet client checks. Usage: node check.mjs [build|ci|dev]
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const mode = process.argv[2] || "build";
if (!["build", "ci", "dev"].includes(mode)) {
	console.error("Usage: check.mjs [build|ci|dev]");
	process.exit(2);
}
const client = path.resolve(import.meta.dirname, "../../../client");
const log = path.join(os.tmpdir(), `animalysis-${mode}.log`);
const MAX_LINES = 40;

const env = { ...process.env, BROWSER: "none" };
delete env.CI;
if (mode === "ci") env.CI = "true";
if (mode === "dev") env.PORT = "3987";

let out = "";
const child = spawn(`npm run ${mode === "dev" ? "start" : "build"}`, {
	cwd: client,
	env,
	shell: true,
	detached: process.platform !== "win32",
	stdio: ["ignore", "pipe", "pipe"],
});

const killTree = () => {
	if (process.platform === "win32") {
		spawnSync("taskkill", ["/F", "/T", "/PID", String(child.pid)]);
	} else {
		try {
			process.kill(-child.pid, "SIGKILL");
		} catch {}
	}
};

let finished = false;
const finish = (ok) => {
	if (finished) return;
	finished = true;
	clearTimeout(timer);
	killTree();
	fs.writeFileSync(log, out);
	const clean = out.replace(/\x1b\[[0-9;]*m/g, "");
	if (ok) {
		const warnings = /Compiled with warnings/.test(clean);
		console.log(`PASS ${mode}${warnings ? " (with warnings, see log)" : ""}`);
	} else {
		const at = clean.search(/Failed to compile|npm error|Error:/);
		const lines = clean
			.slice(Math.max(at, 0))
			.split("\n")
			.filter((l) => l.trim());
		console.log(`FAIL ${mode}\n${lines.slice(0, MAX_LINES).join("\n")}`);
	}
	console.log(`log: ${log}`);
	process.exit(ok ? 0 : 1);
};
const timer = setTimeout(() => finish(false), 5 * 60 * 1000);

const onData = (d) => {
	out += d;
	if (mode !== "dev") return;
	if (/Compiled (successfully|with warnings)/.test(out)) finish(true);
	else if (/Failed to compile/.test(out)) setTimeout(() => finish(false), 1000);
};
child.stdout.on("data", onData);
child.stderr.on("data", onData);
child.on("close", (code) => finish(mode !== "dev" && code === 0));
