"use client";

import { Button } from "@vita/ui/components/button";
import { Pause, Phone, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { groupItems, sectionTitle } from "@/components/vita/sections";
import { hasVoiceFor, speak, stopSpeaking } from "@/lib/browser";
import type { Discharge } from "@/lib/extract";
import type { VitaSession } from "@/lib/session";
import { languages } from "@/lib/session";

const SLOW_RATE = 0.75;
const NON_DIAL_CHARS = /[^\d+]/gu;

export const ListenStep = ({ session }: { session: VitaSession }) => {
	const discharge = session.discharge as Discharge;
	const code =
		languages.find((l) => l.name === session.language)?.code ?? "en-US";
	const byId = new Map(
		session.translations.flatMap((t) =>
			"failed" in t ? [] : [[t.id, t] as const]
		)
	);
	const [voiceReady, setVoiceReady] = useState(true);
	const [slow, setSlow] = useState(true);

	useEffect(() => {
		const check = () => setVoiceReady(hasVoiceFor(code));
		check();
		speechSynthesis.addEventListener("voiceschanged", check);
		return () => {
			speechSynthesis.removeEventListener("voiceschanged", check);
			stopSpeaking();
		};
	}, [code]);

	const play = (lines: { text: string; lang: string }[]) =>
		speak(lines, slow ? SLOW_RATE : 1);

	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold">Your instructions</h1>
				<p className="text-muted-foreground">
					Tap the speaker to listen. Open "Check in English" to see what Vita
					wrote and the original line from your papers.
				</p>
			</div>

			<div className="flex flex-wrap items-center gap-3">
				<label className="flex items-center gap-2">
					<input
						checked={slow}
						onChange={(event) => setSlow(event.target.checked)}
						type="checkbox"
					/>
					Read slowly
				</label>
				<Button onClick={stopSpeaking} variant="outline">
					<Pause aria-hidden /> Stop
				</Button>
			</div>

			{!voiceReady && (
				<p
					className="border border-amber-500 bg-amber-500/10 p-3 text-sm"
					role="status"
				>
					This device has no {session.language} voice installed, so reading
					aloud may not work. You can still read the text below.
				</p>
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
					<section
						className={`flex flex-col gap-3 border-l-4 pl-3 ${section.tone}`}
						key={section.category}
					>
						<div className="flex items-center justify-between gap-2">
							<h2 className="text-lg font-semibold" dir="auto" lang={code}>
								{sectionTitle(session, section.category)}
							</h2>
							<Button onClick={() => play(lines)} size="sm" variant="secondary">
								<Volume2 aria-hidden /> Play all
							</Button>
						</div>
						{section.items.map((item, index) => {
							const translation = byId.get(item.id);
							return (
								<article
									className="flex flex-col gap-2 border p-3"
									key={item.id}
								>
									<div className="flex items-start gap-3">
										<p
											className="flex-1 text-lg leading-relaxed"
											dir="auto"
											lang={lines[index].lang}
										>
											{lines[index].text}
										</p>
										<Button
											aria-label="Read this aloud"
											onClick={() => play([lines[index]])}
											size="icon-lg"
											variant="outline"
										>
											<Volume2 aria-hidden />
										</Button>
									</div>
									{translation ? null : (
										<p className="text-sm text-amber-600" role="status">
											Vita could not translate this one safely, so it shows the
											original. Ask your care team if it is unclear.
										</p>
									)}
									<details className="text-sm">
										<summary className="text-muted-foreground cursor-pointer">
											Check in English
										</summary>
										<dl className="mt-2 grid gap-1">
											<dt className="font-medium">
												Vita's version, in English
											</dt>
											<dd>
												{translation?.backTranslation ?? "Not translated"}
											</dd>
											<dt className="font-medium">
												Original (line {item.sourceLine})
											</dt>
											<dd>{item.sourceText}</dd>
										</dl>
									</details>
								</article>
							);
						})}
					</section>
				);
			})}

			{discharge.phones.length > 0 && (
				<div className="flex flex-col gap-2 border p-4">
					<p className="font-medium">Questions? Call your care team</p>
					<div className="flex flex-wrap gap-2">
						{discharge.phones.map((phone) => (
							<a
								className="bg-primary text-primary-foreground flex h-11 items-center gap-2 px-4"
								href={`tel:${phone.replace(NON_DIAL_CHARS, "")}`}
								key={phone}
							>
								<Phone aria-hidden className="size-4" /> {phone}
							</a>
						))}
					</div>
				</div>
			)}

			<p className="text-muted-foreground text-xs">
				Vita is a communication aid, not medical advice. If anything here
				differs from your papers or what your care team said, follow your care
				team.
			</p>
		</div>
	);
};
