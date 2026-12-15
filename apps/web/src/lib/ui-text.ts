/** Caregiver-facing UI text, translated once per language. The nurse summary stays English. */
export const uiText = {
	back: "Back",
	deleteAll: "Delete everything",
	listenTitle: "Your instructions",
	listenIntro:
		'Tap the speaker to listen. Open "Check in English" to see what Vita wrote and the original line from your papers.',
	readSlowly: "Read slowly",
	stop: "Stop",
	playAll: "Play all",
	readAloud: "Read this aloud",
	checkEnglish: "Check in English",
	noVoice:
		"This browser can't read this language aloud on this device. You can still read the text, or try another browser or a phone.",
	couldNotTranslate:
		"Vita could not translate this one safely, so it shows the original. Ask your care team if it is unclear.",
	questionsCall: "Questions? Call your care team",
	notAdvice:
		"Vita is a communication aid, not medical advice. If anything here differs from your papers or what your care team said, follow your care team.",
	navCheck: "Check my understanding",
	navAsk: "Ask a question",
	navCard: "Fridge card",
	teachTitle: "Check your understanding",
	teachIntro:
		"Answer in your own words. This is not a test of you — it checks that your papers and Vita explained things clearly.",
	preparing: "Preparing a few questions…",
	noQuestion: "Vita could not prepare this question. Skip to the next one.",
	tapToAnswer: "Tap and say your answer",
	stopListening: "Stop listening",
	noMic:
		"Voice answers are not available in this browser. Please type your answer.",
	micFailed: "The microphone did not work. You can type your answer instead.",
	yourAnswer: "Your answer (you can type or fix it)",
	checkAnswer: "Check my answer",
	skip: "Skip",
	understood: "That's right.",
	partial: "Almost — one detail is missing.",
	misunderstood: "Not quite. Listen to the instruction again.",
	dangerous: "Stop — doing this could be dangerous.",
	instructionSays: "The instruction says:",
	callCareTeam: "Call your care team",
	tryAgain: "Try again",
	nextQuestion: "Next question",
	seeSummary: "See summary",
	askTitle: "Ask about your papers",
	askIntro:
		"Vita answers only from your discharge papers and shows where it found the answer. If your papers don't say, Vita will tell you to call your care team.",
	askLabel: "Your question",
	askButton: "Ask Vita",
	askPlaceholder: "e.g. Can she take Tylenol with this?",
	askRefusal:
		"Your discharge papers don't answer this, so Vita won't guess. Please ask your care team.",
	fromPapers: "From your papers:",
	line: "Line",
	forNurse: "For your nurse (in English)",
	emergency:
		"In an emergency, call 911. Vita is a communication aid, not medical advice.",
	cardIntro: "Print this page and keep it where everyone can see it.",
	print: "Print",
	footerTagline: "Discharge instructions, in words your family understands.",
} as const;

export type UiKey = keyof typeof uiText;
export type UiTranslations = Partial<Record<UiKey, string>>;

export const isUiKey = (key: string): key is UiKey => key in uiText;

/** Translated text for `key`, or the English original. */
export const t = (ui: UiTranslations | undefined, key: UiKey) =>
	ui?.[key] ?? uiText[key];
