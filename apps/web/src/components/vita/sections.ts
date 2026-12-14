import type { DischargeItem, ItemCategory } from "@/lib/extract";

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
