// Quiet client checks. Usage: node check.mjs [build|dev]
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const mode = process.argv[2] || "build";
if (!["build", "dev"].includes(mode)) {
	console.error("Usage: check.mjs [build|dev]");
	process.exit(2);
}
const client = path.resolve(import.meta.dirname, "../../../client");
const log = path.join(os.tmpdir(), `animalysis-${mode}.log`);
const MAX_LINES = 40;
const stripAnsi = (s) => s.replace(/\x1b\[[0-9;]*m/g, "");

const command =
	mode === "dev" ? "npm run dev -- --port 3987 --strictPort" : "npm run build";
let out = "";
const child = spawn(command, {
	cwd: client,
	env: process.env,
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
	if (ok) {
		console.log(`PASS ${mode}`);
	} else {
		const clean = stripAnsi(out);
		const at = clean.search(/error during build|\berror\b|npm error/i);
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

// Dev: once Vite is ready, request the entry module so that it gets transformed
let requested = false;
const onData = (d) => {
	out += d;
	if (mode !== "dev" || requested) return;
	const url = stripAnsi(out).match(/Local:\s+(http\S+)/)?.[1];
	if (!url) return;
	requested = true;
	fetch(new URL("/src/index.jsx", url))
		.then(async (res) => {
			if (!res.ok) out += `\nError: ${res.status} ${(await res.text()).slice(0, 2000)}`;
			setTimeout(() => finish(res.ok), 500);
		})
		.catch((err) => {
			out += `\nError: ${err.message}`;
			finish(false);
		});
};
child.stdout.on("data", onData);
child.stderr.on("data", onData);
child.on("close", (code) => finish(mode !== "dev" && code === 0));
