import { generateText } from "ai";
import { vitaCallOptions, vitaModel } from "@/lib/ai";

export const itemCategories = [
	"medication",
	"stopped_medication",
	"care",
	"warning_sign",
	"emergency_sign",
	"follow_up",
] as const;

export type ItemCategory = (typeof itemCategories)[number];

export interface DischargeItem {
	category: ItemCategory;
	id: string;
	/** 1-based line in `lines` the text was copied from. */
	sourceLine: number;
	/** Verbatim document text, never model-written. */
	sourceText: string;
}

export interface Discharge {
	items: DischargeItem[];
	lines: string[];
	phones: string[];
}

const TRANSCRIBE_PROMPT =
	"Transcribe all text in this document exactly, top to bottom, one line per line. Write each table row on one line, cells separated by ' | '. Output only the transcription.";

const LABEL_PROMPT = `You label lines of a hospital discharge document. Input lines are numbered [N].
For every line that is a patient instruction, output one line: N|category
Categories:
- medication: a medicine to take (name, dose, how often)
- stopped_medication: a medicine to stop taking
- care: diet, activity, wound care, monitoring, or how to handle a situation
- warning_sign: symptom/condition where they should call their doctor or clinic
- emergency_sign: symptom/condition where they should call 911 or go to the ER
- follow_up: appointment, test, or therapy to attend
Skip headings, names, hospital info, phone-only lines, and diagnosis.
Output only N|category lines, nothing else.`;

const LABEL_LINE = /^\[?(?<line>\d+)\]?\s*\|\s*(?<category>[a-z_]+)/u;
const PHONE = /\(?\d{3}\)?[\s.-]?\d{3}[\s.-]\d{4}/gu;
// Bullets and "1." / "2)" markers only, so a leading dose like "40 mg" survives.
const LIST_MARKER = /^(?:[-•*]|\d+[.)])\s+/u;
const SENTENCE_SPLIT = /(?<=[.!?])\s+(?=[A-Z])/u;
// A sentence that tells you what to do belongs to the sign before it, not a new sign.
const FOLLOW_ON = /^(?:do not|don't|call|go to|then|if so)\b/iu;
const SIGN_CATEGORIES: ItemCategory[] = ["warning_sign", "emergency_sign"];

const isCategory = (value: string): value is ItemCategory =>
	(itemCategories as readonly string[]).includes(value);

const splitSigns = (text: string) => {
	const parts: string[] = [];
	for (const sentence of text.split(SENTENCE_SPLIT)) {
		if (parts.length > 0 && FOLLOW_ON.test(sentence)) {
			parts[parts.length - 1] += ` ${sentence}`;
		} else {
			parts.push(sentence);
		}
	}
	return parts;
};

/** Pure: turns model labels into items. Exported for tests. */
export const buildItems = (
	lines: string[],
	labels: string
): DischargeItem[] => {
	const items: DischargeItem[] = [];
	const seen = new Set<number>();
	for (const raw of labels.split("\n")) {
		const groups = LABEL_LINE.exec(raw.trim())?.groups;
		if (!groups) {
			continue;
		}
		const lineNo = Number(groups.line);
		const { category } = groups;
		const text = lines[lineNo - 1];
		if (!(text && isCategory(category)) || seen.has(lineNo)) {
			continue;
		}
		seen.add(lineNo);
		// A line listing several signs ("Fever. Redness.") becomes one item per sign.
		const parts = SIGN_CATEGORIES.includes(category)
			? splitSigns(text)
			: [text];
		for (const part of parts) {
			items.push({
				id: `I${items.length + 1}`,
				category,
				sourceLine: lineNo,
				sourceText: part.replace(LIST_MARKER, "").trim(),
			});
		}
	}
	return items;
};

// Model only transcribes and labels; all text and phone numbers come from the
// transcription itself, so the model cannot invent instructions or numbers.
// A one-shot vision-to-JSON call was unstable (0–56 items, invented phones).
export const extractDischarge = async (
	image: Uint8Array,
	mediaType: string,
	sessionId: string
): Promise<Discharge> => {
	const options = { temperature: 0, ...vitaCallOptions(sessionId) };
	const { text } = await generateText({
		model: vitaModel,
		messages: [
			{
				role: "user",
				content: [
					{ type: "text", text: TRANSCRIBE_PROMPT },
					{ type: "file", data: image, mediaType },
				],
			},
		],
		...options,
	});
	const lines = text
		.split("\n")
		.map((line) => line.trim())
		.filter(Boolean);

	const { text: labels } = await generateText({
		model: vitaModel,
		system: LABEL_PROMPT,
		prompt: lines.map((line, i) => `[${i + 1}] ${line}`).join("\n"),
		...options,
	});

	return {
		lines,
		items: buildItems(lines, labels),
		phones: [...new Set(text.match(PHONE) ?? [])],
	};
};
