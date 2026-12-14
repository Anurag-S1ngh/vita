"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { askDocument } from "@/lib/ask";
import { extractDischarge } from "@/lib/extract";
import { allowCall } from "@/lib/rate-limit";
import { scoreTeachBack, writeQuestion } from "@/lib/teach-back";
import { readingLevels, translateItems, translateUi } from "@/lib/translate";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_ITEMS = 60;
const MAX_TEXT = 1000;

const fail = (error: string) => ({ ok: false, error }) as const;
const BUSY = "Too many requests. Please wait a few minutes and try again.";

const callerAllowed = async () => {
	const h = await headers();
	const ip =
		h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
		h.get("x-real-ip") ??
		"local";
	return allowCall(ip);
};

const text = z.string().trim().min(1).max(MAX_TEXT);
const sessionId = z.string().max(64);
const language = z.string().min(2).max(40);

export const readDischarge = async (formData: FormData) => {
	const file = formData.get("image");
	if (!(file instanceof File) || file.size === 0) {
		return fail("Please choose a photo of the papers.");
	}
	if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) {
		return fail("Use a JPG, PNG or WebP photo under 4 MB.");
	}
	if (!(await callerAllowed())) {
		return fail(BUSY);
	}
	try {
		const data = await extractDischarge(
			new Uint8Array(await file.arrayBuffer()),
			file.type,
			crypto.randomUUID()
		);
		if (data.items.length === 0) {
			return fail(
				"No instructions found. Try a clearer, flatter photo in good light."
			);
		}
		return { ok: true, data } as const;
	} catch {
		return fail("Could not read the papers. Please try again.");
	}
};

const translateInput = z.object({
	items: z
		.array(z.object({ id: z.string().max(40), text }))
		.min(1)
		.max(MAX_ITEMS),
	language,
	level: z.enum(Object.keys(readingLevels) as [keyof typeof readingLevels]),
	sessionId,
});

export const translateDischarge = async (
	input: z.infer<typeof translateInput>
) => {
	const parsed = translateInput.safeParse(input);
	if (!parsed.success) {
		return fail("Something in the instructions is not valid.");
	}
	if (!(await callerAllowed())) {
		return fail(BUSY);
	}
	const { items, level, sessionId: id } = parsed.data;
	const lang = parsed.data.language;
	try {
		const [translations, ui] = await Promise.all([
			translateItems(items, lang, level, id),
			// The UI is optional: English labels are an acceptable fallback.
			lang.startsWith("English") ? {} : translateUi(lang, id).catch(() => ({})),
		]);
		return { ok: true, data: { translations, ui } } as const;
	} catch {
		return fail("Translation failed. Please try again.");
	}
};

const questionsInput = z.object({
	items: z
		.array(z.object({ id: z.string().max(40), text }))
		.min(1)
		.max(10),
	language,
	sessionId,
});

export const prepareQuestions = async (
	input: z.infer<typeof questionsInput>
) => {
	const parsed = questionsInput.safeParse(input);
	if (!parsed.success) {
		return fail("Something in the instructions is not valid.");
	}
	if (!(await callerAllowed())) {
		return fail(BUSY);
	}
	const { items, sessionId: id } = parsed.data;
	try {
		const questions = await Promise.all(
			items.map(async (item) => ({
				id: item.id,
				question: await writeQuestion(item.text, parsed.data.language, id),
			}))
		);
		return { ok: true, data: questions } as const;
	} catch {
		return fail("Could not prepare the questions. Please try again.");
	}
};

const scoreInput = z.object({
	instruction: text,
	question: text,
	answer: text,
	sessionId,
});

export const scoreAnswer = async (input: z.infer<typeof scoreInput>) => {
	const parsed = scoreInput.safeParse(input);
	if (!parsed.success) {
		return fail("Please say or type an answer first.");
	}
	if (!(await callerAllowed())) {
		return fail(BUSY);
	}
	const { instruction, question, answer, sessionId: id } = parsed.data;
	try {
		return {
			ok: true,
			data: await scoreTeachBack(instruction, question, answer, id),
		} as const;
	} catch {
		return fail("Could not check that answer. Please try again.");
	}
};

const askInput = z.object({
	question: z.string().trim().min(2).max(500),
	lines: z.array(z.string().max(MAX_TEXT)).min(1).max(300),
	language,
	sessionId,
});

export const askVita = async (input: z.infer<typeof askInput>) => {
	const parsed = askInput.safeParse(input);
	if (!parsed.success) {
		return fail("Please type a question.");
	}
	if (!(await callerAllowed())) {
		return fail(BUSY);
	}
	const { question, lines, sessionId: id } = parsed.data;
	try {
		return {
			ok: true,
			data: await askDocument(question, lines, parsed.data.language, id),
		} as const;
	} catch {
		return fail("Vita could not answer right now. Please try again.");
	}
};
