import { describe, expect, test } from "bun:test";
import {
	pickVoice,
	probeSample,
	soundsRead,
	voiceCandidates,
} from "@/lib/browser";

const DIGIT = /\d/u;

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
	voice("Eddy (Spanish (Spain))", "es-ES"),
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

	test("Apple's novelty voices come last, enhanced voices first", () => {
		const list = [
			voice("Grandma (English (US))", "en-US"),
			voice("Samantha", "en-US"),
			voice("Ava (Premium)", "en-US"),
		];
		expect(voiceCandidates(list, "en-US").map((v) => v.name)).toEqual([
			"Ava (Premium)",
			"Samantha",
			"Grandma (English (US))",
		]);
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

describe("voiceCandidates", () => {
	test("every matching voice, best first, so a broken one can be skipped", () => {
		expect(voiceCandidates(macVoices, "hi-IN").map((v) => v.name)).toEqual([
			"Lekha",
			"Google हिन्दी",
		]);
		expect(voiceCandidates(macVoices, "es-ES").map((v) => v.name)).toEqual([
			"Mónica",
			"Google español",
			"Eddy (Spanish (Spain))",
			"Paulina",
		]);
	});
});

describe("voice check", () => {
	// Measured in Chromium on macOS with the Hindi voice "Lekha", muted.
	const hindi =
		"ड्रेसिंग को साफ और सूखा रखें। 48 घंटे बाद, वॉटरप्रूफ ड्रेसिंग लगी रहने पर आप शॉवर कर सकते हैं।";

	test("the sample drops digits, which a broken voice still reads", () => {
		const sample = probeSample(hindi);
		expect(sample).not.toMatch(DIGIT);
		expect([...sample].length).toBeLessThanOrEqual(24);
	});

	test("a voice that skipped the words is rejected", () => {
		expect(soundsRead(probeSample(hindi), 0.12)).toBe(false);
		expect(soundsRead("नमस्ते", 0.12)).toBe(false);
	});

	test("a voice that really read the words passes", () => {
		// `say -v Lekha` takes about 12.6 s for the full card; 24 characters take well over a second.
		expect(soundsRead(probeSample(hindi), 1.4)).toBe(true);
	});
});
