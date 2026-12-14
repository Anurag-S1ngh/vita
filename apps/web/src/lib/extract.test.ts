import { expect, test } from "bun:test";
import { buildItems } from "@/lib/extract";

const lines = [
	"Discharge Instructions",
	"- Furosemide 40 mg once daily",
	"Fever over 101°F. Redness at the incision.",
	"Call 911 for chest pain.",
	"40 mg tablet | once daily",
	"2) Metformin 1000 mg",
	"You feel dizzy. Do not stop your water pill — call first.",
];

test("keeps verbatim text, splits sign lines, ignores junk", () => {
	const labels = [
		"2|medication",
		"3|warning_sign",
		"4|emergency_sign",
		"5|medication",
		"6|medication",
		"7|warning_sign",
		"2|medication", // duplicate
		"9|care", // line does not exist
		"1|heading", // unknown category
		"here you go:", // chatter
	].join("\n");

	expect(buildItems(lines, labels)).toEqual([
		{
			id: "I1",
			category: "medication",
			sourceLine: 2,
			sourceText: "Furosemide 40 mg once daily",
		},
		{
			id: "I2",
			category: "warning_sign",
			sourceLine: 3,
			sourceText: "Fever over 101°F.",
		},
		{
			id: "I3",
			category: "warning_sign",
			sourceLine: 3,
			sourceText: "Redness at the incision.",
		},
		{
			id: "I4",
			category: "emergency_sign",
			sourceLine: 4,
			sourceText: "Call 911 for chest pain.",
		},
		{
			id: "I5",
			category: "medication",
			sourceLine: 5,
			sourceText: "40 mg tablet | once daily",
		},
		{
			id: "I6",
			category: "medication",
			sourceLine: 6,
			sourceText: "Metformin 1000 mg",
		},
		{
			id: "I7",
			category: "warning_sign",
			sourceLine: 7,
			sourceText: "You feel dizzy. Do not stop your water pill — call first.",
		},
	]);
});
