import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { ENV } from "@/env";

/** OpenCode Go — OpenAI-compatible chat completions endpoint. */
const opencodeGo = createOpenAICompatible({
	name: "opencodeGo",
	baseURL: "https://opencode.ai/inference/go/openai/v1",
	apiKey: ENV.OPENCODE_API_KEY,
	headers: { "User-Agent": "vita/0.1" },
	includeUsage: true,
	supportsStructuredOutputs: true,
});

/** DeepSeek V4.1 Flash: text + image input, text output (no audio). */
export const vitaModel = opencodeGo.chatModel("deepseek-v4.1-flash");

/**
 * Per-call options: low reasoning effort, plus a stable session id
 * (OpenCode Go uses `x-opencode-session` for routing and prompt caching).
 */
export function vitaCallOptions(sessionId: string) {
	return {
		headers: { "x-opencode-session": sessionId },
		providerOptions: { opencodeGo: { reasoningEffort: "low" } },
	} as const;
}
