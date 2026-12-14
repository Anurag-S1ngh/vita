import { generateText, Output } from "ai";
import { z } from "zod";
import { vitaCallOptions, vitaModel } from "@/lib/ai";

export const readingLevels = {
	simple: "about 8th-grade reading level",
	"very-simple":
		"about 5th-grade reading level, short sentences, everyday words",
} as const;

export type ReadingLevel = keyof typeof readingLevels;

const translationSchema = z.object({
	simple: z
		.string()
		.describe("The instruction rewritten in the target language"),
	backTranslation: z
		.string()
		.describe("Literal English translation of `simple`, for a nurse to verify"),
});

export type Translation = z.infer<typeof translationSchema> & { id: string };

/** A translation that failed checks; the UI shows the original text instead. */
export interface FailedTranslation {
	failed: true;
	id: string;
}

const NUMBER = /\d+(?:[.,]\d+)*/gu;
const META_TEXT = /backtranslation|rewrite|\*\*/iu;
const MAX_ATTEMPTS = 3;

const numbersIn = (text: string) =>
	(text.match(NUMBER) ?? []).map((n) => n.replace(/,(?=\d{3})/gu, ""));

/** Pure check, exported for tests: both fields filled, no model chatter, no number lost. */
export const isValidTranslation = (
	source: string,
	t: { simple: string; backTranslation: string }
) => {
	if (!(t.simple.trim() && t.backTranslation.trim())) {
		return false;
	}
	if (META_TEXT.test(t.simple)) {
		return false;
	}
	const kept = new Set(numbersIn(t.backTranslation));
	return numbersIn(source).every((n) => kept.has(n));
};

const TRANSLATE_PROMPT = `You rewrite one hospital discharge instruction for a family caregiver.
Rules:
- Write it in the target language at the requested reading level. Speak to the caregiver ("you").
- Keep every number, dose, unit, time, and limit exactly. Keep medicine names, and add the original name in brackets if you transliterate it.
- Do not add, remove, or soften any instruction. No new advice. Keep "do not" / "call" / "911" meanings intact.
- backTranslation: translate your rewrite literally back into English so a nurse can check it.`;

const translateOne = async (
	id: string,
	text: string,
	language: string,
	level: ReadingLevel,
	sessionId: string
): Promise<Translation | FailedTranslation> => {
	for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
		try {
			// biome-ignore lint/performance/noAwaitInLoops: retries must run one after another
			const { output } = await generateText({
				model: vitaModel,
				output: Output.object({ schema: translationSchema }),
				system: TRANSLATE_PROMPT,
				prompt: `Target language: ${language}\nReading level: ${readingLevels[level]}\nInstruction: ${text}`,
				// Retries need a different sample, so only the first try is greedy.
				temperature: attempt === 0 ? 0 : 0.7,
				...vitaCallOptions(sessionId),
			});
			if (isValidTranslation(text, output)) {
				return { id, ...output };
			}
		} catch {
			// Malformed JSON from the model: retry.
		}
	}
	return { id, failed: true };
};

/** One small call per item, in parallel: small outputs were reliable where one big list was not. */
export const translateItems = (
	items: { id: string; text: string }[],
	language: string,
	level: ReadingLevel,
	sessionId: string
): Promise<(Translation | FailedTranslation)[]> =>
	Promise.all(
		items.map((item) =>
			translateOne(item.id, item.text, language, level, sessionId)
		)
	);
