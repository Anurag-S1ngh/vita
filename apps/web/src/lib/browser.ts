const MAX_SIDE = 2000;
const JPEG_QUALITY = 0.85;

/** Downscale a phone photo so uploads stay small and fast. Falls back to the original. */
export const shrinkImage = async (file: Blob): Promise<Blob> => {
	try {
		const bitmap = await createImageBitmap(file);
		const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
		const canvas = new OffscreenCanvas(
			Math.round(bitmap.width * scale),
			Math.round(bitmap.height * scale)
		);
		canvas
			.getContext("2d")
			?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
		return await canvas.convertToBlob({
			type: "image/jpeg",
			quality: JPEG_QUALITY,
		});
	} catch {
		return file;
	}
};

const VOICES_TIMEOUT_MS = 1500;

interface VoiceLike {
	lang: string;
	localService: boolean;
}

const normLang = (lang: string) => lang.toLowerCase().replace("_", "-");

/**
 * Best voice for a BCP-47 code: exact language-region match first, then the
 * same language in another region; on-device voices before network ones,
 * which can fail silently. Null if the device has no voice for the language.
 */
export const pickVoice = <V extends VoiceLike>(
	voices: readonly V[],
	code: string
): V | null => {
	const want = normLang(code);
	const [base] = want.split("-");
	const best = (list: V[]) => list.find((v) => v.localService) ?? list[0];
	return (
		best(voices.filter((v) => normLang(v.lang) === want)) ??
		best(voices.filter((v) => normLang(v.lang).split("-")[0] === base)) ??
		null
	);
};

export const hasVoiceFor = (code: string) =>
	pickVoice(speechSynthesis.getVoices(), code) !== null;

/** Chrome fills the voice list asynchronously; wait briefly for it. */
const loadVoices = () => {
	const now = speechSynthesis.getVoices();
	if (now.length > 0) {
		return Promise.resolve(now);
	}
	return new Promise<SpeechSynthesisVoice[]>((resolve) => {
		const done = () => {
			speechSynthesis.removeEventListener("voiceschanged", done);
			resolve(speechSynthesis.getVoices());
		};
		speechSynthesis.addEventListener("voiceschanged", done);
		setTimeout(done, VOICES_TIMEOUT_MS);
	});
};

/**
 * Queue texts to be spoken in order, replacing anything already playing.
 * The voice is chosen explicitly: with only `lang` set, Chrome often falls
 * back to the default (English) voice, which mangles Hindi and other scripts.
 */
export const speak = async (
	lines: { text: string; lang: string }[],
	rate: number
) => {
	speechSynthesis.cancel();
	const voices = await loadVoices();
	for (const { text, lang } of lines) {
		const utterance = new SpeechSynthesisUtterance(text);
		const voice = pickVoice(voices, lang);
		utterance.lang = voice?.lang ?? lang;
		if (voice) {
			utterance.voice = voice;
		}
		utterance.rate = rate;
		speechSynthesis.speak(utterance);
	}
};

export const stopSpeaking = () => speechSynthesis.cancel();

interface Recognizer {
	continuous: boolean;
	interimResults: boolean;
	lang: string;
	onend: (() => void) | null;
	onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
	onresult: ((event: SpeechRecognitionEvent) => void) | null;
	start: () => void;
	stop: () => void;
}

type RecognizerClass = new () => Recognizer;

const recognizerClass = () => {
	const w = window as unknown as {
		SpeechRecognition?: RecognizerClass;
		webkitSpeechRecognition?: RecognizerClass;
	};
	return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

export const canRecognizeSpeech = () => recognizerClass() !== null;

/**
 * Listen once in `lang`; calls onText with the running transcript and onDone
 * when the browser stops (silence, stop(), or error). Returns a stop function.
 */
export const recognizeSpeech = (
	lang: string,
	onText: (text: string) => void,
	onDone: (error?: string) => void
) => {
	const Recognition = recognizerClass();
	if (!Recognition) {
		onDone("not-supported");
		return () => undefined;
	}
	const recognizer = new Recognition();
	recognizer.lang = lang;
	recognizer.interimResults = true;
	recognizer.continuous = false;
	recognizer.onresult = (event) => {
		onText(
			Array.from(event.results)
				.map((result) => result[0]?.transcript ?? "")
				.join(" ")
				.trim()
		);
	};
	recognizer.onerror = (event) => onDone(event.error);
	recognizer.onend = () => onDone();
	recognizer.start();
	return () => recognizer.stop();
};

/**
 * Posts to an AI step at /api/vita/<action> with a timeout and one automatic
 * retry. On Vercel a request occasionally drops and never settles; aborting it
 * frees the connection so the retry is really sent. (Server actions can't be
 * aborted and run one at a time, so a retry would queue behind the hung call.)
 */
export const callApi = async <T>(
	action: "read" | "translate" | "questions" | "score" | "ask",
	body: FormData | object,
	timeoutMs: number
): Promise<T> => {
	const isForm = body instanceof FormData;
	const once = async () => {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), timeoutMs);
		try {
			const response = await fetch(`/api/vita/${action}`, {
				method: "POST",
				body: isForm ? body : JSON.stringify(body),
				headers: isForm ? undefined : { "content-type": "application/json" },
				signal: controller.signal,
			});
			if (response.status >= 500) {
				throw new Error(`Server error ${response.status}`);
			}
			return (await response.json()) as T;
		} finally {
			clearTimeout(timer);
		}
	};
	try {
		return await once();
	} catch {
		return await once();
	}
};

export const connectionLost = {
	ok: false,
	error: "Connection problem. Please check your internet and try again.",
} as const;
