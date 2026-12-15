"use client";

import { Button } from "@vita/ui/components/button";
import { Pause, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { groupItems, sectionTitle } from "@/components/vita/sections";
import {
	CategoryHeading,
	FinePrint,
	Notice,
	PageIntro,
	PhoneLink,
} from "@/components/vita/ui";
import { canSpeak, speak, stopSpeaking } from "@/lib/browser";
import type { Discharge } from "@/lib/extract";
import type { VitaSession } from "@/lib/session";
import { languages } from "@/lib/session";
import { t } from "@/lib/ui-text";

const SLOW_RATE = 0.75;

export const ListenStep = ({ session }: { session: VitaSession }) => {
	const discharge = session.discharge as Discharge;
	const code =
		languages.find((l) => l.name === session.language)?.code ?? "en-US";
	const byId = new Map(
		session.translations.flatMap((tr) =>
			"failed" in tr ? [] : [[tr.id, tr] as const]
		)
	);
	const [voiceReady, setVoiceReady] = useState(true);
	const [slow, setSlow] = useState(true);
	const { ui } = session;

	// Text in the caregiver's language, used to check that a voice can really read it.
	const sample = session.translations.find(
		(tr) => !("failed" in tr || tr.id.startsWith("section:"))
	);
	const sampleText = sample && !("failed" in sample) ? sample.simple : "";

	useEffect(() => {
		let live = true;
		if (sampleText) {
			canSpeak(code, sampleText).then((ok) => {
				if (live) {
					setVoiceReady(ok);
				}
			});
		}
		return () => {
			live = false;
			stopSpeaking();
		};
	}, [code, sampleText]);

	const play = async (lines: { text: string; lang: string }[]) => {
		const ok = await speak(lines, slow ? SLOW_RATE : 1);
		if (!ok) {
			setVoiceReady(false);
		}
	};

	return (
		<div className="flex flex-col gap-10">
			<PageIntro intro={t(ui, "listenIntro")} title={t(ui, "listenTitle")} />

			<div className="bg-card -mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl px-4 py-2.5">
				<label className="flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium">
					<input
						checked={slow}
						onChange={(event) => setSlow(event.target.checked)}
						type="checkbox"
					/>
					{t(ui, "readSlowly")}
				</label>
				<Button
					className="ml-auto"
					onClick={stopSpeaking}
					size="sm"
					variant="ghost"
				>
					<Pause aria-hidden /> {t(ui, "stop")}
				</Button>
			</div>

			{voiceReady ? null : (
				<Notice role="status" tone="warning">
					<p className="text-sm">{t(ui, "noVoice")}</p>
				</Notice>
			)}

			{groupItems(discharge.items).map((section) => {
				// Untranslated items (failed checks) fall back to the original English.
				const lines = section.items.map((item) => {
					const translation = byId.get(item.id);
					return translation
						? { text: translation.simple, lang: code }
						: { text: item.sourceText, lang: "en-US" };
				});
				return (
					<section className="flex flex-col gap-3" key={section.category}>
						<CategoryHeading
							actions={
								<Button
									className="shrink-0"
									onClick={() => play(lines)}
									size="sm"
									variant="secondary"
								>
									<Volume2 aria-hidden /> {t(ui, "playAll")}
								</Button>
							}
							dot={section.dot}
							lang={code}
						>
							{sectionTitle(session, section.category)}
						</CategoryHeading>
						{section.items.map((item, index) => {
							const translation = byId.get(item.id);
							return (
								<article
									className="bg-card flex flex-col gap-3 rounded-2xl p-5 sm:p-6"
									key={item.id}
								>
									<div className="flex items-start gap-3">
										<p
											className="text-heading flex-1 text-lg leading-[1.5]"
											dir="auto"
											lang={lines[index].lang}
										>
											{lines[index].text}
										</p>
										<Button
											aria-label={t(ui, "readAloud")}
											onClick={() => play([lines[index]])}
											size="icon-lg"
											variant="secondary"
										>
											<Volume2 aria-hidden />
										</Button>
									</div>
									{translation ? null : (
										<Notice role="status" tone="warning">
											<p className="text-sm">{t(ui, "couldNotTranslate")}</p>
										</Notice>
									)}
									<details className="vita-disclosure text-sm">
										<summary className="text-muted-foreground hover:text-heading w-fit transition-colors duration-200">
											{t(ui, "checkEnglish")}
										</summary>
										<dl
											className="bg-background mt-3 grid gap-3 rounded-lg p-3.5"
											lang="en"
										>
											<div className="flex flex-col gap-0.5">
												<dt className="text-heading font-medium">
													Vita's version, in English
												</dt>
												<dd>
													{translation?.backTranslation ?? "Not translated"}
												</dd>
											</div>
											<div className="flex flex-col gap-0.5">
												<dt className="text-heading font-medium">
													Original (line {item.sourceLine})
												</dt>
												<dd>{item.sourceText}</dd>
											</div>
										</dl>
									</details>
								</article>
							);
						})}
					</section>
				);
			})}

			{discharge.phones.length > 0 && (
				<div className="bg-card flex flex-col gap-4 rounded-2xl p-5 sm:p-7">
					<p className="type-subtitle">{t(ui, "questionsCall")}</p>
					<div className="flex flex-wrap gap-2">
						{discharge.phones.map((phone) => (
							<PhoneLink key={phone} phone={phone} />
						))}
					</div>
				</div>
			)}

			<FinePrint>{t(ui, "notAdvice")}</FinePrint>
		</div>
	);
};
