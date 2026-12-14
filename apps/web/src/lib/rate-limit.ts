const WINDOW_MS = 10 * 60 * 1000;
const MAX_CALLS = 60;

const hits = new Map<string, number[]>();

// shortcut: in-memory, per server instance; move to a shared store (e.g. Upstash) if abuse shows up.
/** Returns true if `key` may make another AI call now. */
export const allowCall = (key: string, now = Date.now()) => {
	const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
	if (recent.length >= MAX_CALLS) {
		hits.set(key, recent);
		return false;
	}
	recent.push(now);
	hits.set(key, recent);
	return true;
};
