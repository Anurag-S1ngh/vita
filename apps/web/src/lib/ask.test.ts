import { expect, test } from "bun:test";
import { parseAskReply } from "@/lib/ask";

test("parses a cited answer and drops out-of-range lines", () => {
	expect(parseAskReply("LINES: 3, 12, 99\nTake it every morning.", 20)).toEqual(
		{
			answer: "Take it every morning.",
			lines: [3, 12],
		}
	);
});

test("treats refusals and malformed replies as not found", () => {
	expect(parseAskReply("NOT_FOUND", 20)).toBeNull();
	expect(parseAskReply("Yes, Tylenol is fine.", 20)).toBeNull();
	expect(parseAskReply("LINES: 4\n", 20)).toBeNull();
	expect(parseAskReply("LINES: 99\nSomething.", 20)).toBeNull();
	expect(parseAskReply("LINES: 2\nNOT_FOUND", 20)).toBeNull();
});
