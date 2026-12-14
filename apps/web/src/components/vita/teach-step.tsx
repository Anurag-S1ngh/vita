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
	const [error, setError] = useState<string | null>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: mounted only while questions are missing; must run once
	useEffect(() => {
		const picked = pickTeachBackItems((session.discharge as Discharge).items);
		prepareQuestions({
			items: picked.map((p) => ({ id: p.id, text: withAction(p) })),
			language: session.language,
			sessionId: session.id,
		}).then((result) =>
			result.ok ? onChange({ questions: result.data }) : setError(result.error)
		);
	}, []);

	return (
		<div
			aria-live="polite"
			className="flex flex-col items-center gap-3 py-20 text-center"
		>
			{error ? (
				<ErrorBox message={error} />
			) : (
				<>
					<Loader2 aria-hidden className="size-8 animate-spin" />
					<p className="text-lg font-medium">Preparing a few questions…</p>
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
}

const AnswerForm = ({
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
				{listening ? "Stop listening" : "Tap and say your answer"}
			</Button>
		) : (
			<p className="text-muted-foreground text-sm">
				Voice answers are not available in this browser. Please type your
				answer.
			</p>
		)}
		<div className="flex flex-col gap-1">
			<Label htmlFor="answer">Your answer (you can type or fix it)</Label>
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
				Check my answer
			</Button>
			<Button className="h-12" onClick={onSkip} variant="ghost">
				Skip
			</Button>
		</div>
	</div>
);

export const TeachStep = ({ session, onChange }: TeachStepProps) => {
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
	const translation = session.translations.find((t) => t.id === item?.id);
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
				setError(
					"The microphone did not work. You can type your answer instead."
				);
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
					Question {index + 1} of {picked.length}
				</p>
				<h1 className="text-2xl font-semibold">Check your understanding</h1>
				<p className="text-muted-foreground">
					Answer in your own words, in any language. This is not a test of you —
					it checks that your papers and Vita explained things clearly.
				</p>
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
						aria-label="Read the question aloud"
						onClick={() => speak([{ text: question, lang: code }], 0.85)}
						size="icon-lg"
						variant="outline"
					>
						<Volume2 aria-hidden />
					</Button>
				</div>
			) : (
				<p className="border p-4" role="status">
					Vita could not prepare this question. Skip to the next one.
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
				/>
			)}
		</div>
	);
};
