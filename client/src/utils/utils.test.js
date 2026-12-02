import { describe, it, expect } from "vitest";
import {
	arrayify,
	makeArrayWithPushedItems,
	makeArrayWithAddedUniqueItems,
	makeArrayWithRemovedItems,
	makeArrayWithReplacedItem,
	makeArrayWithModifiedItems,
	makeArrayWithMovedItem,
	getLastIndexOf,
} from "utils/array";
import { capitalize, ensurePadding } from "utils/string";
import { isEmpty, shallowCompare } from "utils/object";
import { getDateString, getAgeFromDate, getDateFromAge } from "utils/date";
import { byDateCreated_descending } from "utils/sort";
import { getInputDataFromForm, getTruthyInputDataFromForm } from "utils/form";

describe("utils/array", () => {
	it("arrayify wraps values and keeps arrays", () => {
		expect(arrayify(1)).toEqual([1]);
		expect(arrayify([1, 2])).toEqual([1, 2]);
		expect(arrayify(null)).toEqual([]);
		expect(arrayify(undefined)).toEqual([]);
	});

	it("push and unique-add do not mutate the input", () => {
		const arr = [1, 2];
		expect(makeArrayWithPushedItems(arr, [3, 4])).toEqual([1, 2, 3, 4]);
		expect(makeArrayWithAddedUniqueItems(arr, [2, 5, 5])).toEqual([1, 2, 5]);
		expect(arr).toEqual([1, 2]);
	});

	it("removes, replaces and modifies items", () => {
		expect(makeArrayWithRemovedItems([1, 2, 3], 2)).toEqual([1, 3]);
		expect(makeArrayWithReplacedItem([1, 2, 3], 2, 9)).toEqual([1, 9, 3]);
		expect(
			makeArrayWithReplacedItem(
				[1, 2, 3],
				(x) => x > 1,
				(x) => x * 10,
			),
		).toEqual([1, 20, 30]);
		expect(makeArrayWithModifiedItems([1, 2, 3], -1, (x) => x + 1)).toEqual([
			1, 2, 4,
		]);
	});

	it("moves an item and finds the last index", () => {
		expect(makeArrayWithMovedItem(["a", "b", "c"], "a", 2)).toEqual([
			"b",
			"c",
			"a",
		]);
		expect(getLastIndexOf([1, 2, 1], (x) => x === 1)).toBe(2);
		expect(getLastIndexOf([1], (x) => x === 5)).toBeUndefined();
	});
});

describe("utils/string and object", () => {
	it("capitalize and ensurePadding", () => {
		expect(capitalize("dog")).toBe("Dog");
		expect(ensurePadding("5", 2).endsWith("5")).toBe(true);
		expect(ensurePadding("12", 2)).toBe("12");
	});

	it("isEmpty and shallowCompare", () => {
		expect(isEmpty({})).toBe(true);
		expect(isEmpty({ a: 1 })).toBe(false);
		expect(shallowCompare({ a: 1 }, { a: 1 })).toBe(true);
		expect(shallowCompare({ a: 1 }, { a: 2 })).toBe(false);
		expect(shallowCompare({ a: 1 }, { a: 1, b: 2 })).toBe(false);
	});
});

describe("utils/date, sort, form", () => {
	it("getDateString formats day-month-year", () => {
		expect(getDateString(new Date(2020, 2, 15))).toBe("15-03-2020");
	});

	it("age and birth date conversions are inverse of each other", () => {
		const [month, year] = getDateFromAge(3, 2);
		const [months, years] = getAgeFromDate(month, year);
		expect(years * 12 + months).toBe(27);
	});

	it("sorts newest report first", () => {
		const list = [{ dateCreated: "2020-01-01" }, { dateCreated: "2022-01-01" }];
		expect(list.sort(byDateCreated_descending)[0].dateCreated).toBe(
			"2022-01-01",
		);
	});

	it("reads form inputs", () => {
		const form = { a: { value: "x" }, b: { value: "" } };
		expect(getInputDataFromForm(form, "a", "b", "c")).toEqual({
			a: "x",
			b: "",
		});
		expect(getTruthyInputDataFromForm(form, "a", "b")).toEqual({
			a: "x",
			b: "",
		});
	});
});
