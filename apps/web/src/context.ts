import type { Context as ApiContext } from "@vita/api/context";
import type { NextRequest } from "next/server";

import { db } from "./services";

export function createContext(_req: NextRequest): Promise<ApiContext> {
	return Promise.resolve({
		db,
	});
}

export type Context = Awaited<ReturnType<typeof createContext>>;
