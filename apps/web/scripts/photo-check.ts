// Extraction on phone-photo-like images (tilt, perspective, shadow, blur, noise, JPEG).
// Usage from apps/web: bunx varlock run -- bun scripts/photo-check.ts <dir with *-mild.jpg / *-hard.jpg>
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { extractDischarge } from "@/lib/extract";

const expected: Record<
	string,
	{
		meds: string[];
		doses: string[];
		stopped: string[];
		phone: string;
		minSigns: number;
	}
> = {
	"heart-failure": {
		meds: ["furosemide", "metoprolol", "lisinopril", "potassium"],
		doses: ["40 mg", "25 mg", "10 mg", "20 meq"],
		stopped: ["hydrochlorothiazide"],
		phone: "010-4477",
		minSigns: 6,
	},
	"knee-surgery": {
		meds: ["oxycodone", "acetaminophen", "apixaban", "docusate"],
		doses: ["5 mg", "500 mg", "2.5 mg", "100 mg", "3,000 mg"],
		stopped: [],
		phone: "010-2290",
		minSigns: 4,
	},
	diabetes: {
		meds: ["glargine", "metformin", "atorvastatin"],
		doses: ["18 units", "1000 mg", "20 mg"],
		stopped: ["glipizide"],
		phone: "010-7731",
		minSigns: 4,
	},
};
const RUNS = 3;
const VARIANT_SUFFIX = /-(?:mild|hard)\.jpg$/u;

const [, , dir] = process.argv;
if (!dir) {
	throw new Error("Pass the folder of photos");
}
const files = (await readdir(dir)).filter((f) => f.endsWith(".jpg")).sort();

const runs = await Promise.all(
	files.flatMap((file) =>
		Array.from({ length: RUNS }, async (_, run) => {
			const sheet = file.replace(VARIANT_SUFFIX, "");
			const want = expected[sheet];
			const result = await extractDischarge(
				new Uint8Array(await readFile(join(dir, file))),
				"image/jpeg",
				`photo-${file}-${run}`
			);
			const text = (category: string) =>
				result.items
					.filter((i) => i.category === category)
					.map((i) => i.sourceText.toLowerCase())
					.join(" | ");
			const meds = text("medication");
			const problems = [
				...want.meds
					.filter((m) => !meds.includes(m))
					.map((m) => `missing med ${m}`),
				...want.doses
					.filter((d) => !meds.includes(d))
					.map((d) => `missing dose ${d}`),
				...want.stopped
					.filter((m) => !text("stopped_medication").includes(m))
					.map((m) => `missing stopped ${m}`),
			];
			const signs = result.items.filter((i) =>
				i.category.endsWith("_sign")
			).length;
			if (signs < want.minSigns) {
				problems.push(`signs ${signs}/${want.minSigns}`);
			}
			if (!result.phones.some((p) => p.includes(want.phone))) {
				problems.push(`phone ${result.phones.join(",") || "none"}`);
			}
			return { file, run, items: result.items.length, problems };
		})
	)
);

for (const r of runs) {
	console.log(
		`${r.problems.length === 0 ? "PASS" : "FAIL"} ${r.file} #${r.run}: ${r.items} items ${r.problems.join("; ")}`
	);
}
const passed = runs.filter((r) => r.problems.length === 0).length;
console.log(`\nPHOTOS: ${passed}/${runs.length} runs fully correct`);
process.exit(passed === runs.length ? 0 : 1);
