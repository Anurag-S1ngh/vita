import { devToolsMiddleware } from "@ai-sdk/devtools";
import type { UIMessage } from "ai";
import {
	convertToModelMessages,
	createUIMessageStreamResponse,
	streamText,
	toUIMessageStream,
	wrapLanguageModel,
} from "ai";
import { vitaCallOptions, vitaModel } from "@/lib/ai";

export const maxDuration = 30;

export async function POST(req: Request) {
	const { id, messages }: { id?: string; messages: UIMessage[] } =
		await req.json();

	const model = wrapLanguageModel({
		model: vitaModel,
		middleware: devToolsMiddleware(),
	});
	const result = streamText({
		model,
		messages: await convertToModelMessages(messages),
		...vitaCallOptions(id ?? crypto.randomUUID()),
	});

	return createUIMessageStreamResponse({
		stream: toUIMessageStream({ stream: result.stream }),
	});
}
