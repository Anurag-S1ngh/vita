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

export const hasVoiceFor = (code: string) => {
	const [prefix] = code.split("-");
	return speechSynthesis.getVoices().some((v) => v.lang.startsWith(prefix));
};

/** Queue texts to be spoken in order, replacing anything already playing. */
export const speak = (
	lines: { text: string; lang: string }[],
	rate: number
) => {
	speechSynthesis.cancel();
	for (const { text, lang } of lines) {
		const utterance = new SpeechSynthesisUtterance(text);
		utterance.lang = lang;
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
 * Calls a server action with a timeout and one automatic retry. On Vercel a
 * request occasionally drops (status 0) and never settles; a retry succeeds.
 */
export const callAction = async <T>(
	run: () => Promise<T>,
	timeoutMs: number
): Promise<T> => {
	const once = () =>
		Promise.race([
			run(),
			new Promise<never>((_, reject) =>
				setTimeout(() => reject(new Error("timeout")), timeoutMs)
			),
		]);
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
