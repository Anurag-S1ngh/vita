"use client";
import Link from "next/link";

import { ModeToggle } from "./mode-toggle";

export default function Header() {
	return (
		<header className="print:hidden">
			<div className="flex flex-row items-center justify-between px-2 py-1">
				<Link className="text-xl font-semibold" href="/">
					Vita
				</Link>
				<div className="flex items-center gap-2">
					<ModeToggle />
				</div>
			</div>
			<hr />
		</header>
	);
}
