import { test, expect } from "@playwright/test";

const shot = (page, name) =>
	process.env.SCREENSHOTS
		? page.screenshot({ path: `../docs/screenshots/${name}.png` })
		: undefined;

// Reads the demo db from the page and applies fn in Node (no eval, so it works under the CSP)
const db = async (page, fn) =>
	fn(
		await page.evaluate(() =>
			JSON.parse(localStorage.getItem("staticDemo:db")),
		),
	);

// Click the first enabled button or link starting with the text
const click = (page, text) =>
	page
		.locator("button:not([disabled]), a, [role=button]:not([disabled])")
		.filter({ hasText: new RegExp(`^\\s*${text}`, "i") })
		.first()
		.click();

const go = async (page, url) => {
	await page.goto(url);
	await page.locator("main").first().waitFor();
};

const signIn = async (page, button) => {
	await go(page, "/demo");
	await click(page, button);
};

const sees = (page, ...texts) =>
	Promise.all(
		texts.map((t) =>
			expect(page.locator("body")).toContainText(t, { ignoreCase: true }),
		),
	);

test("static demo end to end", async ({ page }) => {
	const errors = [];
	const apiCalls = [];
	page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
	page.on("console", (msg) => {
		if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
	});
	page.on("request", (req) => {
		if (new URL(req.url()).pathname.startsWith("/api"))
			apiCalls.push(req.url());
	});

	await test.step("root shows demo", async () => {
		await go(page, "/");
		await sees(page, "Pet Owner Demo", "Vet Demo");
	});

	await test.step("owner signs in, reload, clinic", async () => {
		await signIn(page, "Pet Owner Demo");
		await sees(page, "Welcome, Alex", "Biscuit", "Mabel", "Rufus");
		await shot(page, "home");
		await go(page, "/");
		await sees(page, "Welcome, Alex");
		await go(page, "/my-clinic");
		await sees(page, "Demo Clinic");
	});

	await test.step("profile edit", async () => {
		await go(page, "/profile");
		await page.locator("[name=surname]").fill("Changed");
		await click(page, "Save");
		await expect
			.poll(() => db(page, (d) => d.users[0].profile.surname))
			.toBe("Changed");
	});

	await test.step("survey to report", async () => {
		await go(page, "/pet/Biscuit");
		await sees(page, "Reduced appetite");
		await click(page, "Report a problem");
		await page
			.locator("main textarea:not([aria-hidden]), main input")
			.first()
			.fill("Low energy since yesterday");
		let n = 0;
		for (const answer of [
			"Next",
			"Other",
			"Next",
			"Eating as usual",
			"Less active",
			"No",
			"No",
			"Submit report",
		]) {
			if (++n === 5) await shot(page, "survey");
			await click(page, answer);
		}
		await sees(
			page,
			"Low energy since yesterday",
			"Mild lethargy",
			"Report sent",
		);
		await shot(page, "report");
	});

	await test.step("ESC keeps data", async () => {
		await page.keyboard.press("Escape");
		expect(await db(page, (d) => !!d)).toBe(true);
	});

	await test.step("vet dashboard marks report seen", async () => {
		await signIn(page, "Vet Demo");
		await sees(page, "Welcome, Jordan", "Low energy since yesterday");
		await shot(page, "vet-dashboard");
		await page
			.locator("main button, main a, main [role=button], main tr, main li")
			.filter({ hasText: /low energy since yesterday/i })
			.last()
			.click();
		await sees(page, "Low energy since yesterday", "View pet");
		await expect
			.poll(() =>
				db(page, (d) =>
					d.reports.some(
						(r) => r.title === "Low energy since yesterday" && r.dateSeen,
					),
				),
			)
			.toBe(true);
	});

	for (const [url, ...texts] of [
		["/reports", "Nosebleed and weakness", "Sam Rivers", "Alex Changed"],
		["/client/user-other", "Sam Rivers", "Pepper"],
		["/survey/edit", "Published:", "Main Queue"],
		["/pet/pet-4", "Pepper", "Sam Rivers"],
	]) {
		await test.step(`vet ${url}`, async () => {
			await go(page, url);
			await sees(page, ...texts);
		});
	}

	await test.step("reset demo data", async () => {
		await go(page, "/demo");
		await click(page, "Reset demo data");
		await expect
			.poll(() =>
				db(
					page,
					(d) =>
						d.users[0].profile.surname === "Morgan" && d.reports.length === 8,
				),
			)
			.toBe(true);
	});

	expect(apiCalls, "no /api requests").toEqual([]);
	expect([...new Set(errors)], "no console or page errors").toEqual([]);
});
