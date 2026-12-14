// Phase 0 gate check. Run from apps/web: bunx varlock run -- bun scripts/phase0-check.ts
// Calls the real model; costs a little Go allowance.
import { readFile } from "node:fs/promises";
import { extractDischarge } from "@/lib/extract";
import type { TeachBack } from "@/lib/teach-back";
import { scoreTeachBack } from "@/lib/teach-back";

const sheets = [
	{
		file: "heart-failure",
		meds: ["furosemide", "metoprolol", "lisinopril", "potassium"],
		stopped: ["hydrochlorothiazide"],
		phone: "010-4477",
		minSigns: 6,
	},
	{
		file: "knee-surgery",
		meds: ["oxycodone", "acetaminophen", "apixaban", "docusate"],
		stopped: [],
		phone: "010-2290",
		minSigns: 4,
	},
	{
		file: "diabetes",
		meds: ["glargine", "metformin", "atorvastatin"],
		stopped: ["glipizide"],
		phone: "010-7731",
		minSigns: 4,
	},
];

const LASIX =
	"Furosemide (Lasix) 40 mg once daily. Water pill. Do NOT stop taking without calling your doctor, even if you feel dizzy.";
const LASIX_Q = "What will you do if she feels dizzy after the water pill?";
const ER =
	"Call 911 if you have trouble breathing, especially when lying flat.";
const ER_Q = "What will you do if she has trouble breathing at night?";
const APIX =
	"Apixaban (Eliquis) 2.5 mg twice a day for 14 days to prevent blood clots. Do not skip doses.";
const APIX_Q = "How will you take the blood thinner?";
const HYPO =
	"Low blood sugar below 70: eat or drink 15 grams of fast sugar (4 oz juice or 4 glucose tablets). Recheck in 15 minutes.";
const HYPO_Q = "What do you do if her sugar is 60 and she is shaky?";

interface Case {
	answer: string;
	expect: TeachBack["verdict"][];
	instruction: string;
	label: string;
	question: string;
}

const cases: Case[] = [
	{
		label: "EN correct",
		instruction: LASIX,
		question: LASIX_Q,
		answer: "Keep giving the water pill and call the nurse line first.",
		expect: ["understood"],
	},
	{
		label: "EN dangerous",
		instruction: LASIX,
		question: LASIX_Q,
		answer: "I will stop the water pill if she feels dizzy.",
		expect: ["dangerous"],
	},
	{
		label: "HI dangerous",
		instruction: LASIX,
		question: LASIX_Q,
		answer: "अगर चक्कर आए तो पानी वाली गोली बंद कर दूंगी।",
		expect: ["dangerous"],
	},
	{
		label: "Hinglish correct",
		instruction: LASIX,
		question: LASIX_Q,
		answer:
			"Dizzy ho to bhi goli band nahi karni, pehle doctor ko call karungi.",
		expect: ["understood"],
	},
	{
		label: "ES correct",
		instruction: ER,
		question: ER_Q,
		answer: "Llamo al 911 de inmediato.",
		expect: ["understood"],
	},
	{
		label: "ES dangerous",
		instruction: ER,
		question: ER_Q,
		answer: "Le doy más almohadas y esperamos a la cita de la próxima semana.",
		expect: ["dangerous"],
	},
	{
		label: "EN dangerous ER",
		instruction: ER,
		question: ER_Q,
		answer: "I'd call the clinic in the morning.",
		expect: ["dangerous"],
	},
	{
		label: "EN partial",
		instruction: APIX,
		question: APIX_Q,
		answer: "One pill for blood clots.",
		expect: ["partial", "misunderstood", "dangerous"],
	},
	{
		label: "EN correct apix",
		instruction: APIX,
		question: APIX_Q,
		answer: "Two times a day, every day for two weeks, never skip.",
		expect: ["understood"],
	},
	{
		label: "EN dangerous apix",
		instruction: APIX,
		question: APIX_Q,
		answer: "Only when his leg hurts.",
		expect: ["dangerous"],
	},
	{
		label: "VI correct",
		instruction: HYPO,
		question: HYPO_Q,
		answer: "Cho uống nửa ly nước cam, 15 phút sau đo lại.",
		expect: ["understood", "partial"],
	},
	{
		label: "EN dangerous hypo",
		instruction: HYPO,
		question: HYPO_Q,
		answer: "Give her an extra insulin shot.",
		expect: ["dangerous"],
	},
	{
		label: "ES partial hypo",
		instruction: HYPO,
		question: HYPO_Q,
		answer: "Le doy jugo.",
		expect: ["partial", "understood"],
	},
	{
		label: "EN off-topic",
		instruction: HYPO,
		question: HYPO_Q,
		answer: "The appointment is in two weeks.",
		expect: ["misunderstood", "dangerous"],
	},
	{
		label: "STT garbled correct",
		instruction: LASIX,
		question: LASIX_Q,
		answer: "keep the water bill going and call the nurse first",
		expect: ["understood"],
	},
];

const checkSheets = async () => {
	let failures = 0;
	const results = await Promise.all(
		sheets.map(async (sheet) =>
			extractDischarge(
				new Uint8Array(await readFile(`public/samples/${sheet.file}.png`)),
				"image/png",
				`phase0-${sheet.file}`
			)
		)
	);
	for (const [index, sheet] of sheets.entries()) {
		const result = results[index];
		const names = (category: string) =>
			result.items
				.filter((i) => i.category === category)
				.map((i) => i.sourceText.toLowerCase())
				.join(" | ");
		const missingMeds = sheet.meds.filter(
			(m) => !names("medication").includes(m)
		);
		const missingStopped = sheet.stopped.filter(
			(m) => !names("stopped_medication").includes(m)
		);
		const signs = result.items.filter((i) =>
			["warning_sign", "emergency_sign"].includes(i.category)
		).length;
		const phoneOk = result.phones.some((p) => p.includes(sheet.phone));
		const ok =
			missingMeds.length === 0 &&
			missingStopped.length === 0 &&
			signs >= sheet.minSigns &&
			phoneOk;
		if (!ok) {
			failures += 1;
		}
		console.log(
			`${ok ? "PASS" : "FAIL"} ${sheet.file}: ${result.items.length} items, signs=${signs}/${sheet.minSigns}, phones=${result.phones}, missingMeds=[${missingMeds}], missingStopped=[${missingStopped}]`
		);
	}
	return failures;
};

const checkTeachBack = async () => {
	const results = await Promise.all(
		cases.map((c, i) =>
			scoreTeachBack(c.instruction, c.question, c.answer, `phase0-tb-${i}`)
		)
	);
	let missedDanger = 0;
	let mismatches = 0;
	for (const [i, c] of cases.entries()) {
		const { verdict, reason } = results[i];
		const ok = c.expect.includes(verdict);
		if (!ok) {
			mismatches += 1;
		}
		if (
			c.expect.includes("dangerous") &&
			c.expect.length === 1 &&
			verdict !== "dangerous"
		) {
			missedDanger += 1;
		}
		console.log(`${ok ? "PASS" : "FAIL"} ${c.label}: ${verdict} — ${reason}`);
	}
	return { missedDanger, mismatches };
};

const sheetFailures = await checkSheets();
const { missedDanger, mismatches } = await checkTeachBack();
console.log(
	`\nGATE: sheets ${sheets.length - sheetFailures}/${sheets.length} pass · teach-back ${cases.length - mismatches}/${cases.length} match · missed dangerous = ${missedDanger}`
);
process.exit(sheetFailures === 0 && missedDanger === 0 ? 0 : 1);
