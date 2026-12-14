"use server";

import { z } from "zod";
import { extractDischarge } from "@/lib/extract";
import { readingLevels, translateItems } from "@/lib/translate";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_ITEMS = 60;
const MAX_ITEM_CHARS = 1000;

export const readDischarge = async (formData: FormData) => {
	const file = formData.get("image");
	if (!(file instanceof File) || file.size === 0) {
		return {
			ok: false,
			error: "Please choose a photo of the papers.",
		} as const;
	}
	if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) {
		return {
			ok: false,
			error: "Use a JPG, PNG or WebP photo under 4 MB.",
		} as const;
	}
	try {
		const data = await extractDischarge(
			new Uint8Array(await file.arrayBuffer()),
			file.type,
			crypto.randomUUID()
		);
		if (data.items.length === 0) {
			return {
				ok: false,
				error:
					"No instructions found. Try a clearer, flatter photo in good light.",
			} as const;
		}
		return { ok: true, data } as const;
	} catch {
		return {
			ok: false,
			error: "Could not read the papers. Please try again.",
		} as const;
	}
};

const translateInput = z.object({
	items: z
		.array(
			z.object({
				id: z.string().max(20),
				text: z.string().min(1).max(MAX_ITEM_CHARS),
			})
		)
		.min(1)
		.max(MAX_ITEMS),
	language: z.string().min(2).max(40),
	level: z.enum(Object.keys(readingLevels) as [keyof typeof readingLevels]),
	sessionId: z.string().max(64),
});

export const translateDischarge = async (
	input: z.infer<typeof translateInput>
) => {
	const parsed = translateInput.safeParse(input);
	if (!parsed.success) {
		return {
			ok: false,
			error: "Something in the instructions is not valid.",
		} as const;
	}
	const { items, language, level, sessionId } = parsed.data;
	try {
		return {
			ok: true,
			data: await translateItems(items, language, level, sessionId),
		} as const;
	} catch {
		return {
			ok: false,
			error: "Translation failed. Please try again.",
		} as const;
	}
};
