export const SEED_VERSION = 1;

export const makeSeed = () => {
	const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

	const owner = {
		id: "user-owner",
		firstName: "Alex",
		surname: "Morgan",
		email: "pet-owner@animalysis.com",
		phone: "07700 900123",
	};

	const otherOwner = {
		id: "user-other",
		firstName: "Sam",
		surname: "Rivers",
		email: "sam.rivers@example.com",
		phone: "07700 900456",
	};

	const users = [
		{
			id: "user-owner",
			token: "static-demo-client",
			email: "pet-owner@animalysis.com",
			type: "client",
			demo: true,
			profile: {
				firstName: owner.firstName,
				surname: owner.surname,
				phone: owner.phone,
			},
			clinicInfo: {},
			clinicId: "clinic-demo",
			petIds: ["pet-1", "pet-2", "pet-3"],
			dateModified: daysAgo(30),
		},
		{
			id: "user-vet",
			token: "static-demo-vet",
			email: "vet@animalysis.com",
			type: "vet",
			demo: true,
			profile: {
				firstName: "Jordan",
				surname: "Ellis",
				phone: "01632 960010",
			},
			clinicInfo: {},
			clinicId: "clinic-demo",
			petIds: [],
			dateModified: daysAgo(30),
		},
	];

	const clinics = [
		{
			id: "clinic-demo",
			name: "Demo Clinic",
			address: "1 Example Road, Testington, TE1 1ST",
			email: "clinic@example.com",
			phone: "01632 960001",
			phone2: "07700 900001",
			logoUrl: "",
			verified: true,
			emailNotifications: false,
			members: [
				{ email: "vet@animalysis.com", role: "admin" },
				{ email: "assistant@example.com", role: "assistant" },
			],
			dateModified: daysAgo(60),
			modifiedBy: "vet@animalysis.com",
		},
		{
			id: "clinic-other",
			name: "Other Clinic",
			address: "2 Sample Lane, Exampleton, EX2 2AM",
			email: "info@example.org",
			phone: "01632 960002",
			phone2: "07700 900002",
			logoUrl: "",
			verified: true,
			emailNotifications: false,
			members: [
				{ email: "vet.one@example.com", role: "admin" },
				{ email: "reception@example.com", role: "assistant" },
			],
			dateModified: daysAgo(60),
			modifiedBy: "vet.one@example.com",
		},
	];

	const pets = [
		{
			id: "pet-1",
			userId: "user-owner",
			clinicId: "clinic-demo",
			name: "Biscuit",
			species: "canine",
			sex: "male neutered",
			breed: "Labrador Retriever",
			birthYear: 2019,
			birthMonth: 4,
			weight: 31.5,
			microchip: "981020304050601",
			owner: { ...owner },
			dateCreated: daysAgo(400),
			dateUpdated: daysAgo(30),
		},
		{
			id: "pet-2",
			userId: "user-owner",
			clinicId: "clinic-demo",
			name: "Mabel",
			species: "feline",
			sex: "female neutered",
			breed: "British Shorthair",
			birthYear: 2020,
			birthMonth: 9,
			weight: 4.8,
			microchip: "981020304050602",
			owner: { ...owner },
			dateCreated: daysAgo(380),
			dateUpdated: daysAgo(30),
		},
		{
			id: "pet-3",
			userId: "user-owner",
			clinicId: "clinic-demo",
			name: "Rufus",
			species: "canine",
			sex: "male entire",
			breed: "Border Collie",
			birthYear: 2021,
			birthMonth: 2,
			weight: 18.2,
			microchip: "981020304050603",
			owner: { ...owner },
			dateCreated: daysAgo(300),
			dateUpdated: daysAgo(30),
		},
		{
			id: "pet-4",
			userId: "user-other",
			clinicId: "clinic-demo",
			name: "Pepper",
			species: "feline",
			sex: "female entire",
			breed: "Maine Coon",
			birthYear: 2022,
			birthMonth: 7,
			weight: 5.6,
			microchip: "981020304050604",
			owner: { ...otherOwner },
			dateCreated: daysAgo(250),
			dateUpdated: daysAgo(18),
		},
		{
			id: "pet-5",
			userId: "user-other",
			clinicId: "clinic-demo",
			name: "Duke",
			species: "canine",
			sex: "male neutered",
			breed: "Cocker Spaniel",
			birthYear: 2017,
			birthMonth: 11,
			weight: 12.9,
			microchip: "981020304050605",
			owner: { ...otherOwner },
			dateCreated: daysAgo(500),
			dateUpdated: daysAgo(80),
		},
	];

	const reports = [
		{
			id: "report-1",
			petId: "pet-1",
			title: "Sudden collapse and pale gums",
			problemList: [
				{ print: "Collapse", printNote: "Unresponsive for two minutes" },
				{ print: "Pale gums", printNote: "Gums white when pressed" },
			],
			alert: 4,
			dateCreated: daysAgo(1),
			dateUpdated: daysAgo(1),
		},
		{
			id: "report-2",
			petId: "pet-2",
			title: "Mild sneezing",
			problemList: [
				{ print: "Sneezing", printNote: "Occasional, no discharge" },
			],
			alert: 1,
			dateCreated: daysAgo(3),
			dateUpdated: daysAgo(3),
		},
		{
			id: "report-3",
			petId: "pet-3",
			title: "Limping after a long walk",
			problemList: [
				{ print: "Limping", printNote: "Rear left leg, weight bearing" },
				{ print: "Swelling", printNote: "Mild swelling at the hock" },
			],
			alert: 3,
			dateCreated: daysAgo(6),
			dateUpdated: daysAgo(6),
		},
		{
			id: "report-4",
			petId: "pet-1",
			title: "Reduced appetite",
			problemList: [
				{
					print: "Reduced appetite",
					printNote: "Eating about half the usual amount",
				},
			],
			alert: 2,
			dateCreated: daysAgo(10),
			dateUpdated: daysAgo(10),
			dateSeen: daysAgo(9),
		},
		{
			id: "report-5",
			petId: "pet-4",
			title: "Coughing after meals",
			problemList: [{ print: "Coughing", printNote: "Retching after meals" }],
			alert: 2,
			dateCreated: daysAgo(18),
			dateUpdated: daysAgo(18),
			dateSeen: daysAgo(17),
		},
		{
			id: "report-6",
			petId: "pet-2",
			title: "Vomiting and tiredness",
			problemList: [
				{ print: "Vomiting", printNote: "Three episodes in one day" },
				{ print: "Lethargy", printNote: "Sleeping more than usual" },
			],
			alert: 3,
			dateCreated: daysAgo(45),
			dateUpdated: daysAgo(45),
			dateSeen: daysAgo(44),
		},
		{
			id: "report-7",
			petId: "pet-5",
			title: "Ear scratching",
			problemList: [
				{ print: "Ear scratching", printNote: "Left ear, no odour" },
			],
			alert: 1,
			dateCreated: daysAgo(80),
			dateUpdated: daysAgo(80),
			dateSeen: daysAgo(79),
		},
		{
			id: "report-8",
			petId: "pet-4",
			title: "Nosebleed and weakness",
			problemList: [
				{ print: "Nosebleed", printNote: "Heavy bleeding, lasted 20 minutes" },
				{ print: "Weakness", printNote: "Unable to stand unaided" },
			],
			alert: 4,
			dateCreated: daysAgo(120),
			dateUpdated: daysAgo(120),
			dateSeen: daysAgo(118),
		},
	];

	const primerQueue = ["primer"];
	const mainQueue = ["appetite", "activity", "bleeding"];
	const optionalQueue = ["ears_exam"];
	const sections = {
		primer: {
			title: "Primer Questions",
			questions: [
				{
					id: "1",
					label: "What's wrong with [name] today?",
					type: "text",
					setsTitle: true,
					lengthLimit: 40,
				},
				{
					id: "2",
					label: "Where on [name]'s body is the problem?",
					type: "select-multiple",
					answers: [
						{
							id: "1",
							text: "Ears",
							followUp: {
								target: ["ears_exam"],
								after: ["all"],
							},
						},
						{ id: "2", text: "Other" },
					],
				},
			],
		},

		appetite: {
			title: "Appetite",
			questions: [
				{
					id: "1",
					label: "Is [name] eating as usual?",
					type: "select-one",
					answers: [
						{ id: "1", text: "Eating as usual" },
						{
							id: "2",
							text: "Eating less than usual",
							print: "Reduced appetite",
							printNote: "Eating less than usual",
							alert: 2,
						},
						{
							id: "3",
							text: "Refusing food for more than a day",
							print: "Not eating",
							printNote: "No food for over 24 hours",
							alert: 3,
						},
					],
				},
			],
		},

		activity: {
			title: "Activity Level",
			questions: [
				{
					id: "1",
					label: "Is [name] less active than usual?",
					type: "select-one",
					answers: [
						{ id: "1", text: "Normal activity" },
						{
							id: "2",
							text: "Less active, but still moving around",
							print: "Mild lethargy",
							printNote: "Less active than usual",
							alert: 2,
						},
						{
							id: "3",
							text: "Collapsed and cannot be woken",
							print: "Collapse",
							printNote: "Unresponsive",
							alert: 4,
						},
					],
				},
			],
		},

		bleeding: {
			title: "Bleeding",
			questions: [
				{
					id: "1",
					label: "Is [name] bleeding from anywhere?",
					type: "select-one",
					answers: [
						{
							id: "1",
							text: "Yes",
							print: "Bleeding",
							printNote: "Bleeding reported",
							alert: 3,
							followUp: {
								target: ["bleeding_exam"],
								after: ["bleeding"],
							},
						},
						{ id: "2", text: "No" },
					],
				},
				{
					id: "2",
					label:
						"Has [name] had any bleeding lasting over 10 minutes recently?",
					type: "select-one",
					answers: [
						{
							id: "1",
							text: "Yes",
							print: "Prolonged bleeding",
							printNote: "Bleeding for over 10 minutes",
							alert: 3,
						},
						{ id: "2", text: "No" },
					],
				},
			],
		},

		bleeding_exam: {
			title: "Bleeding Examination",
			hidden: true,
			questions: [
				{
					id: "1",
					label: "How much blood is there?",
					type: "select-one",
					answers: [
						{
							id: "1",
							text: "Small spots only",
							print: "Minor bleeding",
							printNote: "Small spots of blood",
							alert: 1,
						},
						{
							id: "2",
							text: "Steady flow or pooling",
							print: "Heavy bleeding",
							printNote: "Steady flow or pooling",
							alert: 4,
						},
					],
				},
				{
					id: "2",
					label: "Where is the blood coming from?",
					type: "select-multiple",
					answers: [
						{
							id: "1",
							text: "Skin wound",
							print: "Skin wound",
							printNote: "Bleeding from the skin",
							alert: 2,
						},
						{
							id: "2",
							text: "Mouth or nose",
							print: "Mouth or nose bleed",
							printNote: "Bleeding from mouth or nose",
							alert: 3,
						},
					],
				},
			],
		},

		ears_exam: {
			title: "Ears",
			questions: [
				{
					id: "1",
					label: "Is [name] shaking their head or scratching their ears?",
					type: "select-one",
					answers: [
						{ id: "1", text: "No" },
						{
							id: "2",
							text: "Yes, frequently",
							print: "Ear discomfort",
							printNote: "Head shaking or ear scratching",
							alert: 2,
						},
					],
				},
				{
					id: "2",
					label: "Is there a smell or discharge from the ears?",
					type: "select-one",
					answers: [
						{ id: "1", text: "No" },
						{
							id: "2",
							text: "Yes",
							print: "Ear discharge",
							printNote: "Smell or discharge from the ears",
							alert: 3,
						},
					],
				},
			],
		},
	};

	const surveys = [
		{
			clinicId: "clinic-demo",
			isDefault: true,
			datePublished: daysAgo(45),
			publishedBy: "vet@animalysis.com",
			data: JSON.stringify({ primerQueue, mainQueue, optionalQueue, sections }),
		},
	];

	return { users, clinics, pets, reports, surveys };
};
