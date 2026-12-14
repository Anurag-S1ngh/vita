import type { Discharge } from "@/lib/extract";
import type { TeachBack } from "@/lib/teach-back";
import type {
	FailedTranslation,
	ReadingLevel,
	Translation,
} from "@/lib/translate";
import type { UiTranslations } from "@/lib/ui-text";

/** Languages offered for translation; `code` picks the device's speech voice. */
export const languages = [
	{ name: "English (simplified)", native: "English", code: "en-US" },
	{ name: "Spanish", native: "Español", code: "es-ES" },
	{ name: "Hindi", native: "हिन्दी", code: "hi-IN" },
	{ name: "Chinese (Simplified)", native: "中文", code: "zh-CN" },
	{ name: "Tagalog", native: "Tagalog", code: "fil-PH" },
	{ name: "Vietnamese", native: "Tiếng Việt", code: "vi-VN" },
	{ name: "Arabic", native: "العربية", code: "ar-SA" },
	{ name: "French", native: "Français", code: "fr-FR" },
	{ name: "Korean", native: "한국어", code: "ko-KR" },
	{ name: "Russian", native: "Русский", code: "ru-RU" },
	{ name: "Portuguese", native: "Português", code: "pt-BR" },
	{ name: "Bengali", native: "বাংলা", code: "bn-IN" },
	{ name: "Urdu", native: "اردو", code: "ur-PK" },
	{ name: "Punjabi", native: "ਪੰਜਾਬੀ", code: "pa-IN" },
	{ name: "Tamil", native: "தமிழ்", code: "ta-IN" },
	{ name: "Telugu", native: "తెలుగు", code: "te-IN" },
	{ name: "Marathi", native: "मराठी", code: "mr-IN" },
	{ name: "Gujarati", native: "ગુજરાતી", code: "gu-IN" },
	{ name: "Haitian Creole", native: "Kreyòl ayisyen", code: "ht-HT" },
	{ name: "Japanese", native: "日本語", code: "ja-JP" },
	{ name: "German", native: "Deutsch", code: "de-DE" },
	{ name: "Polish", native: "Polski", code: "pl-PL" },
	{ name: "Persian", native: "فارسی", code: "fa-IR" },
	{ name: "Somali", native: "Soomaali", code: "so-SO" },
	{ name: "Swahili", native: "Kiswahili", code: "sw-KE" },
] as const;

export type Step =
	| "upload"
	| "review"
	| "listen"
	| "teach"
	| "summary"
	| "ask"
	| "card";

export interface TeachBackQuestion {
	id: string;
	/** In the caregiver's language; null if Vita could not write one. */
	question: string | null;
}

export interface TeachBackResult extends TeachBack {
	answer: string;
	at: string;
	id: string;
}

export interface AskTurn {
	answer: string | null;
	lines: number[];
	question: string;
}

export interface VitaSession {
	asks: AskTurn[];
	discharge: Discharge | null;
	id: string;
	language: string;
	level: ReadingLevel;
	questions: TeachBackQuestion[];
	results: TeachBackResult[];
	step: Step;
	translations: (Translation | FailedTranslation)[];
	ui: UiTranslations;
}

const KEY = "vita.session";

export const newSession = (): VitaSession => ({
	id: crypto.randomUUID(),
	step: "upload",
	discharge: null,
	language: "Spanish",
	level: "very-simple",
	translations: [],
	questions: [],
	results: [],
	asks: [],
	ui: {},
});

// shortcut: localStorage (text only, a few KB); move to IndexedDB if we ever store images.
export const loadSession = (): VitaSession | null => {
	try {
		const raw = localStorage.getItem(KEY);
		// Spread over defaults so sessions saved by older versions still load.
		return raw
			? { ...newSession(), ...(JSON.parse(raw) as VitaSession) }
			: null;
	} catch {
		return null;
	}
};

export const saveSession = (session: VitaSession) =>
	localStorage.setItem(KEY, JSON.stringify(session));

export const clearSession = () => localStorage.removeItem(KEY);
