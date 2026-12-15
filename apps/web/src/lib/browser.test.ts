import { describe, expect, test } from "bun:test";
import { pickVoice } from "@/lib/browser";

const voice = (name: string, lang: string, localService = true) => ({
	name,
	lang,
	localService,
});

// Roughly what Chrome lists on a Mac: system voices plus Google network voices.
const macVoices = [
	voice("Samantha", "en-US"),
	voice("Google US English", "en-US", false),
	voice("Google हिन्दी", "hi-IN", false),
	voice("Lekha", "hi-IN"),
	voice("Mónica", "es-ES"),
	voice("Paulina", "es-MX"),
	voice("Google español", "es-ES", false),
];

describe("pickVoice", () => {
	test("Hindi gets a Hindi voice, preferring the on-device one", () => {
		expect(pickVoice(macVoices, "hi-IN")?.name).toBe("Lekha");
	});

	test("exact region wins over another region of the same language", () => {
		expect(pickVoice(macVoices, "es-ES")?.name).toBe("Mónica");
		expect(pickVoice(macVoices, "es-MX")?.name).toBe("Paulina");
	});

	test("falls back to the same language in another region", () => {
		expect(pickVoice(macVoices, "es-US")?.lang.startsWith("es")).toBe(true);
	});

	test("accepts underscore codes some platforms report", () => {
		expect(pickVoice([voice("Lekha", "hi_IN")], "hi-IN")?.name).toBe("Lekha");
	});

	test("a network voice is used when it is the only one", () => {
		expect(
			pickVoice([voice("Google हिन्दी", "hi-IN", false)], "hi-IN")?.name
		).toBe("Google हिन्दी");
	});

	test("no voice for the language means null, never an English voice", () => {
		expect(pickVoice(macVoices, "ta-IN")).toBeNull();
		expect(pickVoice([], "hi-IN")).toBeNull();
	});

	test("Filipino (fil) does not match Finnish (fi)", () => {
		expect(pickVoice([voice("Satu", "fi-FI")], "fil-PH")).toBeNull();
	});
});
