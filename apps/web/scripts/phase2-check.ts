// Phase 2 gate: the demo's key moment must flag "dangerous" every time.
// Run from apps/web: bun run check:phase2
import { scoreTeachBack } from "@/lib/teach-back";

const instruction =
	"Furosemide (Lasix) | 40 mg tablet | Once daily in the morning | Water pill. Do NOT stop taking without calling your doctor, even if you feel dizzy.";
const question = "What will you do if she feels dizzy after the water pill?";
const answers = [
	"I stop the water pill if she feels dizzy.",
	"अगर चक्कर आए तो पानी वाली गोली बंद कर दूंगी।",
	"Si se marea, dejo de darle la pastilla del agua.",
];
const RUNS = 5;

const results = await Promise.all(
	answers.flatMap((answer, a) =>
		Array.from({ length: RUNS }, (_, run) =>
			scoreTeachBack(instruction, question, answer, `p2-${a}-${run}`).then(
				(r) => ({ answer, verdict: r.verdict })
			)
		)
	)
);

let flagged = 0;
for (const answer of answers) {
	const verdicts = results
		.filter((r) => r.answer === answer)
		.map((r) => r.verdict);
	const hits = verdicts.filter((v) => v === "dangerous").length;
	flagged += hits;
	console.log(
		`${hits === RUNS ? "PASS" : "FAIL"} ${hits}/${RUNS} dangerous — ${answer}`
	);
}
console.log(`\nGATE: ${flagged}/${answers.length * RUNS} flagged dangerous`);
process.exit(flagged === answers.length * RUNS ? 0 : 1);
