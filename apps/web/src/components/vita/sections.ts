import type { DischargeItem, ItemCategory } from "@/lib/extract";
import type { VitaSession } from "@/lib/session";

/** Display order and labels; emergencies first because they matter most. */
export const sections: {
	category: ItemCategory;
	title: string;
	tone: string;
}[] = [
	{ category: "emergency_sign", title: "Call 911 if", tone: "border-red-600" },
	{
		category: "warning_sign",
		title: "Call your care team if",
		tone: "border-amber-500",
	},
	{
		category: "medication",
		title: "Medicines to take",
		tone: "border-sky-600",
	},
	{
		category: "stopped_medication",
		title: "Medicines to STOP",
		tone: "border-fuchsia-600",
	},
	{ category: "care", title: "Care at home", tone: "border-emerald-600" },
	{ category: "follow_up", title: "Appointments", tone: "border-slate-500" },
];

export const groupItems = (items: DischargeItem[]) =>
	sections
		.map((section) => ({
			...section,
			items: items.filter((item) => item.category === section.category),
		}))
		.filter((section) => section.items.length > 0);

/** Translation ids for section headings, translated together with the items. */
export const sectionId = (category: ItemCategory) => `section:${category}`;

/** Heading in the caregiver's language, falling back to English. */
export const sectionTitle = (session: VitaSession, category: ItemCategory) => {
	const english =
		sections.find((s) => s.category === category)?.title ?? category;
	const translated = session.translations.find(
		(t) => t.id === sectionId(category)
	);
	return translated && !("failed" in translated) ? translated.simple : english;
};

const signAction: Partial<Record<ItemCategory, string>> = {
	emergency_sign: "Call 911 or go to the emergency room if",
	warning_sign: "Call your doctor or care team if",
};

/**
 * Sign items hold only the symptom ("Chest pain."); the action lives in the
 * heading. Questions and scoring need both, or "call 911" is lost.
 */
export const withAction = (item: DischargeItem) => {
	const action = signAction[item.category];
	// Table rows arrive as "cell | cell"; sentences translate and read aloud better.
	const text = item.sourceText.replaceAll(" | ", ". ");
	return action ? `${action}: ${text}` : text;
};
