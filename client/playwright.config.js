import { defineConfig } from "@playwright/test";

const baseURL = process.env.BASE_URL || "http://localhost:4173";

// Uses the installed Chrome (no browser download); set PW_CHANNEL=msedge if missing
export default defineConfig({
	testDir: "./e2e",
	timeout: 90000,
	reporter: "list",
	use: {
		baseURL,
		channel: process.env.PW_CHANNEL || "chrome",
		viewport: { width: 1280, height: 800 },
	},
	// Serves the existing build, unless testing a deployed URL
	webServer: process.env.BASE_URL
		? undefined
		: {
				command: "npm run preview -- --port 4173 --strictPort",
				url: baseURL,
				reuseExistingServer: true,
			},
});
