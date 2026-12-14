"use client";

import { buttonVariants } from "@vita/ui/components/button";
import { cn } from "@vita/ui/lib/utils";
import {
	ArrowUpRight,
	CornerDownRight,
	OctagonAlert,
	Phone,
	Quote,
	Volume2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Tag } from "@/components/vita/ui";

const REPO_URL = "https://github.com/Anurag-S1ngh/vita";

/** Section anchors, also used as the start page's header links. */
export const aboutSections = [
	{ id: "why-vita", title: "Why Vita" },
	{ id: "how-it-works", title: "How it works" },
	{ id: "built-to-be-safe", title: "Safety" },
	{ id: "faq", title: "FAQ" },
] as const;

const container = "mx-auto w-full max-w-[1120px] px-4 sm:px-8";
const section = "scroll-mt-20 py-24 sm:py-32";

/** Fades content up once it scrolls into view; static without JS support or with reduced motion. */
const Reveal = ({
	children,
	className = "",
}: {
	children: React.ReactNode;
	className?: string;
}) => {
	const ref = useRef<HTMLDivElement>(null);
	const [shown, setShown] = useState(false);

	useEffect(() => {
		const node = ref.current;
		if (!node || typeof IntersectionObserver === "undefined") {
			setShown(true);
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					setShown(true);
					observer.disconnect();
				}
			},
			{ rootMargin: "0px 0px -8% 0px" }
		);
		observer.observe(node);
		return () => observer.disconnect();
	}, []);

	return (
		<div
			className={`${shown ? "animate-rise" : "motion-safe:opacity-0"} ${className}`}
			ref={ref}
		>
			{children}
		</div>
	);
};

/** Centred tag, two-tone heading and lead line. */
const SectionHead = ({
	tag,
	id,
	title,
	lead,
}: {
	id: string;
	lead: string;
	tag: string;
	title: React.ReactNode;
}) => (
	<Reveal className="mx-auto flex max-w-[44rem] flex-col items-center gap-5 text-center">
		<Tag>{tag}</Tag>
		<h2 className="type-display" id={id}>
			{title}
		</h2>
		<p className="type-lead max-w-[30rem]">{lead}</p>
	</Reveal>
);

/* ---------- Why Vita ---------- */

/** Measured on small synthetic test sets; see the README. */
const stats = [
	{ figure: "15/15", label: "Water-pill mistakes flagged as dangerous" },
	{ figure: "10/10", label: "Off-the-page questions refused" },
	{ figure: "18/18", label: "Phone photos read with exact doses" },
];

const WhyVita = () => (
	<section aria-labelledby="why-vita-title" className={section} id="why-vita">
		<div className={`${container} flex flex-col gap-12`}>
			<Reveal className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
				<div className="flex flex-col gap-5">
					<Tag>Why Vita</Tag>
					<h2 className="type-display" id="why-vita-title">
						Families nod at the nurse,{" "}
						<span className="text-taupe">then get it wrong at home.</span>
					</h2>
				</div>
				<div className="text-taupe flex max-w-[27rem] flex-col gap-4">
					<p>
						Discharge papers are pages of medical English handed over on the
						hardest day. People stop a water pill because of dizziness, or wait
						out trouble breathing until morning.
					</p>
					<p>
						Nurses already use teach-back to catch this: “tell me in your own
						words.” Vita brings it home, in the language your family speaks.
					</p>
				</div>
			</Reveal>

			<Reveal>
				<div className="grain glow-ocean rounded-3xl px-4 py-14 sm:px-12 sm:py-24">
					<dl className="grid gap-3 sm:grid-cols-3 sm:gap-4">
						{stats.map((stat) => (
							<div
								className="glass flex flex-col-reverse items-center gap-1 rounded-2xl px-4 py-8 text-center text-white sm:py-10"
								key={stat.figure}
							>
								<dt className="text-[0.9375rem] text-white/90">{stat.label}</dt>
								<dd className="type-figure text-white">{stat.figure}</dd>
							</div>
						))}
					</dl>
					<p className="mt-6 text-center text-sm text-white/75">
						Small synthetic test sets, not a clinical validation.
					</p>
				</div>
			</Reveal>

			<Reveal>
				<div className="bg-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
					<div className="flex flex-col gap-1">
						<p className="flex flex-wrap items-center gap-2">
							<span className="type-title">See it with a made-up patient</span>
							<Tag className="bg-background px-2 py-0.5 text-xs">
								No account needed
							</Tag>
						</p>
						<p className="text-taupe text-sm">
							Three synthetic discharge sheets are ready to try: heart failure,
							knee surgery and diabetes.
						</p>
					</div>
					<a className={buttonVariants()} href="#start">
						Try a sample
					</a>
				</div>
			</Reveal>
		</div>
	</section>
);

