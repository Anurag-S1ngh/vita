"use client";

import { Button } from "@vita/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@vita/ui/components/dropdown-menu";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ModeToggle() {
	const { setTheme } = useTheme();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={<Button className="relative" size="icon-sm" variant="ghost" />}
			>
				<Sun
					aria-hidden
					className="size-4 scale-100 transition-[scale,opacity] duration-300 dark:scale-0 dark:opacity-0"
				/>
				<Moon
					aria-hidden
					className="absolute size-4 scale-0 opacity-0 transition-[scale,opacity] duration-300 dark:scale-100 dark:opacity-100"
				/>
				<span className="sr-only">Toggle theme</span>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-36">
				<DropdownMenuItem onClick={() => setTheme("light")}>
					<Sun aria-hidden /> Light
				</DropdownMenuItem>
				<DropdownMenuItem onClick={() => setTheme("dark")}>
					<Moon aria-hidden /> Dark
				</DropdownMenuItem>
				<DropdownMenuItem onClick={() => setTheme("system")}>
					<Monitor aria-hidden /> System
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
