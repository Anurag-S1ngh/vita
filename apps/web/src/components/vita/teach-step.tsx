"use client";

import { Button } from "@vita/ui/components/button";
import { Label } from "@vita/ui/components/label";
import { Textarea } from "@vita/ui/components/textarea";
import { CheckCircle2, Loader2, Mic, MicOff, Volume2 } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import type { prepareQuestions, scoreAnswer } from "@/app/actions";
import { withAction } from "@/components/vita/sections";
import { TeachResult } from "@/components/vita/teach-result";
import { ErrorNotice, Notice, PageIntro, Pending } from "@/components/vita/ui";
import {
	callApi,
	canRecognizeSpeech,
	connectionLost,
	recognizeSpeech,
	speak,
	stopSpeaking,
} from "@/lib/browser";
import type { Discharge } from "@/lib/extract";
import type { TeachBackResult, VitaSession } from "@/lib/session";
import { languages } from "@/lib/session";
import { pickTeachBackItems } from "@/lib/teach-back";
import type { UiTranslations } from "@/lib/ui-text";
import { t } from "@/lib/ui-text";

const QUESTIONS_TIMEOUT_MS = 15_000;

interface TeachStepProps {
	onChange: (patch: Partial<VitaSession>) => void;
	session: VitaSession;
}

/** Fetches the questions once, then renders nothing; shown while they load. */
const LoadQuestions = ({ session, onChange }: TeachStepProps) => {
	const { ui } = session;
	const [error, setError] = useState<string | null>(null);
	const [attempt, setAttempt] = useState(0);

	// biome-ignore lint/correctness/useExhaustiveDependencies: re-runs only when the user retries
	useEffect(() => {
		const picked = pickTeachBackItems((session.discharge as Discharge).items);
		callApi<Awaited<ReturnType<typeof prepareQuestions>>>(
			"questions",
			{
				items: picked.map((p) => ({ id: p.id, text: withAction(p) })),
				language: session.language,
				sessionId: session.id,
			},
			QUESTIONS_TIMEOUT_MS
		)
			.catch(() => connectionLost)
			.then((result) =>
				result.ok
					? onChange({ questions: result.data })
					: setError(result.error)
			);
	}, [attempt]);

	const retry = () => {
		setError(null);
		setAttempt(attempt + 1);
	};

	if (error) {
		return (
			<div className="flex flex-col gap-4 py-16">
				<ErrorNotice message={error} />
				<Button className="self-start" onClick={retry}>
					{t(ui, "tryAgain")}
				</Button>
			</div>
		);
	}

	return <Pending title={t(ui, "preparing")} />;
};

interface AnswerFormProps {
	answer: string;
	canAnswer: boolean;
	error: string | null;
	listening: boolean;
	micSupported: boolean;
	onAnswer: (text: string) => void;
	onCheck: () => void;
	onSkip: () => void;
	onToggleMic: () => void;
	pending: boolean;
	ui: UiTranslations;
}

const AnswerForm = ({
	ui,
	answer,
	canAnswer,
	error,
	listening,
	micSupported,
	pending,
	onAnswer,
	onCheck,
	onSkip,
	onToggleMic,
}: AnswerFormProps) => (
	<div className="flex flex-col gap-4">
		{micSupported ? (
			<Button
				className="h-16 text-[1.0625rem]"
				disabled={!canAnswer}
				onClick={onToggleMic}
				variant={listening ? "destructive" : "default"}
			>
				{listening ? (
					<MicOff aria-hidden className="size-5" />
				) : (
					<Mic aria-hidden className="size-5" />
				)}
				{listening ? t(ui, "stopListening") : t(ui, "tapToAnswer")}
			</Button>
		) : (
			<Notice tone="info">
				<p className="text-sm">{t(ui, "noMic")}</p>
			</Notice>
		)}
		<div className="flex flex-col gap-2">
			<Label htmlFor="answer">{t(ui, "yourAnswer")}</Label>
			<Textarea
				dir="auto"
				id="answer"
				onChange={(event) => onAnswer(event.target.value)}
				value={answer}
			/>
		</div>
		{error ? <ErrorNotice message={error} /> : null}
		<div className="flex gap-2">
			<Button
				className="flex-1"
				disabled={pending || !answer.trim() || !canAnswer}
				onClick={onCheck}
				size="lg"
				variant={micSupported ? "secondary" : "default"}
			>
				{pending ? (
					<Loader2 aria-hidden className="animate-spin" />
				) : (
					<CheckCircle2 aria-hidden />
				)}
				{t(ui, "checkAnswer")}
			</Button>
			<Button onClick={onSkip} size="lg" variant="ghost">
				{t(ui, "skip")}
			</Button>
		</div>
	</div>
);

