"use client";

import { Button } from "@vita/ui/components/button";
import { Label } from "@vita/ui/components/label";
import { Textarea } from "@vita/ui/components/textarea";
import { Loader2, Mic, MicOff, Quote, Send, Volume2 } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import type { askVita } from "@/app/actions";
import {
	ErrorNotice,
	FinePrint,
	Notice,
	PageIntro,
	PhoneLink,
} from "@/components/vita/ui";
import {
	callApi,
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
			const result = await callApi<Awaited<ReturnType<typeof askVita>>>(
				"ask",
				{
					question,
					lines: discharge.lines,
					language: session.language,
					sessionId: session.id,
				},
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
		<div className="flex flex-col gap-8">
			<PageIntro intro={t(ui, "askIntro")} title={t(ui, "askTitle")} />

			{session.asks.length > 0 ? (
				<ol className="flex flex-col gap-6">
					{session.asks.map((turn, n) => (
						<li
							className="flex flex-col gap-2"
							// biome-ignore lint/suspicious/noArrayIndexKey: the list is append-only, so the index is stable
							key={n}
						>
							<p
								className="bg-secondary text-heading max-w-[85%] self-end rounded-xl rounded-br-sm px-4 py-2.5"
								dir="auto"
							>
								{turn.question}
							</p>
							{turn.answer ? (
								<div className="bg-card flex flex-col gap-3 rounded-2xl p-5 sm:p-6">
									<div className="flex items-start gap-3">
										<p
											className="text-heading flex-1 text-lg leading-[1.5]"
											dir="auto"
											lang={code}
										>
											{turn.answer}
										</p>
										<Button
											aria-label={t(ui, "readAloud")}
											onClick={() =>
												speak([{ text: turn.answer ?? "", lang: code }], 0.85)
											}
											size="icon-lg"
											variant="secondary"
										>
											<Volume2 aria-hidden />
										</Button>
									</div>
									<div className="bg-background flex flex-col gap-1 rounded-lg p-3.5 text-sm">
										<p className="text-heading flex items-center gap-1.5 font-medium">
											<Quote aria-hidden className="size-3.5" />
											{t(ui, "fromPapers")}
										</p>
										<ul className="text-muted-foreground flex flex-col gap-1">
											{turn.lines.map((line) => (
												<li key={line}>
													{t(ui, "line")} {line}: “{discharge.lines[line - 1]}”
												</li>
											))}
										</ul>
									</div>
								</div>
							) : (
								<Notice role="status" tone="warning">
									<p className="font-medium">{t(ui, "askRefusal")}</p>
									{discharge.phones.length > 0 ? (
										<div className="flex flex-wrap gap-2">
											{discharge.phones.map((phone) => (
												<PhoneLink key={phone} phone={phone} />
											))}
										</div>
									) : null}
								</Notice>
							)}
						</li>
					))}
				</ol>
			) : null}

			<div className="bg-card flex flex-col gap-3 rounded-2xl p-5 sm:p-6">
				<Label htmlFor="question">{t(ui, "askLabel")}</Label>
				<Textarea
					dir="auto"
					id="question"
					onChange={(event) => setQuestion(event.target.value)}
					placeholder={t(ui, "askPlaceholder")}
					value={question}
				/>
				{error ? <ErrorNotice message={error} /> : null}
				<div className="flex gap-2">
					{micSupported ? (
						<Button
							aria-label={listening ? t(ui, "stopListening") : "Ask by voice"}
							onClick={toggleMic}
							size="icon-lg"
							variant={listening ? "destructive" : "secondary"}
						>
							{listening ? <MicOff aria-hidden /> : <Mic aria-hidden />}
						</Button>
					) : null}
					<Button
						className="h-11 flex-1"
						disabled={pending || question.trim().length < 2}
						onClick={ask}
						size="lg"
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

			<FinePrint>{t(ui, "emergency")}</FinePrint>
		</div>
	);
};
