"use client";

import { buttonVariants } from "@vita/ui/components/button";
import { cn } from "@vita/ui/lib/utils";
import { ArrowRight, Camera, ImageUp } from "lucide-react";
import { useState, useTransition } from "react";
import type { readDischarge } from "@/app/actions";
import { Preview } from "@/components/vita/preview";
import { ErrorNotice, Pending } from "@/components/vita/ui";
import { callApi, connectionLost, shrinkImage } from "@/lib/browser";
import type { Discharge } from "@/lib/extract";

const samples = [
	{ file: "heart-failure", label: "Heart failure" },
	{ file: "knee-surgery", label: "Knee surgery" },
	{ file: "diabetes", label: "Diabetes" },
];

/** File inputs styled as buttons: the label is the click target, focus shows on it. */
const fileButton = (variant: "default" | "secondary") =>
	cn(
		buttonVariants({ variant, size: "lg" }),
		"focus-within:outline-ring w-full focus-within:outline-2 focus-within:outline-offset-2 sm:w-auto"
	);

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
			const result = await callApi<Awaited<ReturnType<typeof readDischarge>>>(
				"read",
				body,
				90_000
			).catch(() => connectionLost);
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
			<div className="mx-auto w-full max-w-[1120px] px-4 sm:px-8">
				<Pending
					hint="This takes about 20–40 seconds."
					title="Reading your discharge papers…"
				/>
			</div>
		);
	}

	return (
		<section
			aria-labelledby="hero-title"
			className="bg-band pb-16 sm:pb-24"
			id="start"
		>
			<div className="mx-auto flex w-full max-w-[1120px] flex-col items-center px-4 pt-12 text-center sm:px-8 sm:pt-20">
				<p className="animate-rise text-sm tracking-[-0.04em]">
					<span className="text-heading font-medium">
						Teach-back for families
					</span>{" "}
					<span className="text-taupe">in 25 languages</span>
				</p>
				<h1
					className="type-hero animate-rise delay-rise-1 mt-5"
					id="hero-title"
				>
					Understand your discharge papers. <br className="hidden md:block" />
					<span className="text-taupe">In your own language.</span>
				</h1>
				<p className="type-lead animate-rise delay-rise-2 mt-6 max-w-[40rem]">
					Take a photo of the hospital instructions. Vita reads them, puts them
					in simple words, reads them out loud, and checks you understood.
				</p>

				<div className="animate-rise delay-rise-3 mt-9 grid w-full max-w-sm gap-3 sm:flex sm:w-auto sm:max-w-none sm:justify-center">
					<label className={fileButton("default")}>
						<Camera aria-hidden className="size-[18px]" />
						Take a photo
						<input
							accept="image/*"
							capture="environment"
							className="sr-only"
							onChange={onFile}
							type="file"
						/>
					</label>
					<label className={fileButton("secondary")}>
						<ImageUp aria-hidden className="size-[18px]" />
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
					<div className="mt-6 w-full max-w-lg text-left">
						<ErrorNotice message={error} />
					</div>
				) : null}

				<div className="animate-rise delay-rise-3 mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
					<span className="text-taupe w-full sm:w-auto">
						No papers handy? Try a made-up patient:
					</span>
					{samples.map((sample) => (
						<button
							className="group text-heading inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-sm font-medium tracking-[-0.04em] underline decoration-dashed decoration-1 underline-offset-4 hover:decoration-solid sm:min-h-0"
							key={sample.file}
							onClick={() => trySample(sample.file)}
							type="button"
						>
							{sample.label}
							<ArrowRight
								aria-hidden
								className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
							/>
						</button>
					))}
				</div>
			</div>

			<Preview />

			<p className="text-taupe mx-auto mt-6 max-w-[38rem] px-4 text-center text-sm">
				Vita helps you understand instructions. It is not medical advice. Your
				photo is sent to an AI model to be read and is not saved by Vita; your
				results stay on this device.
			</p>
		</section>
	);
};