/* ---------- Example ---------- */

const Example = () => (
	<section
		aria-labelledby="example-title"
		className={`${section} pt-0 sm:pt-0`}
	>
		<div className={`${container} flex flex-col gap-14`}>
			<SectionHead
				id="example-title"
				lead="Teach-back hears what the family will actually do, and stops a dangerous plan on the spot."
				tag="Teach-back"
				title={
					<>
						Catch the mistake{" "}
						<span className="text-taupe">before it happens</span> at home.
					</>
				}
			/>
			<Reveal className="grid gap-4 lg:grid-cols-[1fr_1.9fr]">
				<figure className="bg-card flex flex-col justify-between gap-8 rounded-2xl p-6 sm:p-8">
					<div className="flex flex-col gap-4">
						<Quote aria-hidden className="text-taupe/60 size-7 fill-current" />
						<blockquote className="type-quote">
							“If she feels dizzy,{" "}
							<span className="text-heading font-normal">
								I’ll stop the water pill
							</span>{" "}
							until she’s better. The pills seem to make her worse.”
						</blockquote>
					</div>
					<figcaption className="flex flex-col gap-0.5 text-sm">
						<span className="text-heading font-medium">
							A typical caregiver answer
						</span>
						<span className="text-taupe">Heart-failure sample sheet</span>
					</figcaption>
				</figure>

				<div className="grain glow-ember flex min-h-[22rem] items-center justify-center rounded-2xl p-5 sm:p-10">
					<div className="glass flex w-full max-w-md flex-col gap-4 rounded-2xl bg-[rgb(40_14_4/0.28)] p-5 text-white sm:p-6">
						<p className="flex items-center gap-2 text-lg font-medium">
							<OctagonAlert aria-hidden className="size-5" />
							Stop — this could be dangerous.
						</p>
						<div className="flex items-start gap-3 rounded-xl bg-white/15 p-4">
							<p className="flex-1 text-[0.9375rem] leading-relaxed">
								Furosemide 40 mg every morning. Do not stop it, even if she
								feels dizzy. Call the doctor.
							</p>
							<Volume2 aria-hidden className="mt-0.5 size-5 shrink-0" />
						</div>
						<span className="text-heading flex h-11 items-center justify-center gap-2 rounded-lg bg-white text-[0.9375rem] font-medium">
							<Phone aria-hidden className="size-4" />
							Call the care team
						</span>
					</div>
				</div>
			</Reveal>
		</div>
	</section>
);

/* ---------- How it works ---------- */

const steps = [
	{
		name: "Read",
		title: "Photo in, every line sorted",
		body: "Vita copies every line of the papers and sorts it into medicines, stopped medicines, warning signs, emergencies, home care and appointments. You check it and fix anything it missed.",
		glow: "glow-sunrise",
		demo: (
			<div className="flex flex-col gap-2 text-sm">
				<span className="text-white/80">Line 4 · Medicines to take</span>
				<span className="font-medium">
					Furosemide (Lasix) 40 mg once daily in the morning
				</span>
				<span className="mt-2 text-white/80">Line 5 · Medicines to STOP</span>
				<span className="font-medium">Ibuprofen (Advil, Motrin)</span>
			</div>
		),
	},
	{
		name: "Explain",
		title: "Simple words, read out loud",
		body: "Each instruction is rewritten at a 5th-grade level in one of 25 languages and read aloud. Every card keeps an English back-translation and the original line, so anyone can verify it.",
		glow: "glow-forest",
		demo: (
			<div className="flex flex-col gap-3 text-sm" lang="hi">
				<span className="flex items-center gap-2 text-white/80">
					<Volume2 aria-hidden className="size-4" /> हिन्दी
				</span>
				<span className="text-base font-medium">
					हर सुबह फ्यूरोसेमाइड 40 mg की एक गोली दें।
				</span>
				<span className="text-white/80" lang="en">
					In English: Give one 40 mg furosemide pill every morning.
				</span>
			</div>
		),
	},
	{
		name: "Check",
		title: "Teach-back, by voice",
		body: "Vita asks up to six questions, highest risk first, and the caregiver answers in their own words. A dangerous answer brings up the correct instruction and the care-team number straight away.",
		glow: "glow-ember",
		demo: (
			<div className="flex flex-col gap-3 text-sm">
				<span className="text-white/80">Question 1 of 6</span>
				<span className="font-serif text-2xl leading-tight tracking-[-0.04em]">
					What will you do if she has chest pain?
				</span>
				<span className="w-fit rounded-full bg-white/25 px-3 py-1">
					Understood ✓
				</span>
			</div>
		),
	},
	{
		name: "Ask & keep",
		title: "Answers only from your papers",
		body: "Ask questions after you get home. Vita answers only from the papers and cites the line, or tells you to call. Print a fridge card in your language.",
		glow: "glow-dusk",
		demo: (
			<div className="flex flex-col gap-3 text-sm">
				<span className="w-fit self-end rounded-xl bg-white/25 px-3 py-2">
					Can she take Advil?
				</span>
				<span className="font-medium">
					No. Your papers say to stop ibuprofen (Advil, Motrin).
				</span>
				<span className="text-white/80">From your papers · line 5</span>
			</div>
		),
	},
];

