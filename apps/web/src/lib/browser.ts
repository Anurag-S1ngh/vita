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
