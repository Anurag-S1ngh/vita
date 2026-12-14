import { Wordmark } from "@/components/header";

const REPO_URL = "https://github.com/Anurag-S1ngh/vita";

interface FooterLink {
	external?: boolean;
	href: string;
	label: string;
}

const columns: { links: FooterLink[]; title: string }[] = [
	{
		title: "Use Vita",
		links: [
			{ label: "Start with a photo", href: "/#start" },
			{ label: "How it works", href: "/#how-it-works" },
			{ label: "Questions", href: "/#faq" },
		],
	},
	{
		title: "Project",
		links: [
			{ label: "Source on GitHub", href: REPO_URL, external: true },
			{
				label: "How the AI is checked",
				href: `${REPO_URL}#how-the-ai-is-used`,
				external: true,
			},
		],
	},
	{
		title: "Safety",
		links: [
			{ label: "Built to be safe", href: "/#built-to-be-safe" },
			{ label: "Emergency: call 911", href: "tel:911" },
		],
	},
];

/**
 * App screens get a compact footer in the caregiver's language; the start
 * page's link columns point at its own sections, which don't exist there.
 */
export const AppFooter = ({
	lang,
	note,
	tagline,
}: {
	lang?: string;
	note: string;
	tagline: string;
}) => (
	<footer className="print:hidden" lang={lang}>
		<div className="text-taupe mx-auto flex w-full max-w-[46rem] flex-col gap-4 border-t px-4 pt-8 pb-10 text-sm sm:flex-row sm:items-start sm:justify-between sm:px-6">
			<div className="flex flex-col gap-2">
				<Wordmark className="text-[1.625rem]" />
				<p className="max-w-[18rem]">{tagline}</p>
			</div>
			<div className="flex flex-col gap-2 sm:items-end sm:text-right">
				<p className="max-w-[22rem]">{note}</p>
				<a
					className="text-heading hover:text-taupe w-fit rounded-sm font-medium transition-colors duration-200"
					href={REPO_URL}
					lang="en"
					rel="noopener noreferrer"
					target="_blank"
				>
					GitHub
				</a>
			</div>
		</div>
	</footer>
);

export const Footer = () => (
	<footer className="print:hidden" lang="en">
		<div className="mx-auto w-full max-w-[900px] px-4 pt-20 pb-10 sm:px-8">
			<div className="grid gap-10 sm:grid-cols-[1.2fr_1fr_1fr_1fr]">
				<div className="flex flex-col gap-3">
					<Wordmark />
					<p className="text-taupe max-w-[14rem] text-sm">
						Discharge instructions, in words your family understands.
					</p>
				</div>
				{columns.map((column) => (
					<nav
						aria-label={column.title}
						className="flex flex-col gap-3"
						key={column.title}
					>
						<p className="text-heading font-medium tracking-[-0.04em]">
							{column.title}
						</p>
						<ul className="flex flex-col gap-2.5 text-sm">
							{column.links.map((link) => (
								<li key={link.label}>
									<a
										className="hover:text-taupe rounded-sm transition-colors duration-200"
										href={link.href}
										{...(link.external
											? { rel: "noopener noreferrer", target: "_blank" }
											: {})}
									>
										{link.label}
									</a>
								</li>
							))}
						</ul>
					</nav>
				))}
			</div>
			<div className="text-taupe mt-14 flex flex-col gap-2 border-t pt-6 text-sm sm:flex-row sm:justify-between">
				<p>© 2026 Vita. A communication aid, not medical advice.</p>
				<p>Demo data is synthetic.</p>
			</div>
		</div>
	</footer>
);
