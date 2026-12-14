import { cn } from "@vita/ui/lib/utils";
import type * as React from "react";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
	return (
		<textarea
			className={cn(
				"border-input placeholder:text-taupe hover:border-foreground/35 focus-visible:border-ring aria-invalid:border-destructive bg-background flex field-sizing-content min-h-24 w-full resize-none rounded-xl border px-4 py-3 text-base leading-normal transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50",
				className
			)}
			data-slot="textarea"
			{...props}
		/>
	);
}

export { Textarea };
