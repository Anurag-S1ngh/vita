import {
	askVita,
	prepareQuestions,
	readDischarge,
	scoreAnswer,
	translateDischarge,
} from "@/app/actions";

/*
 * Plain HTTP entry point for the AI steps. Server actions run one at a time,
 * so a request that hangs blocks the retry behind it; a fetch to this route
 * can be aborted and retried. Validation and rate limits live in actions.ts.
 */
const handlers: Record<string, (request: Request) => Promise<unknown>> = {
	read: async (request) => readDischarge(await request.formData()),
	translate: async (request) => translateDischarge(await request.json()),
	questions: async (request) => prepareQuestions(await request.json()),
	score: async (request) => scoreAnswer(await request.json()),
	ask: async (request) => askVita(await request.json()),
};

export const POST = async (
	request: Request,
	{ params }: { params: Promise<{ action: string }> }
) => {
	const handler = handlers[(await params).action];
	if (!handler) {
		return Response.json({ ok: false, error: "Not found." }, { status: 404 });
	}
	try {
		return Response.json(await handler(request));
	} catch {
		// Malformed body; the actions themselves never throw.
		return Response.json(
			{ ok: false, error: "Something in the request is not valid." },
			{ status: 400 }
		);
	}
};
