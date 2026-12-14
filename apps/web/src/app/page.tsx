"use client";

import { Button } from "@vita/ui/components/button";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { ListenStep } from "@/components/vita/listen-step";
import { ReviewStep } from "@/components/vita/review-step";
import { UploadStep } from "@/components/vita/upload-step";
import type { Step, VitaSession } from "@/lib/session";
import {
	clearSession,
	loadSession,
	newSession,
	saveSession,
} from "@/lib/session";

const previousStep: Record<Step, Step | null> = {
	upload: null,
	review: "upload",
	listen: "review",
};

export default function Home() {
	// null until mounted: the session lives in localStorage, which the server can't see.
	const [session, setSession] = useState<VitaSession | null>(null);

	useEffect(() => setSession(loadSession() ?? newSession()), []);

	if (!session) {
		return null;
	}

	const update = (patch: Partial<VitaSession>) => {
		const next = { ...session, ...patch };
		saveSession(next);
		setSession(next);
	};

	const deleteAll = () => {
		clearSession();
		setSession(newSession());
	};

	const back = previousStep[session.step];

	return (
		<main className="container mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
			{session.step !== "upload" && (
				<nav className="flex items-center justify-between">
					{back ? (
						<Button onClick={() => update({ step: back })} variant="ghost">
							<ArrowLeft aria-hidden /> Back
						</Button>
					) : null}
					<Button onClick={deleteAll} variant="destructive">
						<Trash2 aria-hidden /> Delete everything
					</Button>
				</nav>
			)}

			{session.step === "upload" && (
				<UploadStep
					onRead={(discharge) =>
						update({ discharge, translations: [], step: "review" })
					}
				/>
			)}
			{session.step === "review" && (
				<ReviewStep
					onChange={update}
					onTranslated={(translations) =>
						update({ translations, step: "listen" })
					}
					session={session}
				/>
			)}
			{session.step === "listen" && <ListenStep session={session} />}
		</main>
	);
}
