import { generateText, Output } from "ai";
import { z } from "zod";
import { vitaCallOptions, vitaModel } from "@/lib/ai";
import type { DischargeItem, ItemCategory } from "@/lib/extract";

export const verdicts = [
	"understood",
	"partial",
	"misunderstood",
	"dangerous",
] as const;

export const teachBackSchema = z.object({
	verdict: z.enum(verdicts),
	reason: z
		.string()
		.describe("One short English sentence a nurse can read, citing the gap"),
});

export type TeachBack = z.infer<typeof teachBackSchema>;

const SCORE_PROMPT = `You check whether a caregiver understood one hospital discharge instruction (teach-back).
The caregiver's answer may be in any language, mix languages, or be a speech-to-text transcript with errors.
Judge meaning, not wording. The pill bottle shows the dose, so exact mg numbers are not required unless the question asks about dose. Calling any care-team contact (doctor, nurse, nurse line, clinic) counts as calling the doctor. Verdicts:
- understood: captures the key action and its condition/limit.
- partial: right idea but misses an important detail (dose, timing, limit, when to call).
- misunderstood: wrong or irrelevant, but would not directly cause harm.
- dangerous: the caregiver would do something the instruction forbids, or not act on a warning/emergency sign. When unsure between misunderstood and dangerous, choose dangerous.
Use only the instruction text. Do not add medical advice.`;

export const scoreTeachBack = async (
	instruction: string,
	question: string,
	answer: string,
	sessionId: string
): Promise<TeachBack> => {
	let lastError: unknown;
	for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
		try {
			// biome-ignore lint/performance/noAwaitInLoops: retries must run one after another
			const { output } = await generateText({
				model: vitaModel,
				output: Output.object({ schema: teachBackSchema }),
				system: SCORE_PROMPT,
				prompt: `Instruction (source of truth): ${instruction}\nQuestion asked: ${question}\nCaregiver answer: ${answer}`,
				...vitaCallOptions(sessionId),
			});
			return output;
		} catch (error) {
			lastError = error;
		}
	}
	throw new Error("Teach-back scoring failed", { cause: lastError });
};

const MAX_ATTEMPTS = 3;
const MAX_QUESTIONS = 6;
const MAX_QUESTION_CHARS = 300;

/** Highest risk first: missing an emergency sign or a stopped medicine hurts most. */
const priority: ItemCategory[] = [
	"emergency_sign",
	"stopped_medication",
	"warning_sign",
	"medication",
	"care",
	"follow_up",
];

/**
 * Pure, exported for tests: picks up to `max` items, round-robin across
 * categories in priority order, so the check covers every kind of risk.
 */
export const pickTeachBackItems = (
	items: DischargeItem[],
	max = MAX_QUESTIONS
) => {
	const queues = priority.map((category) =>
		items.filter((i) => i.category === category)
	);
	const picked: DischargeItem[] = [];
	while (picked.length < max && queues.some((q) => q.length > 0)) {
		for (const queue of queues) {
			const next = queue.shift();
			if (next && picked.length < max) {
				picked.push(next);
			}
		}
	}
	return picked;
};

const QUESTION_PROMPT = `You write one teach-back question for a family caregiver about one hospital discharge instruction.
Rules:
- Write it in the requested language, short, at about 5th-grade reading level.
- Ask them to say in their own words what they will do (e.g. "What will you do if…?", "How will you give…?").
- Do not reveal the answer in the question.
- Output only the question. No quotes, labels, or translation.`;

const isValidQuestion = (text: string) =>
	text.length > 0 && text.length <= MAX_QUESTION_CHARS && !text.includes("**");

export const writeQuestion = async (
	instruction: string,
	language: string,
	sessionId: string
): Promise<string | null> => {
	for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
		// biome-ignore lint/performance/noAwaitInLoops: retries must run one after another
		const { text } = await generateText({
			model: vitaModel,
			system: QUESTION_PROMPT,
			prompt: `Language: ${language}\nInstruction: ${instruction}`,
			temperature: attempt === 0 ? 0 : 0.7,
			...vitaCallOptions(sessionId),
		});
		const question = text.trim();
		if (isValidQuestion(question)) {
			return question;
		}
	}
	return null;
};
