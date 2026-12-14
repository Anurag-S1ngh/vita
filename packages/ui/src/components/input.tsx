import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "@vita/ui/lib/utils";
import type * as React from "react";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
	return (
		<InputPrimitive
			className={cn(
				"border-input file:text-foreground placeholder:text-taupe hover:border-foreground/35 focus-visible:border-ring aria-invalid:border-destructive bg-background h-11 w-full min-w-0 rounded-lg border px-3.5 py-2 text-base tracking-[-0.02em] transition-colors duration-200 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
				className
			)}
			data-slot="input"
			type={type}
			{...props}
		/>
	);
}

export { Input };
