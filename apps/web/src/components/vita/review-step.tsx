"use client";

import { Button } from "@vita/ui/components/button";
import { Label } from "@vita/ui/components/label";
import { Textarea } from "@vita/ui/components/textarea";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import type { translateDischarge } from "@/app/actions";
import {
	groupItems,
	sectionId,
	sections,
	withAction,
} from "@/components/vita/sections";
import {
	CategoryHeading,
	ErrorNotice,
	PageIntro,
	Pending,
} from "@/components/vita/ui";
import { callApi, connectionLost } from "@/lib/browser";
import type { Discharge, ItemCategory } from "@/lib/extract";
import type { VitaSession } from "@/lib/session";
import { languages } from "@/lib/session";
import type { ReadingLevel } from "@/lib/translate";

const TRANSLATE_TIMEOUT_MS = 75_000;

interface ReviewStepProps {
	onChange: (patch: Partial<VitaSession>) => void;
	onTranslated: (
		translations: VitaSession["translations"],
		ui: VitaSession["ui"]
	) => void;
	session: VitaSession;
}

export const ReviewStep = ({
	session,
	onChange,
	onTranslated,
}: ReviewStepProps) => {
	const [error, setError] = useState<string | null>(null);
	const [pending, startTransition] = useTransition();
	// Review only happens after a successful read, so discharge is set.
	const discharge = session.discharge as Discharge;
	const usedLines = new Set(discharge.items.map((item) => item.sourceLine));

	const setItems = (items: Discharge["items"]) =>
		onChange({
			discharge: { ...discharge, items },
			translations: [],
			questions: [],
			results: [],
		});

	const editItem = (id: string, sourceText: string) =>
		setItems(
			discharge.items.map((item) =>
				item.id === id ? { ...item, sourceText } : item
			)
		);

	const setCategory = (id: string, category: ItemCategory) =>
		setItems(
			discharge.items.map((item) =>
				item.id === id ? { ...item, category } : item
			)
		);

	const removeItem = (id: string) =>
		setItems(discharge.items.filter((item) => item.id !== id));

	const addLine = (lineIndex: number) =>
		setItems([
			...discharge.items,
			{
				id: `U${Date.now()}`,
				category: "care",
				sourceLine: lineIndex + 1,
				sourceText: discharge.lines[lineIndex],
			},
		]);

	const translate = () =>
		startTransition(async () => {
			setError(null);
			const result = await callApi<
				Awaited<ReturnType<typeof translateDischarge>>
			>(
				"translate",
				{
					items: [
						...discharge.items
							.filter((item) => item.sourceText.trim())
							.map((item) => ({ id: item.id, text: withAction(item) })),
						...sections.map((section) => ({
							id: sectionId(section.category),
							text: section.title,
						})),
					],
					language: session.language,
					level: session.level,
					sessionId: session.id,
				},
				// Usually 20–50s. A dropped request never settles, so retry well before 2 minutes.
				TRANSLATE_TIMEOUT_MS
			).catch(() => connectionLost);
			if (result.ok) {
				onTranslated(result.data.translations, result.data.ui);
			} else {
				setError(result.error);
			}
		});

	if (pending) {
		return (
			<Pending
				hint="This can take up to a minute."
				title={`Writing it in ${session.language}…`}
			/>
		);
	}

	return (
		<div className="flex flex-col gap-10">
			<PageIntro
				intro="Compare with your papers. Fix any mistakes before continuing. Each item shows the line it came from."
				meta={`${discharge.items.length} instructions found`}
				title="Check what Vita read"
			/>

			{groupItems(discharge.items).map((section) => (
				<section className="flex flex-col gap-3" key={section.category}>
					<CategoryHeading dot={section.dot}>{section.title}</CategoryHeading>
					<ul className="flex flex-col gap-2">
						{section.items.map((item) => (
							<li
								className="bg-card flex flex-col gap-3 rounded-2xl p-5 sm:p-6"
								key={item.id}
							>
								<div className="flex flex-wrap items-center justify-between gap-2">
									<Label
										className="text-muted-foreground font-normal"
										htmlFor={item.id}
									>
										From line {item.sourceLine}
									</Label>
									<div className="flex items-center gap-1">
										<select
											aria-label="Type of instruction"
											className="vita-select h-11 max-w-[14rem] text-sm pointer-fine:h-8"
											onChange={(event) =>
												setCategory(item.id, event.target.value as ItemCategory)
											}
											value={item.category}
										>
											{sections.map((option) => (
												<option key={option.category} value={option.category}>
													{option.title}
												</option>
											))}
										</select>
										<Button
											aria-label="Remove this item"
											className="text-muted-foreground hover:text-destructive"
											onClick={() => removeItem(item.id)}
											size="icon-sm"
											variant="ghost"
										>
											<Trash2 aria-hidden />
										</Button>
									</div>
								</div>
								<Textarea
									className="min-h-16"
									id={item.id}
									onChange={(event) => editItem(item.id, event.target.value)}
									value={item.sourceText}
								/>
							</li>
						))}
					</ul>
				</section>
			))}

			<details className="vita-disclosure bg-card rounded-2xl p-5 sm:p-6">
				<summary className="text-heading font-semibold">
					Something missing? See the full document
				</summary>
				<ol className="mt-4 flex flex-col text-[0.9375rem]">
					{discharge.lines.map((line, index) => (
						<li
							className="flex items-start gap-3 border-t py-2.5"
							// biome-ignore lint/suspicious/noArrayIndexKey: lines never reorder; the index is the line number
							key={index}
						>
							<span className="text-taupe w-6 shrink-0 text-right tabular-nums">
								{index + 1}
							</span>
							<span className="flex-1">{line}</span>
							{usedLines.has(index + 1) ? null : (
								<Button
									onClick={() => addLine(index)}
									size="xs"
									variant="outline"
								>
									<Plus aria-hidden /> Add
								</Button>
							)}
						</li>
					))}
				</ol>
			</details>

			<fieldset className="bg-card flex flex-col gap-6 rounded-2xl p-5 sm:p-7">
				{/* Floated so the legend sits inside the padded box like any heading. */}
				<legend className="type-title float-start w-full">
					How should Vita explain it?
				</legend>
				<div className="clear-both flex flex-col gap-2">
					<Label htmlFor="language">Language</Label>
					<select
						className="vita-select"
						id="language"
						onChange={(event) =>
							onChange({
								language: event.target.value,
								translations: [],
								questions: [],
								ui: {},
							})
						}
						value={session.language}
					>
						{languages.map((language) => (
							<option key={language.name} value={language.name}>
								{language.native} — {language.name}
							</option>
						))}
					</select>
				</div>
				<div className="flex flex-col gap-2">
					<span className="text-heading text-sm font-medium" id="level-label">
						Words
					</span>
					<div
						aria-labelledby="level-label"
						className="grid gap-2 sm:grid-cols-2"
						role="radiogroup"
					>
						{(
							[
								[
									"very-simple",
									"Very simple",
									"Short sentences, everyday words",
								],
								["simple", "Simple", "A little more detail"],
							] as [ReadingLevel, string, string][]
						).map(([value, label, hint]) => (
							<label
								className="has-checked:border-primary has-checked:bg-secondary hover:bg-hover has-focus-visible:outline-ring flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
								key={value}
							>
								<input
									checked={session.level === value}
									className="mt-0.5 outline-none"
									name="level"
									onChange={() =>
										onChange({ level: value, translations: [], questions: [] })
									}
									type="radio"
								/>
								<span className="flex flex-col">
									<span className="text-heading font-medium">{label}</span>
									<span className="text-muted-foreground text-sm">{hint}</span>
								</span>
							</label>
						))}
					</div>
				</div>
			</fieldset>

			{error ? <ErrorNotice message={error} /> : null}

			<Button
				className="h-auto min-h-12 py-2 whitespace-normal"
				onClick={translate}
				size="lg"
			>
				Looks right — explain it in {session.language}
				<ArrowRight aria-hidden />
			</Button>
		</div>
	);
};
