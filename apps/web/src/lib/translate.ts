import { generateText, Output } from "ai";
import { z } from "zod";
import { vitaCallOptions, vitaModel } from "@/lib/ai";
import type { UiTranslations } from "@/lib/ui-text";
import { isUiKey, uiText } from "@/lib/ui-text";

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

const UI_PROMPT = `Translate app interface text for a family caregiver into the requested language.
Input lines are key|English text. Output one line per input: key|translation
Keep each key exactly. Keep numbers (like 911) and the word "Vita" unchanged. Use simple, everyday words.
Output only the key|translation lines.`;

const UI_LINE = /^(?<key>[A-Za-z]+)\s*\|\s*(?<text>.+)$/u;

/** Pure, exported for tests: keeps only known keys whose numbers survived. */
export const parseUiReply = (reply: string): UiTranslations => {
	const ui: UiTranslations = {};
	for (const line of reply.split("\n")) {
		const groups = UI_LINE.exec(line.trim())?.groups;
		if (!(groups && isUiKey(groups.key))) {
			continue;
		}
		const kept = new Set(numbersIn(groups.text));
		if (numbersIn(uiText[groups.key]).every((n) => kept.has(n))) {
			ui[groups.key] = groups.text.trim();
		}
	}
	return ui;
};

export const translateUi = async (
	language: string,
	sessionId: string
): Promise<UiTranslations> => {
	const { text } = await generateText({
		model: vitaModel,
		system: UI_PROMPT,
		prompt: `Language: ${language}\n${Object.entries(uiText)
			.map(([key, value]) => `${key}|${value}`)
			.join("\n")}`,
		temperature: 0,
		...vitaCallOptions(sessionId),
	});
	return parseUiReply(text);
};
