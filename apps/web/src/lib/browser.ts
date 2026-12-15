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
const PROBE_TIMEOUT_MS = 4000;
const PROBE_CHARS = 24;
/** A real voice needs well over this per character; a broken one skips the text. */
const MIN_SECONDS_PER_CHAR = 0.025;
const MIN_PROBE_SECONDS = 0.3;
const NON_LATIN_LETTER = /(?![\p{Script=Latin}])\p{L}/u;
const DIGITS = /\p{N}/gu;
const SPACES = /\s+/gu;

interface VoiceLike {
	lang: string;
	localService: boolean;
	name: string;
}

/** Apple's character and novelty voices: fine for fun, hard to follow for instructions. */
const NOVELTY_VOICE =
	/^(?:Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Fred|Good News|Jester|Junior|Kathy|Organ|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox)\b/u;
const HIGH_QUALITY_VOICE = /\((?:Enhanced|Premium)\)/u;

const voiceRank = (v: VoiceLike) =>
	(HIGH_QUALITY_VOICE.test(v.name) ? 0 : 1) +
	(v.localService ? 0 : 2) +
	(NOVELTY_VOICE.test(v.name) ? 4 : 0);

const normLang = (lang: string) => lang.toLowerCase().replace("_", "-");

/**
 * Voices for a BCP-47 code, best first: exact language-region matches, then
 * the same language in another region. Within each group: high-quality, then
 * on-device, then network voices, with Apple's novelty voices last.
 */
export const voiceCandidates = <V extends VoiceLike>(
	voices: readonly V[],
	code: string
): V[] => {
	const want = normLang(code);
	const [base] = want.split("-");
	// Stable sort: high-quality, then on-device, then network; novelty voices last.
	const localFirst = (list: V[]) =>
		list
			.map((v, i) => ({ v, i }))
			.sort((a, b) => voiceRank(a.v) - voiceRank(b.v) || a.i - b.i)
			.map(({ v }) => v);
	return [
		...localFirst(voices.filter((v) => normLang(v.lang) === want)),
		...localFirst(
			voices.filter(
				(v) =>
					normLang(v.lang) !== want && normLang(v.lang).split("-")[0] === base
			)
		),
	];
};

/** The first candidate, or null if the device has no voice for the language. */
export const pickVoice = <V extends VoiceLike>(
	voices: readonly V[],
	code: string
): V | null => voiceCandidates(voices, code)[0] ?? null;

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
 * The words used to test a voice: the start of the real text without digits,
 * because a voice that can't read the script still reads the numbers.
 */
export const probeSample = (text: string) =>
	text.replace(DIGITS, " ").replace(SPACES, " ").trim().slice(0, PROBE_CHARS);

/** True if a voice took long enough to have really read `sample`. */
export const soundsRead = (sample: string, seconds: number) =>
	seconds >=
	Math.max(MIN_PROBE_SECONDS, [...sample].length * MIN_SECONDS_PER_CHAR);

const verified = new Map<string, boolean>();

/**
 * Silently checks that a voice really reads this script. Chromium on macOS,
 * for example, lists the Hindi voice "Lekha" but only reads the digits in
 * Devanagari text. Null means inconclusive (interrupted or timed out).
 */
const probeVoice = (voice: SpeechSynthesisVoice, sample: string) =>
	new Promise<boolean | null>((resolve) => {
		const utterance = new SpeechSynthesisUtterance(sample);
		utterance.voice = voice;
		utterance.lang = voice.lang;
		utterance.volume = 0;
		let started = performance.now();
		const timer = setTimeout(() => resolve(null), PROBE_TIMEOUT_MS);
		utterance.onstart = () => {
			started = performance.now();
		};
		utterance.onend = () => {
			clearTimeout(timer);
			resolve(soundsRead(sample, (performance.now() - started) / 1000));
		};
		utterance.onerror = (event) => {
			clearTimeout(timer);
			resolve(
				event.error === "interrupted" || event.error === "canceled"
					? null
					: false
			);
		};
		speechSynthesis.speak(utterance);
	});

/** A voice that can read `text` in `lang`, testing non-Latin scripts once per voice. */
const workingVoice = async (
	voices: SpeechSynthesisVoice[],
	lang: string,
	text: string
) => {
	const candidates = voiceCandidates(voices, lang);
	const sample = probeSample(text);
	if (!NON_LATIN_LETTER.test(sample)) {
		return candidates[0] ?? null;
	}
	for (const voice of candidates) {
		const key = `${voice.voiceURI}|${voice.lang}`;
		if (!verified.has(key)) {
			// biome-ignore lint/performance/noAwaitInLoops: voices share one speech channel, so they are tested one at a time
			const ok = await probeVoice(voice, sample);
			if (ok === null) {
				return voice;
			}
			verified.set(key, ok);
		}
		if (verified.get(key)) {
			return voice;
		}
	}
	return null;
};

/**
 * Whether this device can read `sample` aloud in `lang`. Run it before the
 * user taps play so the first tap doesn't wait for the check.
 */
export const canSpeak = async (lang: string, sample: string) => {
	const voices = await loadVoices();
	return (await workingVoice(voices, lang, sample)) !== null;
};

/**
 * Queue texts to be spoken in order, replacing anything already playing.
 * Each line gets a voice that was checked to read its script; lines with no
 * working voice are skipped rather than read as stray numbers. Resolves to
 * false if any line was skipped.
 */
export const speak = async (
	lines: { text: string; lang: string }[],
	rate: number
) => {
	speechSynthesis.cancel();
	const voices = await loadVoices();
	let allSpoken = true;
	for (const { text, lang } of lines) {
		// biome-ignore lint/performance/noAwaitInLoops: lines must be queued in order on one speech channel
		const voice = await workingVoice(voices, lang, text);
		if (!voice) {
			allSpoken = false;
			continue;
		}
		const utterance = new SpeechSynthesisUtterance(text);
		utterance.voice = voice;
		utterance.lang = voice.lang;
		utterance.rate = rate;
		speechSynthesis.speak(utterance);
	}
	return allSpoken;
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
