import type { Metadata, Viewport } from "next";
import { Geist, Halant } from "next/font/google";

import "../index.css";
import Providers from "@/components/providers";
import PwaRegistration from "@/components/pwa-registration";

const geist = Geist({
	variable: "--font-geist",
	subsets: ["latin", "latin-ext", "vietnamese", "cyrillic"],
});

/** Serif for headlines; it also covers Devanagari (Hindi, Marathi). */
const halant = Halant({
	variable: "--font-halant",
	weight: ["400", "500"],
	subsets: ["latin", "latin-ext", "devanagari"],
});

export const metadata: Metadata = {
	title: "Vita — discharge instructions you understand",
	description:
		"Photograph hospital discharge papers and hear them in simple words, in your language.",
};

export const viewport: Viewport = {
	themeColor: [
		{ media: "(prefers-color-scheme: light)", color: "#faf6f0" },
		{ media: "(prefers-color-scheme: dark)", color: "#16100b" },
	],
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body className={`${geist.variable} ${halant.variable} antialiased`}>
				<PwaRegistration />

				<Providers>
					<div className="grid min-h-svh grid-rows-[auto_1fr_auto]">
						{children}
					</div>
				</Providers>
			</body>
		</html>
	);
}
