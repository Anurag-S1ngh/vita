"use client";

import { Button } from "@vita/ui/components/button";
import { Phone, Volume2 } from "lucide-react";
import { speak } from "@/lib/browser";
import type { TeachBackResult } from "@/lib/session";
import type { TeachBack } from "@/lib/teach-back";
import type { UiTranslations } from "@/lib/ui-text";
import { t } from "@/lib/ui-text";

const NON_DIAL_CHARS = /[^\d+]/gu;

// Verdict names double as UI text keys for the feedback title.
const box: Record<TeachBack["verdict"], string> = {
	understood: "border-emerald-600 bg-emerald-600/10",
	partial: "border-amber-500 bg-amber-500/10",
	misunderstood: "border-amber-600 bg-amber-600/10",
	dangerous: "border-red-600 bg-red-600/15",
};

interface TeachResultProps {
	instruction: string;
	isLast: boolean;
	lang: string;
	onNext: () => void;
	onRetry: () => void;
	phones: string[];
	result: TeachBackResult;
	ui: UiTranslations;
}

export const TeachResult = ({
	ui,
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
			className={`flex flex-col gap-3 border-2 p-4 ${box[result.verdict]}`}
			role={dangerous ? "alert" : "status"}
		>
			<p className="text-xl font-semibold">{t(ui, result.verdict)}</p>
			{understood ? null : (
				<>
					<p className="text-sm">{t(ui, "instructionSays")}</p>
					<div className="flex items-start gap-3">
						<p className="flex-1 text-lg" dir="auto" lang={lang}>
							{instruction}
						</p>
						<Button
							aria-label={t(ui, "readAloud")}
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
							<Phone aria-hidden className="size-4" /> {t(ui, "callCareTeam")}:{" "}
							{phone}
						</a>
					))}
				</div>
			) : null}
			<details className="text-sm">
				<summary className="cursor-pointer">{t(ui, "forNurse")}</summary>
				<p className="mt-1">{result.reason}</p>
			</details>
			<div className="flex gap-2">
				{understood ? null : (
					<Button className="h-11" onClick={onRetry} variant="outline">
						{t(ui, "tryAgain")}
					</Button>
				)}
				<Button className="h-11" onClick={onNext}>
					{isLast ? t(ui, "seeSummary") : t(ui, "nextQuestion")}
				</Button>
			</div>
		</div>
	);
};
