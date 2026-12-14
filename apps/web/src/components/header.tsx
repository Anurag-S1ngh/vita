"use client";
import { cn } from "@vita/ui/lib/utils";
import Link from "next/link";
import type { ReactNode } from "react";

import { ModeToggle } from "./mode-toggle";

/** Serif wordmark; Vita has no symbol, the name is the logo. */
export const Wordmark = ({ className }: { className?: string }) => (
	<span
		className={cn(
			"text-heading font-serif text-[2rem] leading-none font-normal tracking-[-0.05em]",
			className
		)}
		lang="en"
	>
		Vita
	</span>
);

interface HeaderProps {
	/** Language of the labels once the UI is translated. */
	lang?: string;
	/** Left side: section links on the start page, "Back" later on. */
	left?: ReactNode;
	/** Actions before the theme button on the right. */
	right?: ReactNode;
}

/** Links left, wordmark centred, actions right, on the cream page colour. */
export default function Header({ left, right, lang }: HeaderProps) {
	return (
		<header
			className="bg-band/85 sticky top-0 z-50 backdrop-blur-lg print:hidden"
			lang={lang}
		>
			<div className="mx-auto flex h-[72px] w-full max-w-[1320px] items-center justify-between gap-3 px-4 sm:h-[84px] sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-[60px]">
				{/* Section links only exist on wide screens; on phones the wordmark moves left. */}
				<div className="flex min-w-0 items-center gap-1 max-lg:has-[>nav]:hidden">
					{left}
				</div>
				<Link className="rounded-md px-1 pt-1" href="/">
					<Wordmark />
				</Link>
				<div className="flex items-center justify-end gap-1 sm:gap-2">
					{right}
					<ModeToggle />
				</div>
			</div>
		</header>
	);
}
