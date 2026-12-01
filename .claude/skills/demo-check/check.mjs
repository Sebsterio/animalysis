// Headless end-to-end check of the built static demo. Usage: node check.mjs
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const dir = path.resolve(import.meta.dirname, "../../../client/build");
const exe = [
	process.env.CHROME_PATH,
	"C:/Program Files/Google/Chrome/Application/chrome.exe",
	"C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
	"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
	"C:/Program Files/Microsoft/Edge/Application/msedge.exe",
	"/usr/bin/google-chrome",
	"/usr/bin/chromium",
].find((f) => f && fs.existsSync(f));

const stop = (msg) => {
	console.log(`FAIL ${msg}`);
	process.exit(1);
};
if (!fs.existsSync(path.join(dir, "index.html"))) stop("no build: run client-check first");
if (!exe) stop("no Chrome or Edge found (set CHROME_PATH)");

// ---------------- Static server (same redirect as Netlify) ----------------

const types = {
	".html": "text/html",
	".js": "text/javascript",
	".css": "text/css",
	".svg": "image/svg+xml",
	".json": "application/json",
};
const server = http.createServer((req, res) => {
	const { pathname } = new URL(req.url, "http://x");
	let file = path.join(dir, path.normalize(pathname));
	if (!fs.existsSync(file) || fs.statSync(file).isDirectory())
		file = path.join(dir, "index.html");
	res.setHeader("Content-Type", types[path.extname(file)] || "application/octet-stream");
	res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://localhost:${server.address().port}`;

// ------------------------------- Browser ----------------------------------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "demo-check-"));
const browser = spawn(
	exe,
	["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--window-size=420,900", "about:blank"],
	{ stdio: "ignore" }
);

const failures = [];
const errors = [];
const apiCalls = [];

const cleanUp = async () => {
	if (process.platform === "win32") spawnSync("taskkill", ["/F", "/T", "/PID", String(browser.pid)]);
	else browser.kill("SIGKILL");
	server.close();
	server.closeAllConnections();
	await sleep(500);
	try {
		fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
	} catch {}
};

const run = async () => {
	let target;
	for (let i = 0; i < 60 && !target; i++) {
		await sleep(250);
		try {
			const port = fs.readFileSync(path.join(profile, "DevToolsActivePort"), "utf8").split("\n")[0];
			const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
			target = list.find(({ type }) => type === "page");
		} catch {}
	}
	if (!target) throw new Error("browser did not start");

	const ws = new WebSocket(target.webSocketDebuggerUrl);
	await new Promise((r) => (ws.onopen = r));
	let lastId = 0;
	const pending = {};
	ws.onmessage = ({ data }) => {
		const { id, method, params, result } = JSON.parse(data);
		if (id) pending[id](result);
		if (method === "Runtime.exceptionThrown") {
			const { exception, text } = params.exceptionDetails;
			errors.push(String((exception && exception.description) || text).slice(0, 200));
		}
		if (method === "Runtime.consoleAPICalled" && params.type === "error")
			errors.push(String(params.args[0] && (params.args[0].value || params.args[0].description)).slice(0, 200));
		if (method === "Network.requestWillBeSent" && params.request.url.startsWith(`${base}/api`))
			apiCalls.push(params.request.url);
	};
	const cmd = (method, params = {}) =>
		new Promise((r) => {
			pending[++lastId] = r;
			ws.send(JSON.stringify({ id: lastId, method, params }));
		});
	const evaluate = async (expression) =>
		(await cmd("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;
	for (const domain of ["Runtime", "Network", "Page"]) await cmd(`${domain}.enable`);

	// ------------------------------- Helpers --------------------------------

	const until = async (expression, ms = 6000) => {
		for (const end = Date.now() + ms; Date.now() < end; await sleep(100))
			if (await evaluate(`!!(${expression})`)) return true;
		return false;
	};
	const pageText = () => evaluate("location.pathname + ' ' + document.body.innerText.replace(/\\s+/g, ' ')");
	const check = async (name, expression) => {
		if (!(await until(expression))) failures.push(`${name}\n  page: ${(await pageText()).slice(0, 250)}`);
	};
	const sees = (name, ...texts) =>
		check(
			name,
			texts.map((t) => `document.body.innerText.toLowerCase().includes(${JSON.stringify(t.toLowerCase())})`).join("&&")
		);
	const go = async (url) => {
		await cmd("Page.navigate", { url: base + url });
		await sleep(300);
		await until("document.readyState === 'complete' && document.querySelector('main')");
	};
	// Click the first enabled button or link that starts with the text
	const click = async (text) => {
		const find = `[...document.querySelectorAll('button,a,[role=button]')].find(e => !e.disabled && e.innerText.trim().toLowerCase().startsWith(${JSON.stringify(text.toLowerCase())}))`;
		if (await until(find)) await evaluate(`${find}.click()`);
		else throw new Error(`no button "${text}"\n  page: ${(await pageText()).slice(0, 250)}`);
		await sleep(400);
	};
	const type = async (selector, value) => {
		if (!(await until(`document.querySelector(${JSON.stringify(selector)})`))) throw new Error(`no field ${selector}`);
		await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, ${JSON.stringify(value)}); e.dispatchEvent(new Event('input', { bubbles: true })); })()`);
		await sleep(300);
	};
	const signIn = async (button) => {
		await go("/demo");
		await click(button);
	};
	const db = (expression) => `(() => { const db = JSON.parse(localStorage.getItem('staticDemo:db')); return ${expression}; })()`;

	// -------------------------------- Steps ---------------------------------

	await go("/");
	await sees("root shows demo", "Pet Owner Demo", "Vet Demo");

	await signIn("Pet Owner Demo");
	await sees("owner home", "Welcome, Alex", "Biscuit", "Mabel", "Rufus");
	await go("/");
	await sees("owner stays signed in on reload", "Welcome, Alex");
	await go("/my-clinic");
	await sees("owner clinic", "Demo Clinic");

	await go("/profile");
	await type("[name=surname]", "Changed");
	await click("Save");
	await check("profile saved", db("db.users[0].profile.surname === 'Changed'"));

	await go("/pet/Biscuit");
	await sees("pet page", "Reduced appetite");
	await click("Report a problem");
	await type("main textarea:not([aria-hidden]), main input", "Demo check");
	for (const answer of ["Next", "Other", "Next", "Eating as usual", "Less active", "No", "No", "Submit report"])
		await click(answer);
	await sees("owner report", "Demo check", "Mild lethargy", "Report sent");

	await cmd("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
	await check("ESC keeps data", db("!!db"));

	await signIn("Vet Demo");
	await sees("vet dashboard", "Welcome, Jordan", "Demo check");
	const row = "[...document.querySelectorAll('main button, main a, main [role=button], main tr, main li')].filter(e => /demo check/i.test(e.innerText)).pop()";
	if (await until(row)) await evaluate(`${row}.click()`);
	await sees("vet report", "Demo check", "View pet");
	await check("report marked as seen", db("db.reports.some(r => r.title === 'Demo check' && r.dateSeen)"));

	for (const [url, ...texts] of [
		["/reports", "Nosebleed and weakness", "Sam Rivers", "Alex Changed"],
		["/client/user-other", "Sam Rivers", "Pepper"],
		["/survey/edit", "Published:", "Main Queue"],
		["/pet/pet-4", "Pepper", "Sam Rivers"],
	]) {
		await go(url);
		await sees(`vet ${url}`, ...texts);
	}

	await go("/demo");
	await click("Reset demo data");
	await check("reset", db("db.users[0].profile.surname === 'Morgan' && db.reports.length === 8"));
};

try {
	await run();
} catch (err) {
	failures.push(err.message);
}
await cleanUp();
if (errors.length) failures.push(`page errors:\n  ${[...new Set(errors)].slice(0, 5).join("\n  ")}`);
if (apiCalls.length) failures.push(`/api requests: ${apiCalls.slice(0, 3).join(" ")}`);
console.log(failures.length ? `FAIL\n${failures.join("\n")}` : "PASS demo");
process.exit(failures.length ? 1 : 0);
