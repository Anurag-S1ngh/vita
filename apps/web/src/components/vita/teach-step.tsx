"use client";

import { Button } from "@vita/ui/components/button";
import { Label } from "@vita/ui/components/label";
import { Textarea } from "@vita/ui/components/textarea";
import { CheckCircle2, Loader2, Mic, MicOff, Volume2 } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { prepareQuestions, scoreAnswer } from "@/app/actions";
import { withAction } from "@/components/vita/sections";
import { TeachResult } from "@/components/vita/teach-result";
import {
	canRecognizeSpeech,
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

const QUESTIONS_TIMEOUT_MS = 45_000;

interface TeachStepProps {
	onChange: (patch: Partial<VitaSession>) => void;
	session: VitaSession;
}

const ErrorBox = ({ message }: { message: string }) => (
	<p
		className="border-destructive bg-destructive/10 text-destructive border p-3"
		role="alert"
	>
		{message}
	</p>
);

/** Fetches the questions once, then renders nothing; shown while they load. */
const LoadQuestions = ({ session, onChange }: TeachStepProps) => {
	const { ui } = session;
	const [error, setError] = useState<string | null>(null);
	const [attempt, setAttempt] = useState(0);

	// biome-ignore lint/correctness/useExhaustiveDependencies: re-runs only when the user retries
	useEffect(() => {
		const picked = pickTeachBackItems((session.discharge as Discharge).items);
		// A request lost in transit never settles; time out so the user can retry.
		const timeout = new Promise<never>((_, reject) =>
			setTimeout(() => reject(new Error("timeout")), QUESTIONS_TIMEOUT_MS)
		);
		Promise.race([
			prepareQuestions({
				items: picked.map((p) => ({ id: p.id, text: withAction(p) })),
				language: session.language,
				sessionId: session.id,
			}),
			timeout,
		])
			.then((result) =>
				result.ok
					? onChange({ questions: result.data })
					: setError(result.error)
			)
			.catch(() =>
				setError("Could not prepare the questions. Please try again.")
			);
	}, [attempt]);

	const retry = () => {
		setError(null);
		setAttempt(attempt + 1);
	};

	return (
		<div
			aria-live="polite"
			className="flex flex-col items-center gap-3 py-20 text-center"
		>
			{error ? (
				<>
					<ErrorBox message={error} />
					<Button onClick={retry}>{t(ui, "tryAgain")}</Button>
				</>
			) : (
				<>
					<Loader2 aria-hidden className="size-8 animate-spin" />
					<p className="text-lg font-medium">{t(ui, "preparing")}</p>
				</>
			)}
		</div>
	);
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
	<div className="flex flex-col gap-3">
		{micSupported ? (
			<Button
				className="h-16 text-base"
				disabled={!canAnswer}
				onClick={onToggleMic}
				variant={listening ? "destructive" : "default"}
			>
				{listening ? <MicOff aria-hidden /> : <Mic aria-hidden />}
				{listening ? t(ui, "stopListening") : t(ui, "tapToAnswer")}
			</Button>
		) : (
			<p className="text-muted-foreground text-sm">{t(ui, "noMic")}</p>
		)}
		<div className="flex flex-col gap-1">
			<Label htmlFor="answer">{t(ui, "yourAnswer")}</Label>
			<Textarea
				className="text-base"
				dir="auto"
				id="answer"
				onChange={(event) => onAnswer(event.target.value)}
				value={answer}
			/>
		</div>
		{error ? <ErrorBox message={error} /> : null}
		<div className="flex gap-2">
			<Button
				className="h-12 flex-1 text-base"
				disabled={pending || !answer.trim() || !canAnswer}
				onClick={onCheck}
			>
				{pending ? (
					<Loader2 aria-hidden className="animate-spin" />
				) : (
					<CheckCircle2 aria-hidden />
				)}
				{t(ui, "checkAnswer")}
			</Button>
			<Button className="h-12" onClick={onSkip} variant="ghost">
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
			const result = await scoreAnswer({
				instruction: withAction(item),
				question,
				answer,
				sessionId: session.id,
			});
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
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-1">
				<p className="text-muted-foreground text-sm">
					{index + 1} / {picked.length}
				</p>
				<h1 className="text-2xl font-semibold">{t(ui, "teachTitle")}</h1>
				<p className="text-muted-foreground">{t(ui, "teachIntro")}</p>
			</div>

			{question ? (
				<div className="flex items-start gap-3 border p-4">
					<p
						className="flex-1 text-xl leading-relaxed font-medium"
						dir="auto"
						lang={code}
					>
						{question}
					</p>
					<Button
						aria-label={t(ui, "readAloud")}
						onClick={() => speak([{ text: question, lang: code }], 0.85)}
						size="icon-lg"
						variant="outline"
					>
						<Volume2 aria-hidden />
					</Button>
				</div>
			) : (
				<p className="border p-4" role="status">
					{t(ui, "noQuestion")}
				</p>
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
