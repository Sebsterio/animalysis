import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "src");

// Bare imports of src top-level dirs, e.g. "utils/array" or "App".
// Regex aliases never match npm names like "redux-thunk".
// Bare "redux" is the npm package, so only "redux/..." maps to src/redux.
const npmNames = ["redux"];
const alias = fs
	.readdirSync(src, { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map(({ name }) => ({
		find: new RegExp(`^${name}${npmNames.includes(name) ? "/" : "(/|$)"}`),
		replacement: path.join(src, name) + (npmNames.includes(name) ? "/" : "$1"),
	}));

// MUI v4 icons ship CJS per-icon files that break default imports in the
// production bundle; point them at the package's ESM build instead.
alias.push({
	find: /^@material-ui\/icons\/(?!esm\/)(.+)$/,
	replacement: "@material-ui/icons/esm/$1",
});

export default defineConfig({
	plugins: [react()],
	resolve: { alias },
	envPrefix: ["VITE_", "REACT_APP_"],
	css: { preprocessorOptions: { scss: { silenceDeprecations: ["import"] } } },
	build: { outDir: "build" },
	server: { proxy: { "/api": "http://localhost:5000" } },
	test: {
		environment: "jsdom",
		setupFiles: ["./src/setupTests.js"],
		exclude: ["e2e/**", "node_modules/**"],
	},
});
