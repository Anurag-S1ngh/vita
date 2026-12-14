"use client";

import { Button } from "@vita/ui/components/button";
import {
	ArrowLeft,
	ClipboardCheck,
	MessageCircleQuestion,
	Printer,
	Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { About } from "@/components/vita/about";
import { AskStep } from "@/components/vita/ask-step";
import { CardStep } from "@/components/vita/card-step";
import { ListenStep } from "@/components/vita/listen-step";
import { ReviewStep } from "@/components/vita/review-step";
import { SummaryStep } from "@/components/vita/summary-step";
import { TeachStep } from "@/components/vita/teach-step";
import { UploadStep } from "@/components/vita/upload-step";
import type { Step, VitaSession } from "@/lib/session";
import {
	clearSession,
	languages,
	loadSession,
	newSession,
	saveSession,
} from "@/lib/session";
import { t } from "@/lib/ui-text";

const previousStep: Record<Step, Step | null> = {
	upload: null,
	review: "upload",
	listen: "review",
	teach: "listen",
	summary: "listen",
	ask: "listen",
	card: "listen",
};

export default function Home() {
	// null until mounted: the session lives in localStorage, which the server can't see.
	const [session, setSession] = useState<VitaSession | null>(null);

	useEffect(() => setSession(loadSession() ?? newSession()), []);

	if (!session) {
		return null;
	}

	const update = (patch: Partial<VitaSession>) => {
		const next = { ...session, ...patch };
		saveSession(next);
		setSession(next);
		if (patch.step) {
			window.scrollTo({ top: 0 });
		}
	};

	const deleteAll = () => {
		clearSession();
		setSession(newSession());
	};

	const back = previousStep[session.step];
	const uiLang = languages.find((l) => l.name === session.language)?.code;

	return (
		<main
			className="container mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6"
			// Screen readers should use the caregiver's language once the UI is translated.
			lang={Object.keys(session.ui).length > 0 ? uiLang : undefined}
		>
			{session.step === "upload" ? null : (
				<nav className="flex items-center justify-between print:hidden">
					{back ? (
						<Button onClick={() => update({ step: back })} variant="ghost">
							<ArrowLeft aria-hidden /> {t(session.ui, "back")}
						</Button>
					) : null}
					<Button
						className="text-red-700 dark:text-red-400"
						onClick={deleteAll}
						variant="destructive"
					>
						<Trash2 aria-hidden /> {t(session.ui, "deleteAll")}
					</Button>
				</nav>
			)}

			{session.step === "upload" ? (
				<>
					<UploadStep
						onRead={(discharge) =>
							update({
								...newSession(),
								id: session.id,
								language: session.language,
								level: session.level,
								discharge,
								step: "review",
							})
						}
					/>
					<About />
				</>
			) : null}
			{session.step === "review" ? (
				<ReviewStep
					onChange={update}
					onTranslated={(translations, ui) =>
						update({ translations, ui, step: "listen" })
					}
					session={session}
				/>
			) : null}
			{session.step === "listen" ? (
				<>
					<ListenStep session={session} />
					<div className="bg-background sticky bottom-0 grid gap-2 border-t py-3 sm:grid-cols-3">
						<Button className="h-12" onClick={() => update({ step: "teach" })}>
							<ClipboardCheck aria-hidden /> {t(session.ui, "navCheck")}
						</Button>
						<Button
							className="h-12"
							onClick={() => update({ step: "ask" })}
							variant="outline"
						>
							<MessageCircleQuestion aria-hidden /> {t(session.ui, "navAsk")}
						</Button>
						<Button
							className="h-12"
							onClick={() => update({ step: "card" })}
							variant="outline"
						>
							<Printer aria-hidden /> {t(session.ui, "navCard")}
						</Button>
					</div>
				</>
			) : null}
			{session.step === "teach" ? (
				<TeachStep onChange={update} session={session} />
			) : null}
			{session.step === "summary" ? <SummaryStep session={session} /> : null}
			{session.step === "ask" ? (
				<AskStep onChange={update} session={session} />
			) : null}
			{session.step === "card" ? <CardStep session={session} /> : null}
		</main>
	);
}
