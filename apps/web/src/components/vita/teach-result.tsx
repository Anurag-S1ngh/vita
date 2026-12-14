"use client";

import { Button } from "@vita/ui/components/button";
import { ArrowRight, RotateCcw, Volume2 } from "lucide-react";
import { Notice, PhoneLink } from "@/components/vita/ui";
import { speak } from "@/lib/browser";
import type { TeachBackResult } from "@/lib/session";
import type { TeachBack } from "@/lib/teach-back";
import type { UiTranslations } from "@/lib/ui-text";
import { t } from "@/lib/ui-text";

// Verdict names double as UI text keys for the feedback title.
const verdictTone: Record<
	TeachBack["verdict"],
	"success" | "warning" | "danger"
> = {
	understood: "success",
	partial: "warning",
	misunderstood: "warning",
	dangerous: "danger",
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
		<div className="flex flex-col gap-4">
			<Notice
				className={dangerous ? "border-destructive border-2" : undefined}
				role={dangerous ? "alert" : "status"}
				tone={verdictTone[result.verdict]}
			>
				<p className="type-subtitle">{t(ui, result.verdict)}</p>
				{understood ? null : (
					<div className="flex flex-col gap-2">
						<p className="text-muted-foreground text-sm">
							{t(ui, "instructionSays")}
						</p>
						<div className="bg-background/70 flex items-start gap-3 rounded-xl p-4">
							<p
								className="text-heading flex-1 text-lg leading-[1.5]"
								dir="auto"
								lang={lang}
							>
								{instruction}
							</p>
							<Button
								aria-label={t(ui, "readAloud")}
								onClick={() => speak([{ text: instruction, lang }], 0.85)}
								size="icon-lg"
								variant="secondary"
							>
								<Volume2 aria-hidden />
							</Button>
						</div>
					</div>
				)}
				{dangerous && phones.length > 0 ? (
					<div className="flex flex-wrap gap-2">
						{phones.map((phone) => (
							<PhoneLink
								danger
								key={phone}
								label={t(ui, "callCareTeam")}
								phone={phone}
							/>
						))}
					</div>
				) : null}
				<details className="vita-disclosure text-sm">
					<summary className="text-muted-foreground hover:text-heading w-fit transition-colors duration-200">
						{t(ui, "forNurse")}
					</summary>
					<p className="mt-2" lang="en">
						{result.reason}
					</p>
				</details>
			</Notice>
			<div className="flex flex-wrap gap-2">
				{understood ? null : (
					<Button onClick={onRetry} size="lg" variant="secondary">
						<RotateCcw aria-hidden /> {t(ui, "tryAgain")}
					</Button>
				)}
				<Button onClick={onNext} size="lg">
					{isLast ? t(ui, "seeSummary") : t(ui, "nextQuestion")}
					<ArrowRight aria-hidden />
				</Button>
			</div>
		</div>
	);
};
