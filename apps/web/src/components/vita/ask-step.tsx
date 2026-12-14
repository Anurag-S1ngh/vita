"use client";

import { Button } from "@vita/ui/components/button";
import { Label } from "@vita/ui/components/label";
import { Textarea } from "@vita/ui/components/textarea";
import { Loader2, Mic, MicOff, Phone, Send, Volume2 } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { askVita } from "@/app/actions";
import {
	callAction,
	canRecognizeSpeech,
	connectionLost,
	recognizeSpeech,
	speak,
	stopSpeaking,
} from "@/lib/browser";
import type { Discharge } from "@/lib/extract";
import type { VitaSession } from "@/lib/session";
import { languages } from "@/lib/session";
import { t } from "@/lib/ui-text";

const NON_DIAL_CHARS = /[^\d+]/gu;

interface AskStepProps {
	onChange: (patch: Partial<VitaSession>) => void;
	session: VitaSession;
}

export const AskStep = ({ session, onChange }: AskStepProps) => {
	const discharge = session.discharge as Discharge;
	const { ui } = session;
	const code =
		languages.find((l) => l.name === session.language)?.code ?? "en-US";
	const [question, setQuestion] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [listening, setListening] = useState(false);
	const [micSupported, setMicSupported] = useState(false);
	const [pending, startTransition] = useTransition();
	const stopListening = useRef<() => void>(() => undefined);

	useEffect(() => {
		setMicSupported(canRecognizeSpeech());
		return () => {
			stopListening.current();
			stopSpeaking();
		};
	}, []);

	const toggleMic = () => {
		if (listening) {
			stopListening.current();
			return;
		}
		setListening(true);
		stopListening.current = recognizeSpeech(code, setQuestion, () =>
			setListening(false)
		);
	};

	const ask = () =>
		startTransition(async () => {
			setError(null);
			const result = await callAction(
				() =>
					askVita({
						question,
						lines: discharge.lines,
						language: session.language,
						sessionId: session.id,
					}),
				30_000
			).catch(() => connectionLost);
			if (!result.ok) {
				setError(result.error);
				return;
			}
			onChange({
				asks: [
					...session.asks,
					{
						question,
						answer: result.data?.answer ?? null,
						lines: result.data?.lines ?? [],
					},
				],
			});
			setQuestion("");
		});

	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold">{t(ui, "askTitle")}</h1>
				<p className="text-muted-foreground">{t(ui, "askIntro")}</p>
			</div>

			<ol className="flex flex-col gap-4">
				{session.asks.map((turn, n) => (
					<li
						className="flex flex-col gap-2"
						// biome-ignore lint/suspicious/noArrayIndexKey: the list is append-only, so the index is stable
						key={n}
					>
						<p className="bg-muted self-end px-3 py-2" dir="auto">
							{turn.question}
						</p>
						{turn.answer ? (
							<div className="flex flex-col gap-2 border p-3">
								<div className="flex items-start gap-3">
									<p className="flex-1 text-lg" dir="auto" lang={code}>
										{turn.answer}
									</p>
									<Button
										aria-label={t(ui, "readAloud")}
										onClick={() =>
											speak([{ text: turn.answer ?? "", lang: code }], 0.85)
										}
										size="icon-lg"
										variant="outline"
									>
										<Volume2 aria-hidden />
									</Button>
								</div>
								<div className="text-muted-foreground text-sm">
									<p className="font-medium">{t(ui, "fromPapers")}</p>
									<ul>
										{turn.lines.map((line) => (
											<li key={line}>
												{t(ui, "line")} {line}: “{discharge.lines[line - 1]}”
											</li>
										))}
									</ul>
								</div>
							</div>
						) : (
							<div
								className="flex flex-col gap-2 border-2 border-amber-500 bg-amber-500/10 p-3"
								role="status"
							>
								<p className="font-medium">{t(ui, "askRefusal")}</p>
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
					</li>
				))}
			</ol>

			<div className="flex flex-col gap-2">
				<Label htmlFor="question">{t(ui, "askLabel")}</Label>
				<Textarea
					className="text-base"
					dir="auto"
					id="question"
					onChange={(event) => setQuestion(event.target.value)}
					placeholder="e.g. Can she take Tylenol with this?"
					value={question}
				/>
				{error ? (
					<p
						className="border-destructive bg-destructive/10 text-destructive border p-3"
						role="alert"
					>
						{error}
					</p>
				) : null}
				<div className="flex gap-2">
					{micSupported ? (
						<Button
							aria-label={listening ? t(ui, "stopListening") : "Ask by voice"}
							className="h-12"
							onClick={toggleMic}
							variant={listening ? "destructive" : "outline"}
						>
							{listening ? <MicOff aria-hidden /> : <Mic aria-hidden />}
						</Button>
					) : null}
					<Button
						className="h-12 flex-1 text-base"
						disabled={pending || question.trim().length < 2}
						onClick={ask}
					>
						{pending ? (
							<Loader2 aria-hidden className="animate-spin" />
						) : (
							<Send aria-hidden />
						)}
						{t(ui, "askButton")}
					</Button>
				</div>
			</div>

			<p className="text-muted-foreground text-xs">{t(ui, "emergency")}</p>
		</div>
	);
};
