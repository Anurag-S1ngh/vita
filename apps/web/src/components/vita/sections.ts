import type { DischargeItem, ItemCategory } from "@/lib/extract";
import type { VitaSession } from "@/lib/session";

/** Display order and labels; emergencies first because they matter most. */
export const sections: {
	category: ItemCategory;
	/** Dot colour beside the heading. */
	dot: string;
	title: string;
	/** Left rule, used where a section must stay identifiable in print. */
	tone: string;
}[] = [
	{
		category: "emergency_sign",
		title: "Call 911 if",
		dot: "bg-tone-emergency",
		tone: "border-tone-emergency",
	},
	{
		category: "warning_sign",
		title: "Call your care team if",
		dot: "bg-tone-warning",
		tone: "border-tone-warning",
	},
	{
		category: "medication",
		title: "Medicines to take",
		dot: "bg-tone-medication",
		tone: "border-tone-medication",
	},
	{
		category: "stopped_medication",
		title: "Medicines to STOP",
		dot: "bg-tone-stopped",
		tone: "border-tone-stopped",
	},
	{
		category: "care",
		title: "Care at home",
		dot: "bg-tone-care",
		tone: "border-tone-care",
	},
	{
		category: "follow_up",
		title: "Appointments",
		dot: "bg-tone-follow-up",
		tone: "border-tone-follow-up",
	},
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
