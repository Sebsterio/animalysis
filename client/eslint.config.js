import js from "@eslint/js";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default [
	{
		ignores: ["build/", "coverage/", "test-results/", "playwright-report/"],
	},
	js.configs.recommended,
	{
		...react.configs.flat.recommended,
		files: ["src/**/*.{js,jsx}"],
	},
	{
		...react.configs.flat["jsx-runtime"],
		files: ["src/**/*.{js,jsx}"],
	},
	{
		files: ["src/**/*.{js,jsx}"],
		plugins: { "react-hooks": reactHooks },
		languageOptions: {
			globals: globals.browser,
			parserOptions: { ecmaFeatures: { jsx: true } },
		},
		settings: { react: { version: "16.14" } },
		rules: {
			...reactHooks.configs.recommended.rules,
			// The codebase doesn't use PropTypes.
			"react/prop-types": "off",
			// Code style: components pass children={...}; rewriting is a refactor.
			"react/no-children-prop": "off",
			// Apostrophes and quotes in JSX text; cosmetic, left as written.
			"react/no-unescaped-entities": "off",
			// React Compiler rules; not applicable to this React 16 codebase.
			"react-hooks/refs": "off",
			"react-hooks/immutability": "off",
			"react-hooks/set-state-in-effect": "off",
		},
	},
	{
		files: ["*.config.js", "e2e/**/*.js"],
		languageOptions: { globals: globals.node },
	},
];
