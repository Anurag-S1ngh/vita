import { expect, test } from "bun:test";
import type { DischargeItem, ItemCategory } from "@/lib/extract";
import { pickTeachBackItems } from "@/lib/teach-back";

const item = (id: string, category: ItemCategory): DischargeItem => ({
	id,
	category,
	sourceLine: 1,
	sourceText: id,
});

test("covers each risk category before repeating one, highest risk first", () => {
	const items = [
		item("care1", "care"),
		item("med1", "medication"),
		item("med2", "medication"),
		item("er1", "emergency_sign"),
		item("er2", "emergency_sign"),
		item("warn1", "warning_sign"),
		item("stop1", "stopped_medication"),
	];
	expect(pickTeachBackItems(items, 6).map((i) => i.id)).toEqual([
		"er1",
		"stop1",
		"warn1",
		"med1",
		"care1",
		"er2",
	]);
});

test("returns everything when there are fewer items than the limit", () => {
	expect(pickTeachBackItems([item("a", "care")], 6)).toHaveLength(1);
});
