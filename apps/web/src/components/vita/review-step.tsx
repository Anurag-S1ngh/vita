"use client";

import { Button } from "@vita/ui/components/button";
import { Label } from "@vita/ui/components/label";
import { Textarea } from "@vita/ui/components/textarea";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { translateDischarge } from "@/app/actions";
import {
	groupItems,
	sectionId,
	sections,
	withAction,
} from "@/components/vita/sections";
import { callAction, connectionLost } from "@/lib/browser";
import type { Discharge, ItemCategory } from "@/lib/extract";
import type { VitaSession } from "@/lib/session";
import { languages } from "@/lib/session";
import type { ReadingLevel } from "@/lib/translate";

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
			const result = await callAction(
				() =>
					translateDischarge({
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
					}),
				120_000
			).catch(() => connectionLost);
			if (result.ok) {
				onTranslated(result.data.translations, result.data.ui);
			} else {
				setError(result.error);
			}
		});

	if (pending) {
		return (
			<div
				aria-live="polite"
				className="flex flex-col items-center gap-3 py-20 text-center"
			>
				<Loader2 aria-hidden className="size-8 animate-spin" />
				<p className="text-lg font-medium">Writing it in {session.language}…</p>
				<p className="text-muted-foreground text-sm">
					This can take up to a minute.
				</p>
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold">Check what Vita read</h1>
				<p className="text-muted-foreground">
					Compare with your papers. Fix any mistakes before continuing. Each
					item shows the line it came from.
				</p>
			</div>

			{groupItems(discharge.items).map((section) => (
				<section
					className={`flex flex-col gap-3 border-l-4 pl-3 ${section.tone}`}
					key={section.category}
				>
					<h2 className="text-lg font-semibold">{section.title}</h2>
					{section.items.map((item) => (
						<div className="flex flex-col gap-1" key={item.id}>
							<div className="flex items-center justify-between gap-2">
								<Label
									className="text-muted-foreground text-xs"
									htmlFor={item.id}
								>
									From line {item.sourceLine}
								</Label>
								<select
									aria-label="Type of instruction"
									className="bg-background border px-1 text-xs"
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
							</div>
							<div className="flex gap-2">
								<Textarea
									className="text-base"
									id={item.id}
									onChange={(event) => editItem(item.id, event.target.value)}
									value={item.sourceText}
								/>
								<Button
									aria-label="Remove this item"
									onClick={() => removeItem(item.id)}
									size="icon-lg"
									variant="ghost"
								>
									<Trash2 aria-hidden />
								</Button>
							</div>
						</div>
					))}
				</section>
			))}

			<details className="border p-3">
				<summary className="cursor-pointer font-medium">
					Something missing? See the full document
				</summary>
				<ol className="mt-3 flex flex-col gap-1 text-sm">
					{discharge.lines.map((line, index) => (
						<li
							className="flex items-start gap-2"
							// biome-ignore lint/suspicious/noArrayIndexKey: lines never reorder; the index is the line number
							key={index}
						>
							<span className="text-muted-foreground w-6 shrink-0">
								{index + 1}
							</span>
							<span className="flex-1">{line}</span>
							{!usedLines.has(index + 1) && (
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

			<fieldset className="flex flex-col gap-4 border p-4">
				<legend className="px-1 font-medium">
					How should Vita explain it?
				</legend>
				<div className="flex flex-col gap-1">
					<Label htmlFor="language">Language</Label>
					<select
						className="bg-background h-11 border px-2 text-base"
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
				<div className="flex flex-col gap-1">
					<span className="text-sm font-medium">Words</span>
					<div className="flex gap-4">
						{(
							[
								["very-simple", "Very simple"],
								["simple", "Simple"],
							] as [ReadingLevel, string][]
						).map(([value, label]) => (
							<label className="flex items-center gap-2" key={value}>
								<input
									checked={session.level === value}
									name="level"
									onChange={() =>
										onChange({ level: value, translations: [], questions: [] })
									}
									type="radio"
								/>
								{label}
							</label>
						))}
					</div>
				</div>
			</fieldset>

			{error ? (
				<p
					className="border-destructive bg-destructive/10 text-destructive border p-3"
					role="alert"
				>
					{error}
				</p>
			) : null}

			<Button className="h-14 text-base" onClick={translate}>
				Looks right — explain it in {session.language}
			</Button>
		</div>
	);
};
