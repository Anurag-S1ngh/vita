"use client";

import { Button } from "@vita/ui/components/button";
import { Phone, Printer } from "lucide-react";
import { groupItems, sectionTitle } from "@/components/vita/sections";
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
		<div className="flex flex-col gap-4">
			<div className="flex items-center justify-between gap-4 print:hidden">
				<div>
					<h1 className="text-2xl font-semibold">{t(ui, "navCard")}</h1>
					<p className="text-muted-foreground text-sm">{t(ui, "cardIntro")}</p>
				</div>
				<Button onClick={() => window.print()}>
					<Printer aria-hidden /> {t(ui, "print")}
				</Button>
			</div>

			<article
				className="border-foreground flex flex-col gap-4 border-2 p-5 print:border-black print:text-black"
				lang={code}
			>
				{discharge.phones.length > 0 ? (
					<div className="border-foreground flex flex-wrap items-center gap-3 border-2 p-3 print:border-black">
						<Phone aria-hidden className="size-6" />
						<p className="text-2xl font-bold">
							{discharge.phones.join("  ·  ")}
						</p>
					</div>
				) : null}
				{groups.map((group) => (
					<section
						className={`flex flex-col gap-1 border-l-8 pl-3 ${group.tone} break-inside-avoid`}
						key={group.category}
					>
						<h2 className="text-xl font-bold" dir="auto">
							{sectionTitle(session, group.category)}
						</h2>
						<ul
							className="flex list-disc flex-col gap-1 pl-5 text-lg"
							dir="auto"
						>
							{group.items.map((item) => (
								<li key={item.id}>{byId.get(item.id) ?? item.sourceText}</li>
							))}
						</ul>
					</section>
				))}
				<p className="text-xs" lang="en">
					Made with Vita from the hospital's discharge papers. If anything
					differs from your papers, follow your papers and your care team.
					Emergency: 911.
				</p>
			</article>
		</div>
	);
};
