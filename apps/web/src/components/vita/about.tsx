const steps = [
	[
		"Read",
		"Photograph the discharge papers. Vita copies every line and sorts it: medicines, warning signs, emergencies, appointments. You check and fix it.",
	],
	[
		"Explain",
		"Each instruction is rewritten in simple words in your language and read aloud. Every card shows an English back-translation and the original line, so anyone can verify it.",
	],
	[
		"Check",
		"Vita asks a few questions and you answer in your own words, by voice. Dangerous misunderstandings are flagged right away, with the correct instruction and the care-team number.",
	],
	[
		"Ask & keep",
		"Ask questions later. Vita answers only from your papers and cites the line, or tells you to call. Print a fridge card in your language.",
	],
];

const safeguards = [
	"Never adds medical advice. Every answer and instruction traces back to a line in your papers.",
	"Doses and numbers are checked: a translation that changes or drops a number is rejected.",
	"Questions your papers don't answer are refused, with your care team's phone number instead.",
	"Teach-back results are summarised in English for the nurse, including any dangerous answer.",
	"No account, no database. Results stay on your device; one tap deletes everything.",
];

export const About = () => (
	<div className="flex flex-col gap-8 border-t pt-8">
		<section className="flex flex-col gap-3">
			<h2 className="text-xl font-semibold">Why Vita</h2>
			<p className="text-muted-foreground">
				Families often leave hospital with pages of medical English, nod at the
				nurse, and get it wrong at home — stopping a water pill because of
				dizziness, or waiting out trouble breathing. Nurses already use
				"teach-back" to catch this; Vita brings it home, in any language.
			</p>
		</section>
		<section className="flex flex-col gap-3">
			<h2 className="text-xl font-semibold">How it works</h2>
			<ol className="grid gap-3 sm:grid-cols-2">
				{steps.map(([title, body], n) => (
					<li className="flex flex-col gap-1 border p-3" key={title}>
						<span className="font-medium">
							{n + 1}. {title}
						</span>
						<span className="text-muted-foreground text-sm">{body}</span>
					</li>
				))}
			</ol>
		</section>
		<section className="flex flex-col gap-3">
			<h2 className="text-xl font-semibold">Built to be safe</h2>
			<ul className="text-muted-foreground flex list-disc flex-col gap-1 pl-5 text-sm">
				{safeguards.map((line) => (
					<li key={line}>{line}</li>
				))}
			</ul>
		</section>
	</div>
);
