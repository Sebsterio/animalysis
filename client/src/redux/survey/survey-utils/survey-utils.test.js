import { describe, it, expect } from "vitest";
import { getPersonalizedString, getPersonalizedSurveyData } from "./index";

const pet = { name: "Rex", species: "canine", sex: "male" };

describe("getPersonalizedString", () => {
	it("injects pet props", () => {
		expect(getPersonalizedString("How is [name]?", pet)).toBe("How is Rex?");
	});

	it("applies conditionals, turning _ into space", () => {
		const text = "[sex ? male: he_is | female: she_is]";
		expect(getPersonalizedString(text, pet)).toBe("he is");
		expect(getPersonalizedString(text, { sex: "female" })).toBe("she is");
		expect(getPersonalizedString(text, { sex: "other" })).toBe("");
	});

	it("leaves text without placeholders untouched", () => {
		expect(getPersonalizedString("Plain text.", pet)).toBe("Plain text.");
	});
});

describe("getPersonalizedSurveyData", () => {
	const surveyData = {
		primerQueue: ["intro", "cat"],
		mainQueue: ["intro"],
		optionalQueue: [],
		sections: {
			intro: {
				questions: [
					{
						label: "Is [name] eating?",
						answers: [
							{ text: "[name] eats" },
							{ text: "Only cats", condition: "species:feline" },
						],
					},
					{ label: "Free text" },
				],
			},
			cat: { condition: "species:feline", questions: [{ label: "Cat only" }] },
		},
	};
	const getState = () => ({ surveyData });

	it("personalizes labels and filters answers by condition", () => {
		const { sections } = getPersonalizedSurveyData(getState, pet);
		const [q1, q2] = sections.intro.questions;
		expect(q1.label).toBe("Is Rex eating?");
		expect(q1.answers.map((a) => a.text)).toEqual(["Rex eats"]);
		expect(q2.label).toBe("Free text");
	});

	it("drops non-matching conditional sections from sections and queues", () => {
		const data = getPersonalizedSurveyData(getState, pet);
		expect(data.sections.cat).toBeUndefined();
		expect(data.primerQueue).toEqual(["intro"]);
	});

	it("keeps matching conditional sections", () => {
		const data = getPersonalizedSurveyData(getState, {
			...pet,
			species: "feline",
		});
		expect(data.sections.cat).toBeDefined();
	});
});
