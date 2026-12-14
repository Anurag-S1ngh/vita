import { createDb } from "@vita/db";

import { ENV } from "./env.server";

export const db = createDb(ENV);
