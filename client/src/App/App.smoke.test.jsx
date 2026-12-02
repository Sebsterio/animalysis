import React from "react";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";

import { store } from "redux/store";
import "staticDemo";
import { App } from "App";

const renderAt = (path) =>
	render(
		<Provider store={store}>
			<MemoryRouter initialEntries={[path]}>
				<App />
			</MemoryRouter>
		</Provider>
	);

afterEach(cleanup);

beforeEach(() => {
	localStorage.clear();
});

describe("App smoke tests", () => {
	it("renders the demo page with both sign-in buttons", async () => {
		renderAt("/demo");
		expect(await screen.findByText(/Pet Owner Demo/i)).toBeInTheDocument();
		expect(screen.getByText(/Vet Demo/i)).toBeInTheDocument();
	});

	it("signs in as the demo pet owner and shows their home page", async () => {
		renderAt("/demo");
		await userEvent.click(await screen.findByText(/Pet Owner Demo/i));
		expect(await screen.findByText(/Welcome, Alex/i, {}, { timeout: 5000 })).toBeInTheDocument();
		await waitFor(() => expect(screen.getByText("Biscuit")).toBeInTheDocument());
	});

	it("stays signed in when the app is remounted at the root", async () => {
		const first = renderAt("/demo");
		await userEvent.click(await screen.findByText(/Pet Owner Demo/i));
		await screen.findByText(/Welcome, Alex/i, {}, { timeout: 5000 });
		first.unmount();
		renderAt("/");
		expect(await screen.findByText(/Welcome, Alex/i, {}, { timeout: 5000 })).toBeInTheDocument();
	});
});