const HowItWorks = () => {
	const [active, setActive] = useState(0);
	const step = steps[active];

	return (
		<section
			aria-labelledby="how-it-works-title"
			className={section}
			id="how-it-works"
		>
			<div className={`${container} flex flex-col gap-14`}>
				<SectionHead
					id="how-it-works-title"
					lead="Four steps, from a photo of the papers to a card on the fridge."
					tag="How it works"
					title={
						<>
							How <span className="text-taupe">Vita</span> helps you.
						</>
					}
				/>
				<Reveal className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-16">
					<div
						aria-label="Steps"
						className="flex flex-col gap-1"
						role="tablist"
					>
						{steps.map((item, n) => (
							<button
								aria-controls="step-panel"
								aria-selected={n === active}
								className={cn(
									"type-step flex cursor-pointer items-start gap-2 rounded-2xl px-5 py-4 text-left transition-colors duration-300 sm:px-8 sm:py-5",
									n === active
										? "bg-card text-heading"
										: "text-taupe hover:text-heading"
								)}
								id={`step-tab-${n}`}
								key={item.name}
								onClick={() => setActive(n)}
								role="tab"
								type="button"
							>
								{item.name}
								<sup className="font-sans text-base tracking-[-0.04em]">
									0{n + 1}
								</sup>
							</button>
						))}
					</div>
					<div
						aria-labelledby={`step-tab-${active}`}
						className="flex flex-col gap-5"
						id="step-panel"
						role="tabpanel"
					>
						<div
							className={cn(
								"grain flex aspect-[4/3] items-center justify-center rounded-3xl p-6 sm:p-10",
								step.glow
							)}
							key={step.name}
						>
							<div className="glass animate-rise w-full max-w-sm rounded-2xl bg-[rgb(20_12_6/0.3)] p-5 text-white sm:p-6">
								{step.demo}
							</div>
						</div>
						<div className="flex max-w-[30rem] flex-col gap-2">
							<h3 className="type-title">{step.title}</h3>
							<p className="text-taupe">{step.body}</p>
						</div>
						<a
							className="text-heading flex w-fit items-center gap-2 rounded-sm font-medium"
							href="#start"
						>
							<CornerDownRight aria-hidden className="size-4" />
							Start with a photo
						</a>
					</div>
				</Reveal>
			</div>
		</section>
	);
};

/* ---------- Safety ---------- */

const safeguards = [
	{
		label: "Grounded",
		title: "Every line traces back to your papers",
	},
	{ label: "Numbers", title: "Doses and 911 checked in every translation" },
	{ label: "Refusal", title: "Off-the-page questions get a phone number" },
	{ label: "Review", title: "You check what Vita read before anything else" },
	{ label: "Nurse", title: "An English summary of every answer" },
	{ label: "Privacy", title: "No account, no database, one-tap delete" },
];

const Safety = () => (
	<section
		aria-labelledby="built-to-be-safe-title"
		className={section}
		id="built-to-be-safe"
	>
		<div
			className={`${container} grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16`}
		>
			<Reveal className="flex flex-col gap-6">
				<Tag>Built to be safe</Tag>
				<h2 className="type-display" id="built-to-be-safe-title">
					The model does the fuzzy work.{" "}
					<span className="text-taupe">Code does the checking.</span>
				</h2>
				<p className="text-taupe max-w-[30rem]">
					Vita never adds medical advice. A translation that drops a number is
					rejected, an answer that cites no line is thrown away, and anything
					unsure falls back to the original English.
				</p>
				<div className="flex flex-wrap gap-3">
					<a className={buttonVariants({ size: "lg" })} href="#start">
						Get started
					</a>
					<a
						className={buttonVariants({ size: "lg", variant: "secondary" })}
						href={`${REPO_URL}#responsible-ai`}
						rel="noopener noreferrer"
						target="_blank"
					>
						How it's checked
						<ArrowUpRight aria-hidden />
					</a>
				</div>
			</Reveal>
			<Reveal>
				<ul className="grid gap-3 sm:grid-cols-2">
					{safeguards.map((item) => (
						<li
							className="bg-card flex min-h-32 flex-col gap-1.5 rounded-2xl p-5"
							key={item.label}
						>
							<span className="text-taupe text-sm">{item.label}</span>
							<span className="text-heading text-lg leading-snug font-medium tracking-[-0.04em]">
								{item.title}
							</span>
						</li>
					))}
				</ul>
			</Reveal>
		</div>
	</section>
);

