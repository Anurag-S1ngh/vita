import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "@vita/ui/lib/utils";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";

/*
 * Espresso is the action colour: `default` is the filled button,
 * `secondary` the sand companion, `ghost` quiet navigation.
 */
const buttonCva = cva(
	"group/button aria-invalid:border-destructive inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent font-sans font-medium tracking-[-0.04em] whitespace-nowrap transition-[background-color,color,border-color,transform] duration-200 ease-(--ease-standard) select-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
	{
		variants: {
			variant: {
				default:
					"bg-primary text-primary-foreground hover:bg-primary-hover focus-visible:bg-primary-hover",
				secondary:
					"bg-secondary text-secondary-foreground hover:bg-secondary-hover aria-expanded:bg-secondary-hover",
				outline:
					"border-border text-foreground hover:bg-hover aria-expanded:bg-hover bg-transparent",
				pill: "bg-secondary text-secondary-foreground hover:bg-secondary-hover aria-expanded:bg-secondary-hover rounded-full",
				ghost:
					"text-foreground hover:bg-hover aria-expanded:bg-hover rounded-md",
				destructive:
					"bg-destructive hover:bg-destructive/90 text-white dark:text-black",
				link: "text-foreground rounded-sm underline decoration-dashed decoration-1 underline-offset-4 hover:decoration-solid",
			},
			size: {
				default: "h-10 gap-2 px-4 text-[0.9375rem]",
				xs: "h-7 gap-1 rounded-md px-2.5 text-[0.8125rem] [&_svg:not([class*='size-'])]:size-3.5",
				sm: "h-9 gap-1.5 px-3.5 text-sm pointer-coarse:h-11",
				lg: "h-11 gap-2 px-5 text-base",
				/* Header controls: compact with a mouse, 44px where fingers tap. */
				nav: "h-9 gap-1.5 px-3 text-sm pointer-coarse:h-11",
				icon: "size-10",
				"icon-xs": "size-7 rounded-md [&_svg:not([class*='size-'])]:size-3.5",
				"icon-sm": "size-9 pointer-coarse:size-11",
				"icon-lg": "size-11 [&_svg:not([class*='size-'])]:size-5",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	}
);

/** Variant classes, merged so a variant's radius or border wins over the base. */
const buttonVariants = (props?: Parameters<typeof buttonCva>[0]) =>
	cn(buttonCva(props));

function Button({
	className,
	variant = "default",
	size = "default",
	...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonCva>) {
	return (
		<ButtonPrimitive
			className={buttonVariants({ variant, size, className })}
			data-slot="button"
			{...props}
		/>
	);
}

export { Button, buttonVariants };
