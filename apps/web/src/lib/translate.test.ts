import { expect, test } from "bun:test";
import { isValidTranslation, parseUiReply } from "@/lib/translate";

const source =
	"Limit salt to less than 2,000 mg per day. Call 911 if chest pain.";

test("accepts a translation that keeps every number", () => {
	expect(
		isValidTranslation(source, {
			simple:
				"Usa menos de 2000 mg de sal al día. Llama al 911 si te duele el pecho.",
			backTranslation:
				"Use less than 2000 mg of salt a day. Call 911 if your chest hurts.",
		})
	).toBe(true);
});

test("rejects a dropped number, chatter, or an empty field", () => {
	const good =
		"Use less than 2000 mg of salt a day. Call 911 if your chest hurts.";
	expect(
		isValidTranslation(source, {
			simple: "x",
			backTranslation: "Use less salt. Call 911.",
		})
	).toBe(false);
	expect(
		isValidTranslation(source, {
			simple: "Your rewrite and backTranslation are ready.",
			backTranslation: good,
		})
	).toBe(false);
	expect(
		isValidTranslation(source, {
			simple: "**Hindi rewrite:** ...",
			backTranslation: good,
		})
	).toBe(false);
	expect(isValidTranslation(source, { simple: "x", backTranslation: "" })).toBe(
		false
	);
});

test("UI reply keeps known keys and drops lines that lost a number", () => {
	expect(
		parseUiReply(
			[
				"back|Atrás",
				"emergency|En una emergencia, llame al servicio.",
				"madeUp|x",
				"chatter",
			].join("\n")
		)
	).toEqual({ back: "Atrás" });
});
