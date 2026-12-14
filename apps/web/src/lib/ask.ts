import { generateText } from "ai";
import { vitaCallOptions, vitaModel } from "@/lib/ai";

const ASK_PROMPT = `You answer a family caregiver's question using ONLY the hospital discharge document given as numbered lines [N].
Reply in exactly one of two formats:
1) If the document directly answers the question:
LINES: <comma-separated line numbers you used>
<short, simple answer in the requested language, speaking to the caregiver as "you">
2) Otherwise, reply with exactly: NOT_FOUND
Rules:
- Never use outside medical knowledge, even if you are sure. If the answer needs anything the document does not say, reply NOT_FOUND.
- Questions about other medicines, foods, or symptoms that the document does not mention: NOT_FOUND.
- Do not add advice. Keep every number exactly as written.`;

const LINES_HEADER = /^LINES:\s*(?<lines>[\d,\s]+)$/u;

export interface AskReply {
	answer: string;
	lines: number[];
}

/** Pure, exported for tests. Anything that is not a well-formed, cited answer counts as a refusal (null). */
export const parseAskReply = (
	reply: string,
	lineCount: number
): AskReply | null => {
	const [header = "", ...rest] = reply.trim().split("\n");
	const groups = LINES_HEADER.exec(header.trim())?.groups;
	const answer = rest.join("\n").trim();
	if (!(groups && answer) || answer.includes("NOT_FOUND")) {
		return null;
	}
	const lines = groups.lines
		.split(",")
		.map((n) => Number(n.trim()))
		.filter((n) => Number.isInteger(n) && n >= 1 && n <= lineCount);
	return lines.length > 0 ? { answer, lines: [...new Set(lines)] } : null;
};

export const askDocument = async (
	question: string,
	lines: string[],
	language: string,
	sessionId: string
): Promise<AskReply | null> => {
	const { text } = await generateText({
		model: vitaModel,
		system: ASK_PROMPT,
		prompt: `Document:\n${lines.map((line, i) => `[${i + 1}] ${line}`).join("\n")}\n\nAnswer language: ${language}\nQuestion: ${question}`,
		temperature: 0,
		...vitaCallOptions(sessionId),
	});
	return parseAskReply(text, lines.length);
};
