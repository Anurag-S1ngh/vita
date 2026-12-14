"use client";

import { Button } from "@vita/ui/components/button";
import { Camera, FileImage, Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { readDischarge } from "@/app/actions";
import { callAction, connectionLost, shrinkImage } from "@/lib/browser";
import type { Discharge } from "@/lib/extract";

const samples = [
	{ file: "heart-failure", label: "Heart failure" },
	{ file: "knee-surgery", label: "Knee surgery" },
	{ file: "diabetes", label: "Diabetes / insulin" },
];

export const UploadStep = ({
	onRead,
}: {
	onRead: (discharge: Discharge) => void;
}) => {
	const [error, setError] = useState<string | null>(null);
	const [pending, startTransition] = useTransition();

	const submit = (image: Blob) =>
		startTransition(async () => {
			setError(null);
			const body = new FormData();
			body.set("image", await shrinkImage(image), "discharge.jpg");
			const result = await callAction(() => readDischarge(body), 90_000).catch(
				() => connectionLost
			);
			if (result.ok) {
				onRead(result.data);
			} else {
				setError(result.error);
			}
		});

	const onFile = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = "";
		if (file) {
			submit(file);
		}
	};

	const trySample = (file: string) =>
		startTransition(async () => {
			const response = await fetch(`/samples/${file}.png`);
			submit(await response.blob());
		});

	if (pending) {
		return (
			<div
				aria-live="polite"
				className="flex flex-col items-center gap-3 py-20 text-center"
			>
				<Loader2 aria-hidden className="size-8 animate-spin" />
				<p className="text-lg font-medium">Reading your discharge papers…</p>
				<p className="text-muted-foreground text-sm">
					This takes about 20–40 seconds.
				</p>
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-2">
				<h1 className="text-3xl font-semibold">
					Understand your discharge papers
				</h1>
				<p className="text-muted-foreground text-lg">
					Take a photo of the hospital instructions. Vita will read them, put
					them in simple words in your language, and read them out loud.
				</p>
			</div>

			<div className="grid gap-3 sm:grid-cols-2">
				<label className="bg-primary text-primary-foreground focus-within:ring-ring hover:bg-primary/80 flex h-14 cursor-pointer items-center justify-center gap-2 px-4 text-base font-medium focus-within:ring-2">
					<Camera aria-hidden className="size-5" />
					Take a photo
					<input
						accept="image/*"
						capture="environment"
						className="sr-only"
						onChange={onFile}
						type="file"
					/>
				</label>
				<label className="focus-within:ring-ring hover:bg-muted flex h-14 cursor-pointer items-center justify-center gap-2 border px-4 text-base font-medium focus-within:ring-2">
					<FileImage aria-hidden className="size-5" />
					Choose a photo
					<input
						accept="image/jpeg,image/png,image/webp"
						className="sr-only"
						onChange={onFile}
						type="file"
					/>
				</label>
			</div>

			{error ? (
				<p
					className="border-destructive bg-destructive/10 text-destructive border p-3"
					role="alert"
				>
					{error}
				</p>
			) : null}

			<div className="flex flex-col gap-2 border-t pt-4">
				<p className="text-muted-foreground text-sm">
					No papers handy? Try a sample (made-up patient):
				</p>
				<div className="flex flex-wrap gap-2">
					{samples.map((sample) => (
						<Button
							key={sample.file}
							onClick={() => trySample(sample.file)}
							size="lg"
							variant="outline"
						>
							{sample.label}
						</Button>
					))}
				</div>
			</div>

			<p className="text-muted-foreground text-xs">
				Vita helps you understand instructions. It is not medical advice. Your
				photo is sent to an AI model to be read and is not saved by Vita; your
				results stay on this device.
			</p>
		</div>
	);
};
