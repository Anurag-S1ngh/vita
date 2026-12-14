"use client";

import { Button } from "@vita/ui/components/button";
import { Phone, Printer } from "lucide-react";
import { Wordmark } from "@/components/header";
import { groupItems, sectionTitle } from "@/components/vita/sections";
import { CategoryHeading, PageIntro } from "@/components/vita/ui";
import type { Discharge } from "@/lib/extract";
import type { VitaSession } from "@/lib/session";
import { languages } from "@/lib/session";
import { t } from "@/lib/ui-text";

/** Emergencies and medicines matter most on the fridge; care notes stay in the app. */
const CARD_CATEGORIES = new Set([
	"emergency_sign",
	"warning_sign",
	"medication",
	"stopped_medication",
	"follow_up",
]);

export const CardStep = ({ session }: { session: VitaSession }) => {
	const discharge = session.discharge as Discharge;
	const { ui } = session;
	const code =
		languages.find((l) => l.name === session.language)?.code ?? "en-US";
	const byId = new Map(
		session.translations.flatMap((tr) =>
			"failed" in tr ? [] : [[tr.id, tr.simple] as const]
		)
	);
	const groups = groupItems(discharge.items).filter((g) =>
		CARD_CATEGORIES.has(g.category)
	);

	return (
		<div className="flex flex-col gap-8">
			<div className="print:hidden">
				<PageIntro
					actions={
						<Button onClick={() => window.print()}>
							<Printer aria-hidden /> {t(ui, "print")}
						</Button>
					}
					intro={t(ui, "cardIntro")}
					title={t(ui, "navCard")}
				/>
			</div>

			<article
				className="bg-popover flex flex-col gap-7 rounded-3xl p-6 shadow-(--shadow-float) sm:p-10 print:rounded-none print:border-2 print:border-black print:bg-white print:p-5 print:text-black print:shadow-none"
				lang={code}
			>
				<Wordmark className="text-[1.75rem]" />
				{discharge.phones.length > 0 ? (
					<div className="bg-heading text-background flex flex-wrap items-center gap-3 rounded-2xl p-5 sm:p-6 print:rounded-none print:border-2 print:border-black print:bg-white print:text-black">
						<Phone aria-hidden className="size-6" />
						<p className="text-2xl font-semibold tracking-[-0.01em] tabular-nums">
							{discharge.phones.join("  ·  ")}
						</p>
					</div>
				) : null}
				{groups.map((group) => (
					<section
						className={`flex break-inside-avoid flex-col gap-2 print:border-l-8 print:pl-4 ${group.tone}`}
						key={group.category}
					>
						<CategoryHeading dot={group.dot}>
							{sectionTitle(session, group.category)}
						</CategoryHeading>
						<ul
							className="text-heading marker:text-taupe flex list-disc flex-col gap-1.5 pl-[2.6rem] text-lg leading-[1.45]"
							dir="auto"
						>
							{group.items.map((item) => (
								<li key={item.id}>{byId.get(item.id) ?? item.sourceText}</li>
							))}
						</ul>
					</section>
				))}
				<p
					className="text-muted-foreground border-t pt-5 text-sm print:text-xs print:text-black"
					lang="en"
				>
					Made with Vita from the hospital's discharge papers. If anything
					differs from your papers, follow your papers and your care team.
					Emergency: 911.
				</p>
			</article>
		</div>
	);
};
