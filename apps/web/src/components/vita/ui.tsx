import { buttonVariants } from "@vita/ui/components/button";
import { cn } from "@vita/ui/lib/utils";
import {
	CircleAlert,
	CircleCheck,
	Info,
	OctagonAlert,
	Phone,
	TriangleAlert,
} from "lucide-react";
import type { ReactNode } from "react";

const NON_DIAL_CHARS = /[^\d+]/gu;

/** Small sand label above a section heading ("How it works"). */
export const Tag = ({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) => (
	<span
		className={cn(
			"bg-secondary text-heading inline-flex w-fit items-center rounded-sm px-3 py-1 text-sm font-medium tracking-[-0.04em]",
			className
		)}
	>
		{children}
	</span>
);

/** Step title, intro line and optional actions. */
export const PageIntro = ({
	title,
	intro,
	meta,
	actions,
}: {
	actions?: ReactNode;
	intro?: ReactNode;
	meta?: ReactNode;
	title: ReactNode;
}) => (
	<div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
		<div className="flex max-w-[40rem] min-w-0 flex-1 basis-72 flex-col gap-4">
			{meta ? <Tag>{meta}</Tag> : null}
			<h1 className="type-page">{title}</h1>
			{intro ? <p className="type-lead">{intro}</p> : null}
		</div>
		{actions ? (
			<div className="flex shrink-0 gap-2 print:hidden">{actions}</div>
		) : null}
	</div>
);

type Tone = "danger" | "warning" | "success" | "info";

const toneStyle: Record<Tone, string> = {
	danger: "bg-destructive-tint text-heading",
	warning: "bg-warning-tint text-heading",
	success: "bg-success-tint text-heading",
	info: "bg-card text-foreground",
};

const toneIcon: Record<Tone, ReactNode> = {
	danger: <OctagonAlert aria-hidden className="text-destructive size-5" />,
	warning: <TriangleAlert aria-hidden className="text-warning size-5" />,
	success: <CircleCheck aria-hidden className="text-success size-5" />,
	info: <Info aria-hidden className="text-taupe size-5" />,
};

/** Tinted panel for safety states; the only place colour fills an app surface. */
export const Notice = ({
	tone,
	children,
	className,
	role,
	icon = true,
}: {
	children: ReactNode;
	className?: string;
	icon?: boolean;
	role?: "alert" | "status";
	tone: Tone;
}) => (
	<div
		className={cn(
			"flex gap-3 rounded-xl p-4 sm:p-5",
			toneStyle[tone],
			className
		)}
		role={role}
	>
		{icon ? <span className="mt-0.5 shrink-0">{toneIcon[tone]}</span> : null}
		<div className="flex min-w-0 flex-1 flex-col gap-3">{children}</div>
	</div>
);

export const ErrorNotice = ({ message }: { message: string }) => (
	<Notice role="alert" tone="danger">
		<p>
			<span className="sr-only">Error: </span>
			{message}
		</p>
	</Notice>
);

/** A phone number as a call button. Danger calls are red. */
export const PhoneLink = ({
	phone,
	label,
	danger = false,
}: {
	danger?: boolean;
	label?: string;
	phone: string;
}) => (
	<a
		className={cn(
			buttonVariants({ size: "lg" }),
			"tabular-nums",
			danger &&
				"bg-destructive hover:bg-destructive/90 text-white dark:text-black"
		)}
		href={`tel:${phone.replace(NON_DIAL_CHARS, "")}`}
	>
		<Phone aria-hidden /> {label ? `${label}: ` : null}
		{phone}
	</a>
);

/** Full-height waiting state for the slow AI steps: a breathing grain orb. */
export const Pending = ({ title, hint }: { hint?: string; title: string }) => (
	<div
		aria-live="polite"
		className="flex flex-col items-center gap-4 py-28 text-center"
	>
		<span
			aria-hidden
			className="grain glow-sunrise mb-3 size-20 animate-pulse rounded-full motion-reduce:animate-none"
		/>
		<p className="type-display max-w-[16em]">{title}</p>
		{hint ? <p className="type-lead">{hint}</p> : null}
	</div>
);

/** Small print under instruction screens. */
export const FinePrint = ({ children }: { children: ReactNode }) => (
	<p className="text-taupe flex items-start gap-2 text-sm">
		<CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
		<span>{children}</span>
	</p>
);

/** Category heading: a coloured dot, then the section title. */
export const CategoryHeading = ({
	dot,
	children,
	lang,
	actions,
}: {
	actions?: ReactNode;
	children: ReactNode;
	dot: string;
	lang?: string;
}) => (
	<div className="flex items-center justify-between gap-3">
		<h2 className="type-title flex items-center gap-2.5" dir="auto" lang={lang}>
			<span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", dot)} />
			{children}
		</h2>
		{actions}
	</div>
);