export const TeachStep = ({ session, onChange }: TeachStepProps) => {
	const { ui } = session;
	const discharge = session.discharge as Discharge;
	const code =
		languages.find((l) => l.name === session.language)?.code ?? "en-US";
	const picked = pickTeachBackItems(discharge.items);

	const [index, setIndex] = useState(0);
	const [answer, setAnswer] = useState("");
	const [latest, setLatest] = useState<TeachBackResult | null>(null);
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

	if (session.questions.length === 0) {
		return <LoadQuestions onChange={onChange} session={session} />;
	}

	const item = picked[index];
	const question =
		session.questions.find((q) => q.id === item?.id)?.question ?? null;
	const translation = session.translations.find((tr) => tr.id === item?.id);
	// Sign translations already include their action ("Call 911 if…"), see review-step.
	const english = item ? withAction(item) : "";
	const instruction =
		translation && !("failed" in translation) ? translation.simple : english;
	const isLast = index >= picked.length - 1;

	const toggleMic = () => {
		if (listening) {
			stopListening.current();
			return;
		}
		stopSpeaking();
		setError(null);
		setListening(true);
		stopListening.current = recognizeSpeech(code, setAnswer, (micError) => {
			setListening(false);
			if (micError && micError !== "no-speech" && micError !== "aborted") {
				setError(t(ui, "micFailed"));
			}
		});
	};

	const check = () =>
		startTransition(async () => {
			if (!(item && question)) {
				return;
			}
			setError(null);
			const result = await callApi<Awaited<ReturnType<typeof scoreAnswer>>>(
				"score",
				{
					instruction: withAction(item),
					question,
					answer,
					sessionId: session.id,
				},
				30_000
			).catch(() => connectionLost);
			if (!result.ok) {
				setError(result.error);
				return;
			}
			const record = {
				id: item.id,
				answer,
				at: new Date().toISOString(),
				...result.data,
			};
			setLatest(record);
			// Every attempt is kept: the nurse should see a dangerous first answer even if a retry was right.
			onChange({ results: [...session.results, record] });
		});

	const retry = () => {
		setLatest(null);
		setAnswer("");
	};

	const next = () => {
		retry();
		if (isLast) {
			onChange({ step: "summary" });
		} else {
			setIndex(index + 1);
		}
	};

	return (
		<div className="flex flex-col gap-8">
			<PageIntro
				intro={t(ui, "teachIntro")}
				meta={
					<span className="flex items-center gap-3">
						<span className="tabular-nums">
							{index + 1} / {picked.length}
						</span>
						<span
							aria-hidden
							className="bg-background relative h-1 w-24 overflow-hidden rounded-full"
						>
							<span
								className="bg-primary absolute inset-y-0 left-0 rounded-full transition-[width] duration-300"
								style={{ width: `${((index + 1) / picked.length) * 100}%` }}
							/>
						</span>
					</span>
				}
				title={t(ui, "teachTitle")}
			/>

			{question ? (
				<div className="grain glow-ocean flex flex-col gap-8 rounded-3xl p-6 text-white sm:p-9">
					<p
						className="font-serif text-[1.875rem] leading-[1.15] tracking-[-0.045em] sm:text-[2.375rem]"
						dir="auto"
						lang={code}
					>
						{question}
					</p>
					<Button
						className="glass self-start text-white hover:bg-white/30"
						onClick={() => speak([{ text: question, lang: code }], 0.85)}
						size="lg"
						variant="ghost"
					>
						<Volume2 aria-hidden /> {t(ui, "readAloud")}
					</Button>
				</div>
			) : (
				<Notice role="status" tone="info">
					<p>{t(ui, "noQuestion")}</p>
				</Notice>
			)}

			{latest ? (
				<TeachResult
					instruction={instruction}
					isLast={isLast}
					lang={code}
					onNext={next}
					onRetry={retry}
					phones={discharge.phones}
					result={latest}
					ui={session.ui}
				/>
			) : (
				<AnswerForm
					answer={answer}
					canAnswer={question !== null}
					error={error}
					listening={listening}
					micSupported={micSupported}
					onAnswer={setAnswer}
					onCheck={check}
					onSkip={next}
					onToggleMic={toggleMic}
					pending={pending}
					ui={session.ui}
				/>
			)}
		</div>
	);
};
