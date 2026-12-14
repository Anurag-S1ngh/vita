"use client";

import { Button } from "@vita/ui/components/button";
import { Phone, Volume2 } from "lucide-react";
import { speak } from "@/lib/browser";
import type { TeachBackResult } from "@/lib/session";
import type { TeachBack } from "@/lib/teach-back";

const NON_DIAL_CHARS = /[^\d+]/gu;

const feedback: Record<TeachBack["verdict"], { title: string; box: string }> = {
	understood: {
		title: "That's right.",
		box: "border-emerald-600 bg-emerald-600/10",
	},
	partial: {
		title: "Almost — one detail is missing.",
		box: "border-amber-500 bg-amber-500/10",
	},
	misunderstood: {
		title: "Not quite. Listen to the instruction again.",
		box: "border-amber-600 bg-amber-600/10",
	},
	dangerous: {
		title: "Stop — doing this could be dangerous.",
		box: "border-red-600 bg-red-600/15",
	},
};

interface TeachResultProps {
	instruction: string;
	isLast: boolean;
	lang: string;
	onNext: () => void;
	onRetry: () => void;
	phones: string[];
	result: TeachBackResult;
}

export const TeachResult = ({
	result,
	instruction,
	lang,
	phones,
	isLast,
	onRetry,
	onNext,
}: TeachResultProps) => {
	const understood = result.verdict === "understood";
	const dangerous = result.verdict === "dangerous";
	return (
		<div
			className={`flex flex-col gap-3 border-2 p-4 ${feedback[result.verdict].box}`}
			role={dangerous ? "alert" : "status"}
		>
			<p className="text-xl font-semibold">{feedback[result.verdict].title}</p>
			{understood ? null : (
				<>
					<p className="text-sm">The instruction says:</p>
					<div className="flex items-start gap-3">
						<p className="flex-1 text-lg" dir="auto" lang={lang}>
							{instruction}
						</p>
						<Button
							aria-label="Read the instruction aloud"
							onClick={() => speak([{ text: instruction, lang }], 0.85)}
							size="icon-lg"
							variant="outline"
						>
							<Volume2 aria-hidden />
						</Button>
					</div>
				</>
			)}
			{dangerous ? (
				<div className="flex flex-wrap gap-2">
					{phones.map((phone) => (
						<a
							className="flex h-11 items-center gap-2 bg-red-700 px-4 text-white"
							href={`tel:${phone.replace(NON_DIAL_CHARS, "")}`}
							key={phone}
						>
							<Phone aria-hidden className="size-4" /> Call your care team:{" "}
							{phone}
						</a>
					))}
				</div>
			) : null}
			<details className="text-sm">
				<summary className="cursor-pointer">For your nurse (English)</summary>
				<p className="mt-1">{result.reason}</p>
			</details>
			<div className="flex gap-2">
				{understood ? null : (
					<Button className="h-11" onClick={onRetry} variant="outline">
						Try again
					</Button>
				)}
				<Button className="h-11" onClick={onNext}>
					{isLast ? "See summary" : "Next question"}
				</Button>
			</div>
		</div>
	);
};