/* ---------- Difference ---------- */

const Difference = () => (
	<section
		aria-labelledby="difference-title"
		className={`${section} pt-0 sm:pt-0`}
	>
		<div className={`${container} flex flex-col gap-14`}>
			<SectionHead
				id="difference-title"
				lead="The same instructions, turned from a sheet you read once into a conversation you can come back to."
				tag="Why it matters"
				title={
					<>
						What makes <span className="text-taupe">Vita</span> different
					</>
				}
			/>
			<Reveal className="grid gap-4 md:grid-cols-2">
				{[
					{
						name: "A sheet of paper",
						glow: "glow-night",
						chips: [
							"Medical English",
							"Read once",
							"No check",
							"No one to ask",
						],
						body: "Handed over at discharge, skimmed in the car, misread at home — and nobody finds out until something goes wrong.",
					},
					{
						name: "Vita",
						glow: "glow-ember",
						chips: [
							"Your language",
							"Read aloud",
							"Teach-back",
							"Cited answers",
						],
						body: "Simple words in your language, heard out loud, checked in your own words, and still there when a question comes up at 2 a.m.",
					},
				].map((card) => (
					<div
						className={cn(
							"grain flex min-h-[26rem] flex-col justify-between gap-8 rounded-3xl p-5 text-white sm:p-7",
							card.glow
						)}
						key={card.name}
					>
						<ul className="flex flex-wrap gap-2">
							{card.chips.map((chip) => (
								<li
									className="glass rounded-md bg-white/15 px-3 py-1.5 text-sm font-medium"
									key={chip}
								>
									{chip}
								</li>
							))}
						</ul>
						<h3 className="text-center font-serif text-5xl tracking-[-0.06em] text-white">
							{card.name}
						</h3>
						<p className="mx-auto max-w-[26rem] text-center text-white/90">
							{card.body}
						</p>
					</div>
				))}
			</Reveal>
		</div>
	</section>
);

/* ---------- FAQ ---------- */

const faqs = [
	{
		q: "Is Vita medical advice?",
		a: "No. Vita is a communication aid. It only rewrites and explains what is already in your discharge papers, and tells you to call your care team for anything the papers don't cover. In an emergency, call 911.",
	},
	{
		q: "Which languages does it support?",
		a: "25, including Spanish, Hindi, Chinese, Vietnamese, Arabic, Tagalog, Haitian Creole and Somali. Reading aloud uses your device's own voices, so it works best where your phone has a voice for that language.",
	},
	{
		q: "What happens to my photo?",
		a: "The photo is sent to an AI model to be read and is not stored by Vita. The results live only in this browser, and “Delete everything” wipes them. There is no account and no database.",
	},
	{
		q: "What if Vita reads something wrong?",
		a: "You review every line before anything is explained, and each card shows the original line and an English back-translation. If a translation changes a number, Vita shows the original English instead.",
	},
	{
		q: "Who is the nurse summary for?",
		a: "For the nurse or care team. It lists every teach-back answer and verdict in English, including dangerous first answers that were later corrected, so they can review them with the family.",
	},
];

const Faq = () => (
	<section
		aria-labelledby="faq-title"
		className={`${section} bg-band`}
		id="faq"
	>
		<div className={`${container} flex flex-col gap-12`}>
			<SectionHead
				id="faq-title"
				lead="Still unsure? Try a sample first — nothing you do with it is saved anywhere but this device."
				tag="FAQ"
				title={
					<>
						Your questions <span className="text-taupe">answered.</span>
					</>
				}
			/>
			<Reveal className="mx-auto flex w-full max-w-[50rem] flex-col gap-3">
				{faqs.map((item) => (
					<details className="vita-faq bg-card group rounded-2xl" key={item.q}>
						<summary className="text-heading px-5 py-5 text-lg font-medium tracking-[-0.04em] sm:px-6 sm:py-6">
							{item.q}
						</summary>
						<p className="text-taupe -mt-2 max-w-[40rem] px-5 pb-6 sm:px-6">
							{item.a}
						</p>
					</details>
				))}
			</Reveal>
		</div>
	</section>
);

export const About = () => (
	<>
		<WhyVita />
		<Example />
		<HowItWorks />
		<Safety />
		<Difference />
		<Faq />
	</>
);
