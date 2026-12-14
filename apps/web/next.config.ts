import { varlockNextConfigPlugin } from "@varlock/nextjs-integration/plugin";

const withVarlock = varlockNextConfigPlugin();

import type { NextConfig } from "next";

import { withPwa } from "./pwa.config";

const nextConfig: NextConfig = {
	typedRoutes: true,
	reactCompiler: true,
	transpilePackages: ["shiki"],
	experimental: {
		// Photos are downscaled client-side; this leaves room for originals that are not.
		serverActions: { bodySizeLimit: "5mb" },
	},
};

export default withVarlock(withPwa(nextConfig));
