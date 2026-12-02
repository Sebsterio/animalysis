import { describe, it, expect, beforeEach } from "vitest";
import axios from "axios";
import { staticDemoAdapter, resetDb } from "./adapter";
import { SEED_VERSION } from "./seed";

const DB_KEY = "staticDemo:db";
const api = axios.create({ adapter: staticDemoAdapter });
const readDb = () => JSON.parse(localStorage.getItem(DB_KEY));
const authed = (token) => ({ headers: { "x-auth-token": token } });
const post = (url, body, token) =>
	api.post(url, JSON.stringify(body), token ? authed(token) : undefined);

const signIn = async (email) =>
	(await post("/api/user/sign-in", { email })).data;

beforeEach(() => {
	localStorage.clear();
	resetDb();
});

describe("static demo adapter", () => {
	it("signs in the demo users and returns a token and clinic", async () => {
		const owner = await signIn("pet-owner@animalysis.com");
		expect(owner.type).toBeTruthy();
		expect(owner.token).toBeTruthy();
		const vet = await signIn("vet@animalysis.com");
		expect(vet.clinic.name).toBe("Demo Clinic");
	});

	it("rejects unknown sign-in emails with 400", async () => {
		await expect(
			post("/api/user/sign-in", { email: "nobody@x.com" }),
		).rejects.toMatchObject({
			response: { status: 400 },
		});
	});

	it("requires a token for private routes", async () => {
		await expect(post("/api/user", {})).rejects.toMatchObject({
			response: { status: 401 },
		});
		await expect(post("/api/user", {}, "bad-token")).rejects.toMatchObject({
			response: { status: 401 },
		});
	});

	it("answers unknown routes with 404", async () => {
		const { token } = await signIn("pet-owner@animalysis.com");
		await expect(post("/api/nope", {}, token)).rejects.toMatchObject({
			response: { status: 404 },
		});
	});

	it("blocks sign-up as not available in demo", async () => {
		await expect(post("/api/user/sign-up", {})).rejects.toMatchObject({
			response: { status: 403 },
		});
	});

	it("sync returns 201 when up to date, else 200 with data", async () => {
		const { token, dateModified } = await signIn("pet-owner@animalysis.com");
		expect((await post("/api/user", { dateModified }, token)).status).toBe(201);
		expect(
			(await post("/api/user", { dateModified: "old" }, token)).status,
		).toBe(200);
	});

	it("returns only the owner's pets on pet sync", async () => {
		const { token } = await signIn("pet-owner@animalysis.com");
		const { data } = await post("/api/pet/sync", { pets: [] }, token);
		expect(data.pets.length).toBeGreaterThan(0);
		expect(data.pets.map((p) => p.name)).toContain("Biscuit");
	});

	it("persists writes in localStorage", async () => {
		const { token } = await signIn("pet-owner@animalysis.com");
		const { data } = await post("/api/pet/create", { name: "Newbie" }, token);
		expect(
			readDb().pets.some((p) => p.id === data.id && p.name === "Newbie"),
		).toBe(true);
		await api.delete(`/api/pet/${data.id}`, authed(token));
		expect(readDb().pets.some((p) => p.id === data.id)).toBe(false);
	});

	it("does not share references between responses and the db", async () => {
		const { token } = await signIn("pet-owner@animalysis.com");
		const { data } = await post("/api/pet/sync", { pets: [] }, token);
		data.pets[0].name = "Mutated";
		expect(readDb().pets.some((p) => p.name === "Mutated")).toBe(false);
	});

	it("searches clinics without a token", async () => {
		const { data } = await post("/api/clinic/search", { query: "demo" });
		expect(data.map((c) => c.name)).toContain("Demo Clinic");
	});

	it("restricts clinic details to members", async () => {
		const owner = await signIn("pet-owner@animalysis.com");
		const vet = await signIn("vet@animalysis.com");
		const clinicId = vet.clinic.id;
		expect((await post("/api/clinic", { clinicId }, vet.token)).data.id).toBe(
			clinicId,
		);
		await expect(
			post("/api/clinic", { clinicId }, owner.token),
		).rejects.toMatchObject({
			response: { status: 403 },
		});
	});

	it("reseeds when the stored version differs from SEED_VERSION", async () => {
		const { token } = await signIn("pet-owner@animalysis.com");
		await post("/api/pet/create", { name: "Temp" }, token);
		const db = readDb();
		localStorage.setItem(
			DB_KEY,
			JSON.stringify({ ...db, version: SEED_VERSION - 1 }),
		);
		await signIn("pet-owner@animalysis.com");
		const fresh = readDb();
		expect(fresh.version).toBe(SEED_VERSION);
		expect(fresh.pets.some((p) => p.name === "Temp")).toBe(false);
	});

	it("reseeds when the stored db is corrupt or was cleared", async () => {
		localStorage.setItem(DB_KEY, "{not json");
		expect((await signIn("vet@animalysis.com")).token).toBeTruthy();
		localStorage.removeItem(DB_KEY);
		await signIn("vet@animalysis.com");
		expect(readDb().version).toBe(SEED_VERSION);
	});

	it("resetDb restores seed data", async () => {
		const { token } = await signIn("pet-owner@animalysis.com");
		await post("/api/user/update", { profile: { surname: "Changed" } }, token);
		expect(readDb().users[0].profile.surname).toBe("Changed");
		resetDb();
		expect(readDb().users[0].profile.surname).not.toBe("Changed");
	});
});
