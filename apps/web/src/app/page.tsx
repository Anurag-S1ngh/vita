"use client";

import { Button, buttonVariants } from "@vita/ui/components/button";
import {
	ArrowLeft,
	ClipboardCheck,
	MessageCircleQuestion,
	Printer,
	Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AppFooter, Footer } from "@/components/footer";
import Header from "@/components/header";
import { About, aboutSections } from "@/components/vita/about";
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
		return <Header />;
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
	const isStart = session.step === "upload";
	// Screen readers should use the caregiver's language once the UI is translated.
	const pageLang = Object.keys(session.ui).length > 0 ? uiLang : undefined;

	const sectionLinks = (
		<nav aria-label="Sections" className="hidden items-center gap-0.5 lg:flex">
			{aboutSections.map((section) => (
				<a
					className={buttonVariants({ variant: "ghost", size: "nav" })}
					href={`#${section.id}`}
					key={section.id}
				>
					{section.title}
				</a>
			))}
		</nav>
	);

	const backButton = back ? (
		<Button onClick={() => update({ step: back })} size="nav" variant="ghost">
			<ArrowLeft aria-hidden /> {t(session.ui, "back")}
		</Button>
	) : null;

	const deleteButton = (
		<Button
			className="text-destructive hover:text-destructive"
			onClick={deleteAll}
			size="nav"
			variant="ghost"
		>
			<Trash2 aria-hidden />
			<span className="sr-only md:not-sr-only">
				{t(session.ui, "deleteAll")}
			</span>
		</Button>
	);

	const startCta = (
		<a className={buttonVariants({ size: "sm" })} href="#start">
			Get started
		</a>
	);

	return (
		<>
			<Header
				lang={pageLang}
				left={isStart ? sectionLinks : backButton}
				right={isStart ? startCta : deleteButton}
			/>
			<main lang={pageLang}>
				{isStart ? (
					<div className="flex flex-col">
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
					</div>
				) : (
					<div
						className="animate-rise mx-auto flex w-full max-w-[46rem] flex-col gap-10 px-4 pt-8 pb-24 sm:px-6 sm:pt-14"
						key={session.step}
					>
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
								<div className="bg-background/90 supports-[backdrop-filter]:bg-background/80 sticky bottom-0 -mx-4 grid gap-2 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:mx-0 sm:grid-cols-[1.25fr_1fr_1fr] sm:rounded-t-xl sm:border-x sm:px-3">
									<Button
										className="h-auto min-h-12 py-2 whitespace-normal"
										onClick={() => update({ step: "teach" })}
										size="lg"
									>
										<ClipboardCheck aria-hidden /> {t(session.ui, "navCheck")}
									</Button>
									<Button
										className="h-auto min-h-12 py-2 whitespace-normal"
										onClick={() => update({ step: "ask" })}
										size="lg"
										variant="secondary"
									>
										<MessageCircleQuestion aria-hidden />{" "}
										{t(session.ui, "navAsk")}
									</Button>
									<Button
										className="h-auto min-h-12 py-2 whitespace-normal"
										onClick={() => update({ step: "card" })}
										size="lg"
										variant="secondary"
									>
										<Printer aria-hidden /> {t(session.ui, "navCard")}
									</Button>
								</div>
							</>
						) : null}
						{session.step === "teach" ? (
							<TeachStep onChange={update} session={session} />
						) : null}
						{session.step === "summary" ? (
							<SummaryStep session={session} />
						) : null}
						{session.step === "ask" ? (
							<AskStep onChange={update} session={session} />
						) : null}
						{session.step === "card" ? <CardStep session={session} /> : null}
					</div>
				)}
			</main>
			{isStart ? (
				<Footer />
			) : (
				<AppFooter
					lang={pageLang}
					note={t(session.ui, "emergency")}
					tagline={t(session.ui, "footerTagline")}
				/>
			)}
		</>
	);
}
