import { SEED_VERSION, makeSeed } from "./seed";

// Replaces the axios network layer in static demo builds.
// Plays the role of the backend, using localStorage as the database.

const DB_KEY = "staticDemo:db";

// ------------------------- Database ---------------------------

// Fallback in case localStorage is unavailable or full
let memoryDb = null;

const save = (db) => {
	try {
		localStorage.setItem(DB_KEY, JSON.stringify(db));
		memoryDb = null;
	} catch {
		memoryDb = db;
	}
};

// Read before each request, in case localStorage was cleared
const load = () => {
	let db = memoryDb;
	try {
		db = db || JSON.parse(localStorage.getItem(DB_KEY));
	} catch {
		db = null;
	}
	if (
		db &&
		typeof db === "object" &&
		db.version === SEED_VERSION &&
		Array.isArray(db.users)
	)
		return db;
	const newDb = { version: SEED_VERSION, ...makeSeed() };
	save(newDb);
	return newDb;
};

// Seed again
export const resetDb = () => save({ version: SEED_VERSION, ...makeSeed() });

// ------------------------- Helpers ---------------------------

const now = () => new Date().toISOString();

const makeId = (prefix) =>
	`${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const ok = (data = {}) => ({ status: 200, data });
const upToDate = () => ({ status: 201, data: {} });
const fail = (status, msg) => ({ status, data: { msg, target: "generic" } });
const notFound = () => fail(404, "Not found");
const notAvailable = () => fail(403, "Not available in demo mode");

const byId = (list, id) => list.find((item) => item.id === id);

const pick = (obj, keys) =>
	keys.reduce((acc, key) => ({ ...acc, [key]: obj[key] }), {});

const isVet = (user) => ["vet", "superuser"].includes(user.type);

const isMember = (clinic, user) =>
	clinic.members.some(({ email }) => email === user.email);

const getBasicClinic = (clinic) =>
	pick(clinic, ["id", "name", "address", "email", "phone", "logoUrl"]);

const getUserRes = (db, user) => {
	const clinic = byId(db.clinics, user.clinicId);
	return {
		...pick(user, ["id", "email", "token", "type", "demo", "dateModified"]),
		profile: user.profile,
		clinic: clinic ? getBasicClinic(clinic) : { ...user.clinicInfo },
	};
};

const getUserPets = (db, user) =>
	db.pets.filter((pet) =>
		isVet(user)
			? !!user.clinicId && pet.clinicId === user.clinicId
			: pet.userId === user.id,
	);

// ------------------------- Endpoints ---------------------------

// No token required
const publicRoutes = {
	"POST /user/sign-in": ({ db, body }) => {
		const user = db.users.find(({ email }) => email === body.email);
		return user
			? ok(getUserRes(db, user))
			: fail(400, "Please use the demo buttons to sign in");
	},

	"POST /user/sign-up": notAvailable,
	"POST /user/send-code": notAvailable,
	"POST /user/reset-pw": notAvailable,

	"POST /clinic/search": ({ db, body }) => {
		const { query = "", skip = 0 } = body;
		const matches = db.clinics.filter((clinic) =>
			["name", "email", "address", "phone"].some((key) =>
				String(clinic[key]).toLowerCase().includes(query.toLowerCase()),
			),
		);
		return ok(matches.slice(skip).map(getBasicClinic));
	},
};

const privateRoutes = {
	// ------------- user -------------

	"POST /user": ({ db, body, user }) =>
		body.dateModified === user.dateModified
			? upToDate()
			: ok(getUserRes(db, user)),

	"POST /user/update": ({ db, body, user }) => {
		const { profile, clinicId, clinicInfo, type } = body;
		if (profile) {
			Object.assign(user.profile, profile);
			// Vets see owner's details in pets
			db.pets
				.filter(({ userId }) => userId === user.id)
				.forEach((pet) => Object.assign(pet.owner, profile));
		}
		if (clinicId !== undefined) user.clinicId = clinicId;
		if (clinicInfo !== undefined) user.clinicInfo = clinicInfo;
		if (type !== undefined) user.type = type;
		user.dateModified = now();
		return ok(pick(user, ["type", "dateModified"]));
	},

	"POST /user/delete": notAvailable,

	// ------------- pet -------------

	"POST /pet/create": ({ db, body, user }) => {
		const id = makeId("pet");
		const dateCreated = now();
		db.pets.push({
			...body,
			id,
			userId: user.id,
			owner: { id: user.id, email: user.email, ...user.profile },
			dateCreated,
			dateUpdated: dateCreated,
		});
		user.petIds.push(id);
		user.dateModified = dateCreated;
		return ok({ id, dateCreated });
	},

	"POST /pet/update": ({ db, body, user }) => {
		const pet = byId(db.pets, body.id);
		if (!pet) return notFound();
		const dateUpdated = now();
		Object.assign(pet, body.formData, { dateUpdated });
		user.dateModified = dateUpdated;
		return ok({ dateUpdated });
	},

	"POST /pet/sync": ({ db, body, user }) => {
		const pets = getUserPets(db, user);
		const current =
			pets.length === body.pets.length &&
			pets.every((pet) => {
				const local = byId(body.pets, pet.id);
				return local && local.dateUpdated === pet.dateUpdated;
			});
		if (current) return upToDate();
		// Reports are synced separately
		return ok({ pets: pets.map((pet) => ({ ...pet, reports: [] })) });
	},

	// ------------- report -------------

	"POST /report/add": ({ db, body }) => {
		const dateUpdated = now();
		db.reports.push({ dateCreated: dateUpdated, ...body, dateUpdated });
		return ok();
	},

	"POST /report/resend": () => ok(),

	// New reports only: local ones are current, as all changes pass through db
	"POST /report/sync-all": ({ db, body }) => {
		const diffs = db.reports
			.filter(
				({ id, petId }) => petId === body.petId && !byId(body.reports, id),
			)
			.map((data) => ({ isNew: true, data }));
		return diffs.length ? ok({ diffs }) : upToDate();
	},

	"POST /report/update": ({ db, body }) => {
		const report = byId(db.reports, body.id);
		if (!report) return notFound();
		const dateUpdated = now();
		Object.assign(report, body.update, { dateUpdated });
		return ok({ dateUpdated });
	},

	// ------------- clinic -------------

	"POST /clinic": ({ db, body, user }) => {
		const clinic = byId(db.clinics, body.clinicId);
		if (!clinic) return notFound();
		return isMember(clinic, user)
			? ok(clinic)
			: fail(403, "You are not a member of this organisation");
	},

	"POST /clinic/update": ({ db, body, user }) => {
		const { clinicId, ...formData } = body;
		const clinic = byId(db.clinics, clinicId);
		if (!clinic) return notFound();
		const meta = { dateModified: now(), modifiedBy: user.email };
		Object.assign(clinic, formData, meta);
		return ok(meta);
	},

	"POST /clinic/create": ({ db, body, user }) => {
		const clinic = {
			...body,
			id: makeId("clinic"),
			members: [{ email: user.email, role: "owner" }],
			dateModified: now(),
			modifiedBy: user.email,
		};
		db.clinics.push(clinic);
		return ok(clinic);
	},

	"POST /clinic/delete": ({ db, body, user }) => {
		db.clinics = db.clinics.filter(({ id }) => id !== body.clinicId);
		user.clinicId = null;
		return ok();
	},

	// ------------- survey -------------

	"POST /survey": ({ db, body }) => {
		const survey =
			db.surveys.find(({ clinicId }) => clinicId === body.clinicId) ||
			db.surveys.find(({ isDefault }) => isDefault);
		if (!survey) return notFound();
		return survey.datePublished === body.datePublished
			? upToDate()
			: ok(survey);
	},

	"POST /survey/publish": ({ db, body, user }) => {
		const { clinicId, surveyData: data } = body;
		const meta = { datePublished: now(), publishedBy: user.email };
		const survey = db.surveys.find((item) => item.clinicId === clinicId);
		if (survey) Object.assign(survey, meta, { data });
		else db.surveys.push({ clinicId, isDefault: false, data, ...meta });
		return ok(meta);
	},
};

// Routes with an id at the end of the URL
const idRoutes = {
	"GET /user/": ({ db, id }) => {
		const user = byId(db.users, id);
		if (user) return ok(pick(user, ["id", "email", "profile"]));
		// Owners without an account exist only in their pets' data
		const pet = db.pets.find(({ userId }) => userId === id);
		if (!pet) return notFound();
		const { email, ...profile } = pet.owner;
		return ok({ id, email, profile });
	},

	"DELETE /pet/": ({ db, id, user }) => {
		db.pets = db.pets.filter((pet) => pet.id !== id);
		db.reports = db.reports.filter(({ petId }) => petId !== id);
		user.petIds = user.petIds.filter((petId) => petId !== id);
		user.dateModified = now();
		return ok({ dateModified: user.dateModified });
	},
};

// ------------------------- Request ---------------------------

const handleRequest = ({ method, url, data, headers }) => {
	const db = load();
	const path = url.replace(/^\/api/, "").replace(/\/$/, "");
	const route = `${method.toUpperCase()} ${path}`;
	const context = { db, body: data ? JSON.parse(data) : {} };

	if (publicRoutes[route]) return publicRoutes[route](context);

	const token = headers["x-auth-token"];
	const user = db.users.find((item) => !!token && item.token === token);
	if (!user) return fail(401, "Please sign in again");

	const prefix = Object.keys(idRoutes).find((key) => route.startsWith(key));
	const handler = privateRoutes[route] || idRoutes[prefix];
	if (!handler) return notFound();

	const id = prefix && route.slice(prefix.length);
	const res = handler({ ...context, id, user });
	save(db);
	return res;
};

export const staticDemoAdapter = async (config) => {
	const { status, data } = handleRequest(config);
	const response = {
		status,
		data: JSON.parse(JSON.stringify(data)), // don't share references with db
		statusText: "",
		headers: {},
		config,
	};
	if (status < 400) return response;
	throw Object.assign(new Error(data.msg), { config, response });
};
