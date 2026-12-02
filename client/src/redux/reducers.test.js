import { describe, it, expect } from "vitest";
import errorReducer from "redux/error/error-reducer";
import { setError, clearError } from "redux/error/error-actions";
import userReducer from "redux/user/user-reducer";
import * as user from "redux/user/user-actions";
import petsReducer from "redux/pets/pets-reducer";
import * as pets from "redux/pets/pets-actions";
import profileReducer from "redux/profile/profile-reducer";
import * as profile from "redux/profile/profile-actions";

describe("error reducer", () => {
	it("starts empty, stores and clears errors", () => {
		const initial = errorReducer(undefined, { type: "@@init" });
		expect(initial).toEqual({ msg: "", target: "" });
		const state = errorReducer(
			initial,
			setError({ msg: "Oops", target: "form" }),
		);
		expect(state).toEqual({ msg: "Oops", target: "form" });
		expect(errorReducer(state, clearError())).toEqual(initial);
	});

	it("setError maps network errors to a friendly message", () => {
		const action = setError({ message: "Network Error" });
		expect(action.payload.target).toBe("generic");
		expect(action.payload.msg).toMatch(/internet/);
	});

	it("setError reads msg and target from the response body", () => {
		const action = setError({
			response: { status: 400, data: { msg: "Bad", target: "email" } },
		});
		expect(action.payload).toEqual({ msg: "Bad", target: "email" });
	});
});

describe("user reducer", () => {
	const initial = userReducer(undefined, { type: "@@init" });

	it("has a signed-out initial state", () => {
		expect(initial).toMatchObject({
			token: "",
			email: "",
			demo: false,
			isLoading: false,
		});
	});

	it("sign-in success keeps only known fields", () => {
		const state = userReducer(
			userReducer(initial, user.fetchStart()),
			user.fetchSuccess({
				email: "a@b.c",
				token: "t",
				type: "vet",
				extra: "x",
			}),
		);
		expect(state).toMatchObject({
			email: "a@b.c",
			token: "t",
			type: "vet",
			isLoading: false,
		});
		expect(state.extra).toBeUndefined();
	});

	it("sync fail and clear reset to initial", () => {
		const signedIn = userReducer(initial, user.modify({ token: "t" }));
		expect(userReducer(signedIn, user.syncFail())).toEqual(initial);
		expect(userReducer(signedIn, user.clear())).toEqual(initial);
	});
});

describe("pets reducer", () => {
	const initial = petsReducer(undefined, { type: "@@init" });
	const list = [
		{ id: "1", name: "A" },
		{ id: "2", name: "B" },
	];

	it("starts with an empty list", () => {
		expect(initial.list).toEqual([]);
	});

	it("sets, adds, modifies and deletes pets", () => {
		let state = petsReducer(initial, pets.setList(list));
		state = petsReducer(state, pets.addPet({ id: "3", name: "C" }));
		expect(state.list.map((p) => p.id)).toEqual(["3", "1", "2"]);
		state = petsReducer(
			state,
			pets.modifyPet({ id: "1", formData: { name: "Z" } }),
		);
		expect(state.list.find((p) => p.id === "1").name).toBe("Z");
		state = petsReducer(state, pets.deletePet({ id: "3" }));
		expect(state.list.map((p) => p.id)).toEqual(["1", "2"]);
	});

	it("modifyList merges existing pets and removes absent ones", () => {
		const base = petsReducer(initial, pets.setList(list));
		const state = petsReducer(base, pets.modifyList([{ id: "1", weight: 5 }]));
		expect(state.list).toEqual([{ id: "1", name: "A", weight: 5 }]);
	});
});

describe("profile reducer", () => {
	it("sets and clears profile data", () => {
		const initial = profileReducer(undefined, { type: "@@init" });
		expect(initial.firstName).toBe("");
		const state = profileReducer(initial, profile.set({ firstName: "Al" }));
		expect(state.firstName).toBe("Al");
		expect(profileReducer(state, profile.clear())).toEqual(initial);
	});
});
