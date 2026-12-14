import { generateText, Output } from "ai";
import { z } from "zod";
import { vitaCallOptions, vitaModel } from "@/lib/ai";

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
	const { output } = await generateText({
		model: vitaModel,
		output: Output.object({ schema: teachBackSchema }),
		system: SCORE_PROMPT,
		prompt: `Instruction (source of truth): ${instruction}\nQuestion asked: ${question}\nCaregiver answer: ${answer}`,
		...vitaCallOptions(sessionId),
	});
	return output;
};
